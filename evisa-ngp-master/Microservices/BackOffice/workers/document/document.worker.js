/* eslint-disable require-jsdoc */
/**
 * @module DocumentWorker
 * @description Document worker
 * @author KenySushant
 */
const path = require("path");
const fs = require("fs");
const archiver = require("archiver");
const moment = require("moment");
const { documentRepository, workspaceRepository, applicationRepository, commonRepository } = require("./../../repositories");
const { commonUtility, response, statusCode, encryption } = require("./../../utility");
const { configurationFactory } = require("../../factories");
const configuration = configurationFactory().app_config;
const Enum = require("enum");
const Handlebars = require("handlebars");
const piSalt = configurationFactory().app_config.PI_SALT;
const { Readable } = require("stream");
const hummus = require("muhammara");

module.exports.getDocument = async function (ctx) {
	try {
		return new Promise((resolve, reject) => {
			const { applicantDocId, applicationAlphId, multiple } = ctx.params;
			const { multitenancyId, cultureCode, client } = ctx.meta.details.employee;
			documentRepository.getApplicantDocuments({
				requestType: multiple == "false" ? "SingleDocument" : "multipleDocuments",
				applicantDocId,
				applicationAlphId,
				multitenancyId,
				client,
				cultureCode
			}).then(async documentContents => {
				if (documentContents && documentContents.length > 0) {
					let finDocument = {};
					const combines = [];
					await Promise.all(documentContents.map(async (documentContent) => {
						let applicantDocId = documentContent.applicantDocId;
						if (documentContent.mimeType !== "application/msword") {
							//first write file to system
							fs.writeFileSync(`${applicantDocId}${documentContent.extension.toLowerCase()}`, documentContent.fileContent);
							if (documentContent.mimeType !== "application/pdf") {
								await commonUtility.imagesToPdf([`${applicantDocId}${documentContent.extension.toLowerCase()}`], `${applicantDocId}.pdf`);
							}
							const buffer = fs.readFileSync(`${applicantDocId}.pdf`);
							//array to store the combinable buffers
							combines.push(buffer);
							finDocument = documentContent;
							//delete temp files
							if (documentContent.mimeType !== "application/pdf") {
								fs.unlinkSync(`${applicantDocId}${documentContent.extension.toLowerCase()}`);
							}
							fs.unlinkSync(`${applicantDocId}.pdf`);
						}
					}));

					const documentMaxLength = await commonRepository.getProductConfig(multitenancyId, "DocumentViewer_Max_Length", client);
					if (documentMaxLength && documentMaxLength.keyValue != "" && combines.length > Number(documentMaxLength.keyValue)) {
						const message = `<center>
                        <br><br>
                        <h1 style="color:red;">Unable to Load the Documents<br> Please Download to Review it.</h1>
                        </center>`;
						finDocument.fileContent = await commonUtility.generateCustPDF(message, { orientation: "portrait", format: "A5" });
					} else {
						finDocument.fileContent = await commonUtility.combinePDFBuffers(combines);
					}
					let stream = new Readable();
					stream.push(finDocument.fileContent);
					stream.push(null);
					resolve(stream);
				} else {
					return reject(new response.error.APIError(statusCode.HttpStatus[220].DATA_NOT_FOUND));
				}
			});
		});

	} catch (e) {
		throw new response.error.APIError(statusCode.HttpStatus[400].BAD_REQUEST);
	}
};

