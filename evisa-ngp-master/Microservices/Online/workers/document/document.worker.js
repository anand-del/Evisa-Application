/* eslint-disable */
/**
 * @module DocumentWorker
 * @description Document worker
 * @author TejasShinde
 */

const {
	documentRepository,
	commonRepository,
	userRepository,
	applicationRepository
} = require("./../../repositories");
const { commonUtility, statusCode, response, encryption } = require("./../../utility");
const Enum = require("enum");
const { configurationFactory } = require("./../../factories");
const configuration = configurationFactory().app_config;
const piSalt = configurationFactory().app_config.encryption.pii_salt;

const pdfGenerator = require("html-pdf");
const Handlebars = require("handlebars");
const path = require("path");
const fs = require("fs");
const moment = require("moment");
const document = require("../../repositories/document");
const Readable = require("stream").Readable;
const hummus = require("muhammara");

module.exports.upload = async function (ctx) {
	try {
        const { userId, client, multitenancyId } = ctx.meta.details.user;
       
	const fileBuffer = await commonUtility.getBufferData(ctx.params);

	const params = ctx.meta.$multipart;
	//check for document validation
	if (!documentValid(fileBuffer, params.fileName, ctx.meta.mimetype) || !params.fileName.match(/^[a-zA-Z0-9. (_)-]+$/)  || params.fileName.match(/\./g).length>1) {
		if (!params.fileName.match(/^[a-zA-Z0-9. (_)-]+$/) || params.fileName.match(/\./g).length>1) {
			return response.success.send(ctx, {
				data: 'invalid file name',
				responseStatus: statusCode.HttpStatus[400].INVALID_DOCUMENT_NAME
			});
		}
		return response.success.send(ctx, {
			data: 'Invalid File',
			responseStatus: statusCode.HttpStatus[400].INVALID_DOCUMENT
		});
	}
	if(fileBuffer.includes('/JavaScript')){
		return response.success.send(ctx, {
			data: 'Invalid File',
			responseStatus: statusCode.HttpStatus[400].INVALID_DOCUMENT
		});
    }
	const documentDetails = await documentRepository.getDocumentDetails({
		multitenancyId, documentId: params.documentId,
	}, client);

	const documentObj = {
		originalFileName: params.fileName,
		fileName: params.fileName,
		width: params.width,
		height: params.height,
		extension: params.fileName.substring(params.fileName.lastIndexOf(".")).toLowerCase(),
		docSize: fileBuffer.length,
		mimeType: ctx.meta.mimetype,
		documentId: parseInt(params.documentId),
		applicationAlphId: params.applicationAlphId,
		multitenancyId: multitenancyId,
		applicantDocId: commonUtility.getUniqueID(),
		oldapplicantDocId: params.applicantDocId || null,
		fileContent: fileBuffer,
		userId: userId,
		statusToUpdate: params.statusToUpdate,
		client,
		isDocumentSame: 0,
		isCopied: 0,
		isExtractionEnabled: (documentDetails && documentDetails["isExtractionEnabled"]) ? documentDetails["isExtractionEnabled"] : "",
		docType: (documentDetails && documentDetails["docType"]) ? documentDetails["docType"] : "",
		subType: (documentDetails && documentDetails["subType"]) ? documentDetails["subType"] : ""
	};
        
	const documentResult = await documentRepository.addDocument(documentObj, client);

	if (commonUtility.checkSuccess(documentResult)) {
		//post document to extraction service
		submitToExtractionService(ctx, documentObj);
             
		return response.success.send(ctx, {
			data: { applicantDocId: documentObj.applicantDocId },
			responseStatus: statusCode.HttpStatus[200].ADDED
		});
	}

	throw new response.error.APIError(statusCode.HttpStatus[424].UPDATE_FAILED);
       } catch (err) {
		this.logger.error(err);
		throw new response.error.APIError(statusCode.HttpStatus[424].UPDATE_FAILED);
	}
	// throw new response.error.APIError(statusCode.HttpStatus[424].UPDATE_FAILED);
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
				return false
			}
		} catch (er) {
			//returns false, Because if the file is proper, it won't throw any error
			return false;
		}

	}

	let MAGIC_NUMBERS = new Enum(configuration.magic_numbers);

	const includedExtensions = new Enum({
		EXTENSION: configuration.document_include_extensions,
	});

	const excludedExtensions = new Enum({
		EXTENSION: configuration.document_exclude_extensions,
	});

	const includedMimeTypes = new Enum({
		EXTENSION: configuration.included_mime_types,
	});

	const extensionArray = originalFileName.split(".");
	let magic = fileBuffer.toString("hex", 0, 4);
	return (
		includedMimeTypes.EXTENSION.value.indexOf(
			mimeType.split("/")[1].toLowerCase()
		) > -1 &&
		includedExtensions.EXTENSION.value.indexOf(
			extensionArray[extensionArray.length - 1].toLowerCase()
		) > -1 &&
		!extensionArray.some((r) =>
			excludedExtensions.EXTENSION.value.includes(r)
		) &&
		((configuration.imageMimeTypes.indexOf((mimeType.split("/")[1]).toLowerCase()) > -1 && magic === MAGIC_NUMBERS.JPG.value) ||
			(configuration.pdfMimeTypes.indexOf((mimeType.split("/")[1]).toLowerCase()) > -1 && magic === MAGIC_NUMBERS.PDF.value) ||
			(configuration.docMimeTypes.indexOf((mimeType.split("/")[1]).toLowerCase()) > -1 && magic === MAGIC_NUMBERS.DOC.value) ||
			(configuration.docMimeTypes.indexOf((mimeType.split("/")[1]).toLowerCase()) > -1 && magic === MAGIC_NUMBERS.DOCX.value) ||
			(configuration.imageMimeTypes.indexOf((mimeType.split("/")[1]).toLowerCase()) > -1 && magic === MAGIC_NUMBERS.PNG.value))
	);
};

