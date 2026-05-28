/**
 * @module EvoaWorker
 * @description Evoa worker
 * @author YogeshNishad
 */
const { evoaRepository, emailRepository, commonRepository , applicationRepository } = require("../../repositories");
const handlebar = require("handlebars");
const { response, statusCode, commonUtility, encryption } = require("./../../utility");
const { configurationFactory } = require("../../factories");
const configuration = configurationFactory().app_config;
const decryptColumnArr = ["GivenName", "SurName", "MiddleName", "PassportNumber","FullName"];
const dateColumnArr = ["ExpiryDate", "DateOfBirth", "IssueDate", "TransactionDate", "visaIssueDate", "visaValidFrom", "visaExpiryDate", "ArrivalDate", "DepartureDate"];
const base64StaticStr = "data:image/jpeg;base64,";
const moment = require("moment");
const path = require("path");
const fs = require("fs");
const { Readable } = require("stream");

module.exports.getApplicationEvisa = async function (ctx) {
	const { applicationAlphId } = ctx.params;
	const { multitenancyId, client, employeeId } = ctx.meta.details.employee;
	//get evoa content

	const evoaContent = await evoaRepository.getEVOA({ applicationAlphId, multitenancyId }, client);
	if(evoaContent && evoaContent.length) {
		return response.success.send(ctx, { data: evoaContent[0].fileContent, responseType: evoaContent[0].mimeType });
	} else {
		try {
			//generate evisa again
			const applicantCultureCode = await applicationRepository.getApplicantCultureCode({ applicationAlphId, multitenancyId },client);
			//const ApplicationInfo = await commonRepository.getApplicationEvisa({ applicationAlphId, multitenancyId, cultureCode: applicantCultureCode.masterCode }, client);
			let ApplicationInfo = "";
			if(client === "bra"){
				 ApplicationInfo = await commonRepository.getApplicationEvisaData({ applicationAlphId, multitenancyId, cultureCode: applicantCultureCode.masterCode }, client);
			} else{
				 ApplicationInfo = await commonRepository.getEvisaApplicationSP({ applicationAlphId, multitenancyId, cultureCode: applicantCultureCode.masterCode }, client);
			}


			if (ApplicationInfo && ApplicationInfo.length && !Object.prototype.hasOwnProperty.call(ApplicationInfo[0], "SqlOutput")) {
				const applicationData = ApplicationInfo[0];
				for(let id = 0;id<decryptColumnArr.length;id++){
					let key = decryptColumnArr[id];
					applicationData[key] = applicationData[key] ? encryption.decrypt(applicationData[key], configuration.PI_SALT):null;
				}

				for(let cd = 0;cd<dateColumnArr.length;cd++){
					let key = dateColumnArr[cd];
					let keyDate = applicationData[key];
					applicationData[key] = applicationData[key]? moment((keyDate.getMonth()+1) + "." + keyDate.getDate() + "." + keyDate.getFullYear()).format("DD MMM YYYY") : null;
				}
				const pathN = path.join( __dirname,"..\\..","assets",client,"images" );

				const customerFilesList = getRFiles(pathN);
				customerFilesList.forEach((x) => {
					const pathObj = path.parse(x);
					if(pathObj && pathObj.name) applicationData[pathObj.name] = "file:///" + x;
				});
				applicationData.currentDate = moment(new Date()).format("DD MMM YYYY");

				//applicationData.PPNumber = (applicationData.PPNumber ? encryption.decrypt(applicationData.PPNumber, configuration.PI_SALT) : "");
				const template = await emailRepository.getEmailTemplateByName("Online_PDF_EVOATemplate_Regular", multitenancyId, client,applicantCultureCode.masterCode);
				if (template) {
					const hTemplate = handlebar.compile(template.body[0]);
					applicationData.visaSticker = base64StaticStr.concat(applicationData.visaSticker);
					const result = hTemplate(applicationData);
					const pdfBuffer = await commonUtility.generateCustPDF(result);
					const fileContent = pdfBuffer,
						filename = applicationAlphId + "_evoa.pdf",
						mimetype = "application/pdf",
						extension = ".pdf";
					 commonRepository.uploadEVOA({ applicationAlphId, multitenancyId, fileContent,
					 	filename, mimetype, extension, employeeId, client });

					return response.success.send(ctx, { data: pdfBuffer, responseType: "application/pdf" });
				}
			}
			else {
				return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
			}
		} catch (err) {
			this.logger.error(err.stack);
			throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);
		}
	}
};

module.exports.getEvisaDocument = async function (ctx) {
	try {
		return new Promise((resolve, reject) => {
			const { applicationAlphId } = ctx.params;
			const { multitenancyId, client } = ctx.meta.details.employee;

			evoaRepository.getEVOA(
				{
					applicationAlphId,
					multitenancyId
				},
				client
			).then(dbResult => {
				const buffer = Buffer.from(dbResult[0].fileContent, "binary");
				let stream = new Readable();
				stream.push(buffer);
				stream.push(null);
				resolve(stream);
			});
		});
	}
	catch (err) {
		throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);
	}
};

/**
 * Get all the file list insode the folder
 * @param {String} dirPath dir path
 * @param {Object} arrayOfFiles files array
 * @returns {Object} array of files
 */
const getRFiles = function(dirPath, arrayOfFiles) {
	const files = fs.readdirSync(dirPath);

	arrayOfFiles = arrayOfFiles || [];

	files.forEach(function(file) {
		if (fs.statSync(dirPath + "/" + file).isDirectory()) {
			arrayOfFiles = getRFiles(dirPath + "/" + file, arrayOfFiles);
		} else {
			arrayOfFiles.push(path.join( dirPath, "/", file));
		}
	});

	return arrayOfFiles;
};