module.exports.getApplicantDocumentsSummary = async function (ctx) {
	const {
		applicationAlphId,
	} = ctx.params;

	const { multitenancyId, cultureCode, client, employeeId } = ctx.meta.details.employee;

	const documentContents = await documentRepository.getApplicantDocuments({
		requestType: "AllDocuments",
		multitenancyId,
		applicationAlphId,
		client,
		cultureCode,
		employeeId
	});

	documentContents.forEach(d => {
		d.verification = (d.verification && typeof (d.verification) == "string") ?  JSON.parse(d.verification) : d.verification;
		d.verification = (d.verification && d.verification[employeeId] && d.verification[employeeId].verified) ? true : false;
	});

	let newArr = [];
	const uniqueKeys = [];
	newArr = documentContents.filter(el => {
		if (uniqueKeys.indexOf(el.documentListId) === -1) {
			uniqueKeys.push(el.documentListId);
			return el;
		}
	});

	newArr.forEach((el, ind) => {
		newArr[ind].data = JSON.parse(JSON.stringify(documentContents.filter(x => x.documentListId === el.documentListId && el.applicantDocId)));
	});


	if (!commonUtility.checkIfDataExists(newArr)) return response.success.send(ctx, { data: [] });

	for (let i = 0; i < newArr.length; i++) {
		newArr[i].fileTypes = (newArr[i].fileTypes) ? JSON.parse(newArr[i].fileTypes) : null;
	}

	return response.success.send(ctx, { data: newArr });
};

module.exports.convertAnyDocumentToPDF = function (ctx) {
	return new Promise((resolve, reject) => {
		commonUtility.getBufferData(ctx.params).then((fileContent) => {
			commonUtility.generatePDF(fileContent).then((err, pdfContent) => {
				if (err) { reject(err); }
				resolve(pdfContent);
			});
		});
	});
};

module.exports.uploadFile = async function (ctx) {
	const fileContent = await commonUtility.getBufferData(ctx.params);

	const docSize = fileContent.length;

	const {
		applicationAlphId,
		documentListId,
		fileName,
		width,
		height,
		originalFileName,
		oldapplicantDocId
	} = ctx.meta.$multipart;

	let {
		applicantDocId, // Optional
		fileContentId, // Optional
	} = ctx.meta.$multipart;

	const { mimetype } = ctx.meta;
	const extension = fileName.substring(fileName.lastIndexOf(".")).toLowerCase();

	//check for valid document
	if (!documentValid(fileContent, fileName, mimetype)) {
		throw new response.error.APIError(statusCode.HttpStatus[400].INVALID_DOCUMENT);
	}

	const requiredFields = {
		applicationAlphId,
		documentListId,
		fileName,
		width,
		height,
		originalFileName,
	};

	if (!applicantDocId && !fileContentId) {
		// New upload
		applicantDocId = commonUtility.getUniqueID();
		fileContentId = commonUtility.getUniqueID();
	}

	commonUtility.validateRequiredFields(requiredFields);

	const {
		multitenancyId,
		employeeId,
		client
	} = ctx.meta.details.employee;

	const docRes = await documentRepository.uploadDocument({
		multitenancyId,
		employeeId,
		client,
		applicationAlphId,
		applicantDocId,
		documentListId: parseInt(documentListId),
		fileContentId,
		fileName,
		docSize,
		extension,
		width,
		height,
		originalFileName,
		mimetype,
		fileContent,
		oldapplicantDocId
	});

	if (docRes && commonUtility.strictCompare(docRes, "405")) {
		throw new response.error.APIError(statusCode.HttpStatus[405].METHOD_NOT_ALLOWED);
	}
	if (ctx.meta.$multipart.StatusToUpdate && commonUtility.strictCompare(ctx.meta.$multipart.StatusToUpdate, "pendingdocumentuploaded")) {
		// Add data to Application History
		const getStatus = await workspaceRepository.getApplicationNumIdAndStatusIdByApplicationAlphId({ applicationAlphId, multitenancyId, client });
		if (getStatus && Object.keys(getStatus).length) {
			await workspaceRepository.addApplicationHistory({
				multitenancyId,
				applicationNumId: (getStatus.applicationNumId) ? getStatus.applicationNumId : null,
				statusId: (getStatus.statusId) ? getStatus.statusId : null,
				screenName: (getStatus.StatusName) ? getStatus.StatusName : null,
				employeeId,
				client
			});
		}
	}
	return response.success.send(ctx, {
		data: {
			data: statusCode.HttpStatus[200].UPLOAD,
			applicantDocId,
			fileContentId
		}
	});

};