module.exports.getAllDocuments = async function (ctx) {
	const {
		applicationAlphId,
		routeId,
		visaCategoryId,
		visaTypeId,
		documentIdentifierId,
	} = ctx.params;

	const { multitenancyId, cultureCode, client, userId } = ctx.meta.details.user;

	const documentContents = await documentRepository.getAllDocuments(
		{
			multitenancyId,
			routeId,
			visaCategoryId,
			visaTypeId,
			applicationAlphId,
			cultureCode,
			userId,
			documentIdentifierId: documentIdentifierId ? documentIdentifierId : null,
		},
		client
	);
	const newArr = [];
	const uniqueKeys = [];
	documentContents.forEach(el => {
		if (uniqueKeys.indexOf(el.documentId) === -1) {
			uniqueKeys.push(el.documentId);
			newArr.push({
				allowCopyDocument: el.allowCopyDocument,
				allowedMaxFileSize: el.allowedMaxFileSize,
				displayName: el.displayName,
				documentId: el.documentId,
				fileTypes: el.fileTypes,
				logicalName: el.logicalName,
				mimeType: el.mimeType,
				multiple: el.multiple,
				required: el.required,
				toolTip: el.toolTip,
				showSampleFile: el.showSampleFile,
				type: el.type,
				ExtensionCaseSensitive: el.ExtensionCaseSensitive,
				fileNameLength: el.fileNameLength
			});
		}
	});

	newArr.forEach((el, ind) => {
		newArr[ind].data = JSON.parse(JSON.stringify(documentContents.filter(x => x.documentId === el.documentId && x.applicantDocId)));
	});

	if (!commonUtility.checkIfDataExists(newArr)) {
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
		});
	}
	return response.success.send(ctx, { data: newArr });
};

module.exports.complete = async function (ctx) {
	const { multitenancyId, client, userId } = ctx.meta.details.user;

	const documentObj = {
		applicationAlphId: ctx.params.applicationAlphId,
		client,
		multitenancyId: multitenancyId,
		userId: userId,
		isDraft: (commonUtility.strictCompare(typeof ctx.params.isDraft, "undefined") ? false : ctx.params.isDraft),
		stage: ctx.params.stage
	};
	const documentContents = await documentRepository.complete(documentObj, client);
	if (ctx.params.loggedInUsingEmail) {
		userRepository.blackListToken({
			token: ctx.params.key,
			createdBy: "SYSTEM",
			multitenancyId,
		}, client );
	}
	return response.success.send(ctx, { data: documentContents }); // TODO implementing error message for  database response
};

module.exports.copyDoc = async function (ctx) {
	const {
		applicationAlphId,
		applicantDocId,
		documentId,
		isFlightCopy
	} = ctx.params;

	const { userId, client, multitenancyId, cultureCode } = ctx.meta.details.user;

	// retrieving document id
	const getFileContent = await documentRepository.getApplicationDocument({ multitenancyId, applicantDocId, userId }, client);

	if (!getFileContent || !Object.keys(getFileContent).length) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	const getFileContentByDocId = await documentRepository.getApplicationDocument({
		multitenancyId,
		documentId,
		userId,
		applicationNumId: getFileContent.applicationNumId
	}, client);

	(getFileContentByDocId) ? delete getFileContentByDocId["fileContent"] : "";

	getFileContent.documentId = documentId;
	delete getFileContent["fileContentId"];
	delete getFileContent["applicantDocId"];

	const addDocumentData = {
		applicantDocId: (getFileContentByDocId) ? getFileContentByDocId.applicantDocId : commonUtility.getUniqueID(),
		fileContentId: (getFileContentByDocId) ? getFileContentByDocId.fileContentId : commonUtility.getUniqueID(),
		applicationAlphId,
		multitenancyId,
		userId,
		statusToUpdate: "DocumentsUpload",
		client,
		isDocumentSame: (isFlightCopy) ? 1 : 0,
		isCopied: (isFlightCopy) ? 0 : 1,
		cultureCode,
		...getFileContent,
		oldapplicantDocId: getFileContentByDocId.applicantDocId || null,
	};

	// add Document to TrnDocumentContent
	const documentResult = await documentRepository.addDocument(addDocumentData, client);
	documentRepository.updateIsCopied({
		copiedApplicantDocId: applicantDocId,
		applicationNumId: getFileContent.applicationNumId,
		userId,
		modifiedDateTime: commonUtility.getCurrentDate(null),
		isCopied: 1,
		multitenancyId
	}, client);

	if (commonUtility.checkSuccess(documentResult)) {
		return response.success.send(ctx, {
			data: {
				applicantDocId: addDocumentData.applicantDocId,
				fileContentId: addDocumentData.fileContentId
			},
			responseStatus: statusCode.HttpStatus[200].ADDED
		});
	}
	throw new response.error.APIError();
};

/**
 * submits document to extraction serivce
 * @param {Object} ctx context object passed from upload document service
 * @param {Object} documentObj document object passed from upload document service
 * @returns {Object} object retured from extranction service
 **/
const submitToExtractionService = async (ctx, documentObj) => {
	let multitenancyId = documentObj.multitenancyId;
	//get product config
	const productConfig = await commonRepository.getProductConfig(
		{
			multitenancyId,
			keyName: "IsExtractionEnabled",
		},
		documentObj.client
	);

	if (
		productConfig &&
		commonUtility.strictCompare(productConfig["keyValue"], "1")
	) {
		//check for extranction enabled for particular document
		if (documentObj.isExtractionEnabled) {
			//call extraction service
			const docObj = {
				buffer: documentObj.fileContent,
				docType: documentObj.docType,
				subType: documentObj.subType,
				mimeType: documentObj.mimeType,
				countryName: configuration.taiger.country,
				cultureCode: configuration.taiger.language,
				uploadId: documentObj.applicantDocId,
				webSocketSessionId: documentObj.applicantDocId,
			};
			const response = await ctx.call(
				"v1.extraction.uploadDocumentBuffer",
				docObj
			);
			//update extraction id which was returned in the response
			const data = {
				documentExtractionId: response,
				applicantDocId: documentObj.applicantDocId,
				multitenancyId,
				userId: documentObj.userId,
				applicationAlphId: documentObj.applicationAlphId,
			};

			await documentRepository.updateExtractionId(data, documentObj.client);

			return response.success.send(ctx);
		}
	}
};