module.exports.downloadDocument = async function (ctx) {
	const { applicationAlphId, documentListId } = ctx.params;
	const { multitenancyId, client } = ctx.meta.details.employee;
	const documentContents = await documentRepository.getDocumentWithContent({
		multitenancyId,
		applicationAlphId,
		documentListId,
		client
	});

	if (documentContents.length >= 1) {
		const zipFilePath = path.join(__dirname, `${Date.now()}.zip`);
		const writeToFileRes = await writeToFile(zipFilePath, documentContents);
		if (writeToFileRes) {
			const data = fs.readFileSync(zipFilePath);
			fs.promises.unlink(zipFilePath);
			ctx.meta.$responseType = "application/zip";
			return commonUtility.bufferStream((Buffer.from(data, "binary")));
		}
	} else {
		return response.success.send(ctx, { data: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}
};

module.exports.deleteDocument = async (ctx) => {
	const { applicationAlphId, applicantDocId } = ctx.params;
	const { multitenancyId, client, employeeId } = ctx.meta.details.employee;

	const result = await documentRepository.deleteDocument({
		applicantDocId,
		multitenancyId,
		applicationAlphId,
		employeeId,
		client
	});

	if (result && commonUtility.checkMessage(result, "SuccessfullyAdded")) {
		return response.success.send(ctx, { data: statusCode.HttpStatus[200].DELETED });
	}
	throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);
};
/**
 * write to file
 * @param {string} zipFilePath file path
 * @param {Array} documentContents array of documents
 * @returns {boolean} return promise
 **/

const writeToFile = (zipFilePath, documentContents) => {
	return new Promise((resolve, reject) => {
		const output = fs.createWriteStream(zipFilePath);
		const archive = archiver("zip");

		archive.on("error", (err) => {
			reject(err);
		});

		archive.pipe(output);

		for (const document of documentContents) {
			archive.append(Buffer.from(document.FileContent, "binary"), { name: document.fileName });
		}

		archive.finalize();
		output.on("close", () => {
			output.close();
			resolve(true);
		});
	});
};


/**
 * check document is valid or not
 * @param {Object} fileBuffer buffer of a file
 * @param {string} originalFileName filename of document
 * @param {string} mimeType mimeType of document
 * @returns {boolean} document valid is or not
 **/
const documentValid = (fileBuffer, originalFileName, mimeType) => {

	// To Check whether uploaded PDF file is valid
	if (mimeType.match(/pdf/g)) {
		try {
			const rstream = new hummus.PDFRStreamForBuffer(fileBuffer);
			const pdfReader = hummus.createReader(rstream);
			if (pdfReader.isEncrypted()) {
				return false;
			}
		} catch (er) {
			//returns false, Because if the file is proper, it won't throw any error
			return false;
		}
	}

	let MAGIC_NUMBERS = new Enum(configuration.magic_numbers);

	const includedExtensions = new Enum({
		EXTENSION: configuration.document_include_extensions
	});

	const excludedExtensions = new Enum({
		EXTENSION: configuration.document_exclude_extensions
	});

	const includedMimeTypes = new Enum({
		EXTENSION: configuration.included_mime_types
	});

	const extensionArray = commonUtility.getfileExtenion(originalFileName);
	let magic = fileBuffer.toString("hex", 0, 4);
	return ((includedMimeTypes.EXTENSION.value.indexOf((mimeType.split("/")[1]).toLowerCase()) > -1) && (includedExtensions.EXTENSION.value.indexOf((extensionArray[extensionArray.length - 1]).toLowerCase()) > -1) &&
		(!extensionArray.some(r => excludedExtensions.EXTENSION.value.includes(r))
			&& ((configuration.imageMimeTypes.indexOf((mimeType.split("/")[1]).toLowerCase()) > -1 && magic === MAGIC_NUMBERS.JPG.value) ||
				(configuration.pdfMimeTypes.indexOf((mimeType.split("/")[1]).toLowerCase()) > -1 && magic === MAGIC_NUMBERS.PDF.value) ||
				(configuration.docMimeTypes.indexOf((mimeType.split("/")[1]).toLowerCase()) > -1 && magic === MAGIC_NUMBERS.DOC.value) ||
				(configuration.docMimeTypes.indexOf((mimeType.split("/")[1]).toLowerCase()) > -1 && magic === MAGIC_NUMBERS.DOCX.value) ||
				(configuration.imageMimeTypes.indexOf((mimeType.split("/")[1]).toLowerCase()) > -1 && magic === MAGIC_NUMBERS.PNG.value))
		));
};

module.exports.downloadVisaApplicationForm = async function (ctx) {
	const { applicationAlphId } = ctx.params;
	const { multitenancyId, client, employeeId } = ctx.meta.details.employee;
	// Check if the form is already saved in the database, if so then return it directly
	const savedApplicationForm = await documentRepository.getSavedApplicationForm({
		applicationAlphId,
		multitenancyId,
		employeeId
	}, client);

	if (savedApplicationForm) {
		return response.success.send(ctx, { data: savedApplicationForm.fileContent, responseType: "text/pdf" });
	}
	let applicantCultureCode = await applicationRepository.getApplicantCultureCode({ multitenancyId, applicationAlphId }, client);
	const cultureCode = applicantCultureCode.masterCode;
	// Get the data for PDF Generation
	const visaApplicationForm = await documentRepository.getVisaApplicationFormDetails({
		applicationAlphId,
		multitenancyId,
		cultureCode,
	}, client);

	// Decrypt the encrypted data
	const decryptionKeys = [
		"surName",
		"givenName",
		"passportNumber"
	];

	for (let i = 0; i < decryptionKeys.length; i++) {
		visaApplicationForm[decryptionKeys[i]] = visaApplicationForm[decryptionKeys[i]] && encryption.decrypt(visaApplicationForm[decryptionKeys[i]], piSalt);
	}

	// Date conversions
	const dateToDDMMYYYYConversionKeys = [
		"dateOfBirth",
		"dateOfIssue",
		"validUntil",
		"arrivalDate",
		"departureDate"
	];

	for (let i = 0; i < dateToDDMMYYYYConversionKeys.length; i++) {
		visaApplicationForm[dateToDDMMYYYYConversionKeys[i]] = visaApplicationForm[dateToDDMMYYYYConversionKeys[i]] && moment(new Date(visaApplicationForm[dateToDDMMYYYYConversionKeys[i]])).format("DD/MM/YYYY");
	}

	// JSON Date conversions
	const jsonDateToDDMMYYYYConversionKeys = ["familyEUMemberDateOfBirth"];

	for (let i = 0; i < jsonDateToDDMMYYYYConversionKeys.length; i++) {
		visaApplicationForm[jsonDateToDDMMYYYYConversionKeys[i]] = visaApplicationForm[jsonDateToDDMMYYYYConversionKeys[i]] && moment(new Date(commonUtility.convertJSONInDate(JSON.parse(visaApplicationForm[jsonDateToDDMMYYYYConversionKeys[i]])))).format("DD/MM/YYYY");
	}

	// Uppercase Conversions
	const upperCaseConversionKeys = [
		"currentNationality",
		"birthCountry",
		"otherNationality",
		"issuedByCountry",
		"familyEUMemberNationality"
	];

	for (let i = 0; i < upperCaseConversionKeys.length; i++) {
		visaApplicationForm[upperCaseConversionKeys[i]] = visaApplicationForm[upperCaseConversionKeys[i]] && visaApplicationForm[upperCaseConversionKeys[i]].toUpperCase();
	}

	// Add Handlebars Helpers
	Handlebars.registerHelper("ifCond", function (v1, v2, options) {
		if (v1 === v2) {
			return options.fn(this);
		}
		return options.inverse(this);
	});

	Handlebars.registerHelper("includes", function (v1, v2, options) {
		const value2 = JSON.parse(unescape(v2));
		const array = value2.data;
		if (array.includes(v1)) {
			return options.fn(this);
		}
		return options.inverse(this);
	});

	// Create a temporary directory in destination
	const temp = Date.now().toString();
	const tempDir = path.join(__dirname, "destination", temp);

	await fs.promises.mkdir(tempDir, { recursive: true });

	// Paths from which the static html would be read
	const paths = await commonUtility.getApplicationForms(client.toLowerCase(), cultureCode);
	const photoBuffer = await documentRepository.getPhotoBuffer({ multitenancyId, applicationNumId: visaApplicationForm.applicationNumId }, client);
	visaApplicationForm.photoBuffer = `data:image/png;base64,${photoBuffer.fileContent.toString("base64")}`;

	// Static HTMLs
	const promiseArr1 = [];

	for (let i = 0; i < paths.length; i++) {
		promiseArr1.push(fs.promises.readFile(paths[i], "utf-8"));
	}

	const staticFiles = await Promise.all(promiseArr1);

	// Total template chunks
	const chunks = staticFiles.length;

	// Compile the templates with the data (Insert data into the templates)
	const compiledHandlebars = [];

	for (let i = 0; i < chunks; i++) {
		compiledHandlebars.push(Handlebars.compile(staticFiles[i])(visaApplicationForm));
	}

	// Store the processed HTML templates in a temporary path
	const promiseArr2 = [];

	for (let i = 0; i < chunks; i++) {
		promiseArr2.push(
			fs.promises.writeFile(
				path.join(__dirname, "destination", temp, `handlebar-${i + 1}.html`),
				compiledHandlebars[i]
			)
		);
	}

	await Promise.all(promiseArr2);

	// Temporary destination to store all the PDFs
	const pdfPaths = [];

	for (let i = 0; i < chunks; i++) {
		pdfPaths.push(path.join(__dirname, "destination", temp, `index-${i + 1}.pdf`));
	}

	// Temporary destination of the final PDF
	const finalPDF = path.join(__dirname, "destination", temp, "Final.pdf");

	// Get the PDF buffers from the compiled HTML templates
	const promiseArr3 = [];

	for (let i = 0; i < chunks; i++) {
		promiseArr3.push(commonUtility.getPDFBufferFromHTML(path.join(__dirname, "destination", temp, `handlebar-${i + 1}.html`)));
	}

	const buffers = await Promise.all(promiseArr3);

	// Save PDFs in the temporary destination
	const promiseArr4 = [];

	for (let i = 0; i < chunks; i++) {
		promiseArr4.push(commonUtility.writeFileFromBuffer(buffers[i], pdfPaths[i]));
	}

	await Promise.all(promiseArr4);

	// Merge the PDFs into single application form and save it to the temporary destination
	let success = false;

	if (chunks > 1) {
		// If there are more than 1 files then merge
		success = await commonUtility.mergePDFs(pdfPaths, finalPDF);
	} else {
		// If there is only one file then final file would have the same content as of the first pdf
		const b = await fs.promises.readFile(pdfPaths[0]);
		await fs.promises.writeFile(finalPDF, b);
		success = true;
	}

	// Successful merge
	if (success) {
		// Read the Final PDF from the temporary destination and store it in a variable
		const buffer = await fs.promises.readFile(finalPDF);

		// Remove all files
		const promiseArr5 = [];

		// Removal of processed handlebars & seperated PDFs
		for (let i = 0; i < chunks; i++) {
			promiseArr5.push(fs.promises.unlink(path.join(__dirname, "destination", temp, `handlebar-${i + 1}.html`)));
			promiseArr5.push(fs.promises.unlink(pdfPaths[i]));
		}

		// Removal of final PDF
		promiseArr5.push(fs.promises.unlink(finalPDF));

		// Save document to the database
		promiseArr5.push(
			documentRepository.saveApplicationForm({
				multitenancyId,
				applicationAlphId,
				filename: "final.pdf",
				extension: ".pdf",
				mimetype: "text/pdf",
				createdBy: employeeId,
				fileContent: buffer
			}, client)
		);

		await Promise.all(promiseArr5);

		// Clean the temporary directory
		await fs.promises.rmdir(tempDir);

		// Add the form downloaded key to the database
		await documentRepository.updateIsVAFDownloaded({
			applicationAlphId,
			multitenancyId,
			isVAFDownloaded: true
		}, client);

		// Returns the response with PDF Buffer
		return response.success.send(ctx, { data: buffer, responseType: "text/pdf" });
	}

	// If something goes wrong in merging then send the error
	throw new response.error.APIError(statusCode.HttpStatus[503].SERVICE_UNAVAILABLE);
};

module.exports.removeDocument = async (ctx) => {
	try {
		const { applicantDocId } = ctx.params;
		const { client } = ctx.meta.details.employee;

		// Remove from TrnApplicantDocument
		let dbResult = await documentRepository.removeDocument(
			applicantDocId,
			client
		);

		if (dbResult > 0) {
			return response.success.send(ctx, {
				responseStatus: statusCode.HttpStatus[200].DELETED,
			});
		} else {
			throw new response.error.APIError(statusCode.HttpStatus[424].DELETE_FAILED);
		}
	} catch (err) {
		throw new response.error.APIError(statusCode.HttpStatus[424].DELETE_FAILED);
	}
};

module.exports.verifyDocument = async (ctx) => {
	try {
		const { applicationAlphId, documentListId } = ctx.params;
		const { client, employeeId } = ctx.meta.details.employee;

		const data = await documentRepository.getVerificationDetails({
			documentListId,
			applicationAlphId
		}, client);

		let verification = {};
		if (data && data.length > 0 && data[0].verification) {
			verification = JSON.parse(data[0].verification);
		}

		verification[employeeId] = { "verified_date_time": moment().format(), "verified": true };

		let dbResult = await documentRepository.verifyVAFDocument(
			{
				documentListId,
				verification: JSON.stringify(verification),
				applicationAlphId
			},
			client
		);
		if (dbResult > 0) {
			return response.success.send(ctx,
				{
					data: statusCode.HttpStatus[200].VERIFY,
					documentListId,
					verification,
					applicationAlphId
				}
			);
		} else {
			throw new response.error.APIError(statusCode.HttpStatus[424].VERIFICATION_FAILED);
		}
	}
	catch (err) {
		throw new response.error.APIError(statusCode.HttpStatus[424].VERIFICATION_FAILED);
	}
};
module.exports.downloadDocumentUrl = async function (ctx) {
	try {
		const { documentId, applicationAlphId, client= "qat" } = ctx.params;
		const cultureCode = "en-US";
		let documentContents = await documentRepository.getApplicantDocumentsUrl({
			requestType: "SingleDocument",
			documentId,
			applicationAlphId,
			client,
			cultureCode
		});
		if (documentContents && documentContents.length > 0) {
			let fileName= documentContents[0].fileName;
			if (documentContents[0].mimeType !== "application/msword") {
				ctx.meta.$responseHeaders = {
					"Content-Disposition": `attachment; filename="${fileName}"`,
					"Content-Length": documentContents[0].FileContent.length
				};
				ctx.meta.$responseType = documentContents[0].mimeType;
				return await commonUtility.bufferStream(documentContents[0].FileContent);//(Buffer.from(data, "binary"))
			}
		} else {
			throw new response.error.APIError(statusCode.HttpStatus[220].DATA_NOT_FOUND);
		}
	} catch (e) {
		// eslint-disable-next-line no-console
		console.log("download err: ", e);
		throw new response.error.APIError(statusCode.HttpStatus[400].BAD_REQUEST);
	}
};