module.exports.getPendingDocuments = async (ctx) => {
	const { applicationAlphId } = ctx.params;

	const { multitenancyId, cultureCode, client, userId } = ctx.meta.details.user;

	const documentContents = await documentRepository.getPendingDocuments(
		{
			applicationAlphId,
			multitenancyId,
			userId,
			cultureCode,
		},
		client
	);

	const newArr = [];
	const uniqueKeys = [];
	documentContents.forEach(el => {
		if (uniqueKeys.indexOf(el.documentId) === -1) {
			uniqueKeys.push(el.documentId);
			newArr.push({
				allowCopyDocument: el.allowCopyDocument,
				allowedMaxFileSize: el.allowedMaxFileSize,
				displayName: el.displayName,
				documentId: el.documentId,
				fileTypes: el.fileTypes,
				logicalName: el.logicalName,
				mimeType: el.mimeType,
				multiple: el.multiple,
				required: el.required,
				toolTip: el.toolTip,
				type: el.type
			});
		}
	});

	newArr.forEach((el, ind) => {
		newArr[ind].data = JSON.parse(JSON.stringify(documentContents.filter(x => x.documentId === el.documentId && x.applicantDocId)));
	});


	if (!commonUtility.checkIfDataExists(newArr))
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
		});
	return response.success.send(ctx, { data: newArr });
};

module.exports.deleteDocument = async (ctx) => {
	const {
		applicationAlphId,
		applicantDocId,
		copiedApplicantDocId,
	} = ctx.params;

	const { userId, client, multitenancyId } = ctx.meta.details.user;

	// retrieving document
	let getAppDocDBResult = await documentRepository.getApplicationDocument(
		{
			applicantDocId,
			userId,
			multitenancyId,
		},
		client
	);

	if (!getAppDocDBResult) {
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
		});
	}

	let fileContentId = getAppDocDBResult.fileContentId;
	// Delete from TrnApplicantDocument
	let dbResult = await documentRepository.deleteDocument(
		{
			applicantDocId,
			userId,
			fileContentId,
			multitenancyId,
			applicationAlphId,
		},
		client
	);

	if (copiedApplicantDocId) {
		documentRepository.updateIsCopied(
			{
				copiedApplicantDocId,
				applicationAlphId: getAppDocDBResult.applicationAlphId,
				userId,
				modifiedDateTime: commonUtility.getCurrentDate(null),
				isCopied: 0,
				multitenancyId,
			},
			client
		);
	}
	if (dbResult >= 1) {
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[200].ADDED,
		});
	}
	throw new response.error.APIError(statusCode.HttpStatus[424].UPDATE_FAILED);
};

module.exports.getDocumentModuleBuffer = function (ctx) {
	try {
		return new Promise((resolve, reject) => {
			const { applicantDocId, applicationAlphId, masterCode, multiple } = ctx.params;
			const { multitenancyId, client, userId } = ctx.meta.details.user;

			documentRepository.getDocument({
				applicantDocId,
				masterCode,
				applicationAlphId,
				multitenancyId,
				userId,
				multiple: multiple == 'false' ? 0 : 1
			}, client).then(async (documentContents) => {
				if (documentContents.length > 0 && !documentContents[0].error) {
					let finDocument = {};
					const combines = [];
					await Promise.all(documentContents.map(async (documentContent) => {
						let applicantDocId = documentContent.applicantDocId;
						if (!commonUtility.strictCompare(documentContent.mimeType, "application/msword")) {
							//first write file to system
							fs.writeFileSync(`${applicantDocId}${documentContent.extension.toLowerCase()}`, documentContent.fileContent);
							if (!commonUtility.strictCompare(documentContent.mimeType, "application/pdf")) {
								await commonUtility.imagesToPdf([`${applicantDocId}${documentContent.extension.toLowerCase()}`], `${applicantDocId}.pdf`);
							}
							const buffer = fs.readFileSync(`${applicantDocId}.pdf`);
							//array to store the combinable buffers
							combines.push(buffer);
							finDocument = documentContent;
							//delete temp files
							if (!commonUtility.strictCompare(documentContent.mimeType, "application/pdf")) {
								fs.unlinkSync(`${applicantDocId}${documentContent.extension.toLowerCase()}`);
							}
							fs.unlinkSync(`${applicantDocId}.pdf`);
						} else {
							return commonUtility.bufferStream(documentContent.fileContent);
						}
					}));

					// this.logger.info("combine count " + combines.length);
					finDocument.fileContent = await commonUtility.combinePDFBuffers(combines);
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

/**
 * Copy document from one application to other application
 *
 * @param {object} ctx Service context
 * @param {string} ctx.from ApplicantionAlphId of the Applicant from which document to be copied
 * @param {string} ctx.to ApplicationAlphId of the Applicant in which document to be copied
 * @param {string} ctx.applicantDocId ApplicantDocId of the copy doc
 * @param {string} ctx.documentId DocumentId from DocumentMaster
 * @returns {object} HTTP Response
 */
module.exports.copyDocumentsFromOtherApplications = async function (ctx) {
	const {
		to,
		applicantDocId,
		documentId,
	} = ctx.params;

	const { multitenancyId, client, userId } = ctx.meta.details.user;

	const data = await documentRepository.copyDocumentsFromOtherApplications({
		to,
		applicantDocId,
		documentId,
		multitenancyId,
		userId
	}, client);

	return response.success.send(ctx, {
		data: {
			applicantDocId: data.applicantDocId,
			fileContentId: data.fileContentId
		},
		responseStatus: statusCode.HttpStatus[200].ADDED
	});
};

module.exports.downloadVisaApplicationForm = async function (ctx) {
	const { applicationAlphId } = ctx.params;
	const { multitenancyId, client, userId } = ctx.meta.details.user;

	// Check if the form is already saved in the database, if so then return it directly
	const savedApplicationForm = await documentRepository.getSavedApplicationForm({
		applicationAlphId,
		multitenancyId,
		userId
	}, client);

	if (savedApplicationForm) {
		return response.success.send(ctx, { data: savedApplicationForm.fileContent, responseType: "text/pdf" });
	}

	let applicantCultureCode = await applicationRepository.getApplicantCultureCode({ multitenancyId, applicationAlphId }, client)
	const cultureCode = applicantCultureCode.masterCode;
	// Get the data for PDF Generation
	const visaApplicationForm = await documentRepository.getVisaApplicationFormDetails({
		applicationAlphId,
		multitenancyId,
		userId,
		cultureCode,
	}, client);

	if (!visaApplicationForm) {
		throw new response.error.APIError(statusCode.HttpStatus[404].DATA_NOT_FOUND);
	}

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

	if (!paths || !Array.isArray(paths) || !paths.length) {
		throw new response.error.APIError(statusCode.HttpStatus[400].BAD_REQUEST);
	}
	const photoBuffer = await documentRepository.getPhotoBuffer({ multitenancyId, applicationNumId: visaApplicationForm.applicationNumId }, client);
	visaApplicationForm.photoBuffer = `data:image/png;base64,${photoBuffer.fileContent.toString('base64')}`;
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
				filename: 'final.pdf',
				extension: '.pdf',
				mimetype: 'text/pdf',
				createdBy: userId,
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
		const { client,userId } = ctx.meta.details.user;
		// Remove from TrnApplicantDocument
		let dbResult = await documentRepository.removeDocument(userId,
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
