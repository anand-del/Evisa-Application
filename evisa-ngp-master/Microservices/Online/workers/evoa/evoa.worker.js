/**
 * @module EvoaWorker
 * @description Evoa worker
 * @author YogeshNishad
 */


const handlebar = require("handlebars");
const { evoaRepository, emailRepository, applicationRepository } = require("../../repositories");
const { encryption, statusCode, response, commonUtility } = require("./../../utility");
const { configurationFactory } = require("./../../factories");
const appConfig = configurationFactory().app_config;
const piSalt = appConfig.encryption.pii_salt;
const path = require("path");
const fs = require("fs");

module.exports.getApplicationEvisa = async function (ctx) {

	const { applicationAlphId, applicantGroupAlphId } = ctx.params;
	const { multitenancyId, client, userId } = ctx.meta.details.user;
	//get evoa content

	const evoaContent = await evoaRepository.getEVOA({
		applicationAlphId,
		multitenancyId,
		userId
	}, client);

	if (evoaContent) {
		return response.success.send(ctx, { data: evoaContent.fileContent, responseType: evoaContent.mimeType });
	} else {
		const applicantCultureCode = await applicationRepository.getApplicantCultureCode({ applicationAlphId, multitenancyId }, client);
		let cultureCode = applicantCultureCode.masterCode;
		//generate evisa again
		const applicationData = await evoaRepository.getApplicationEvisa({ applicationAlphId, applicantGroupAlphId, userId, multitenancyId, cultureCode }, client);
		if (applicationData && !applicationData.SqlOutput && applicationData.SqlOutput != "Invalid Parameters") {
			applicationData.PPNumber = (applicationData.PPNumber ? encryption.decrypt(applicationData.PPNumber, piSalt) : "");
			applicationData.FullName = (applicationData.FullName ? encryption.decrypt(applicationData.FullName, piSalt) : "");
			let template = await emailRepository.getEmailTemplateByName({ template: "Online_PDF_EVOATemplate_Regular", multitenancyId, cultureCode }, client);
			template = template[0];
			if (template) {
				const hTemplate = handlebar.compile(template.body);
				const result = hTemplate(applicationData);
				const pdfBuffer = await commonUtility.generatePDF(result);
				const fileContent = pdfBuffer,
					filename = applicationAlphId + "_evoa.pdf",
					mimetype = "application/pdf",
					extension = ".pdf";
				evoaRepository.uploadEVOA({
					applicationAlphId, multitenancyId, fileContent,
					filename, mimetype, extension, createdBy: "System"
				}, client);

				return response.success.send(ctx, { data: pdfBuffer, responseType: "application/pdf" });
			} else {
				return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[404].DATA_NOT_FOUND });
			}
		}
		else {
			return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[404].DATA_NOT_FOUND });
		}
	}
};

module.exports.downloadEvisaDoc = async function (ctx) {

	const { applicationAlphId, applicantGroupAlphId } = ctx.params;
	const { multitenancyId, client, userId } = ctx.meta.details.user;
	//get evoa content

	const evoaContent = await evoaRepository.getEVOA({
		applicationAlphId,
		multitenancyId,
		userId
	}, client);

	if (evoaContent) {
		return response.success.send(ctx, { data: evoaContent.fileContent, responseType: evoaContent.mimeType });
	} else {
		const applicantCultureCode = await applicationRepository.getApplicantCultureCode({ applicationAlphId, multitenancyId }, client);
		let cultureCode = applicantCultureCode.masterCode;
		//generate evisa again
		const applicationData = await evoaRepository.getApplicationEvisa({ applicationAlphId, applicantGroupAlphId, userId, multitenancyId, cultureCode }, client);
		if (applicationData && !applicationData.SqlOutput && applicationData.SqlOutput != "Invalid Parameters") {
			applicationData.PPNumber = (applicationData.PPNumber ? encryption.decrypt(applicationData.PPNumber, piSalt) : "");
			applicationData.FullName = (applicationData.FullName ? encryption.decrypt(applicationData.FullName, piSalt) : "");
			let template = await emailRepository.getEmailTemplateByName({ template: "Online_PDF_EVOATemplate_Regular", multitenancyId, cultureCode }, client);
			//template = template[0];
			if (template) {
				// const hTemplate = handlebar.compile(template.body);
				// const result = hTemplate(applicationData);
				// const pdfBuffer = await commonUtility.generatePDF(result);

				const filePath = path.join(__dirname, "../../files/");
				if (!fs.existsSync(filePath)) {
					fs.mkdirSync(filePath);
				}
				const markupRres = await commonUtility.generateHTMLMarkup(applicationData, filePath, template);

				if (markupRres.res) {
					//generate PDF
					const pdfBuffer = await commonUtility.generateEvisaPDF(applicationData.applicationAlphId, filePath);
					if (pdfBuffer) {

						const fileContent = pdfBuffer,
							filename = applicationAlphId + "_evoa.pdf",
							mimetype = "application/pdf",
							extension = ".pdf";
						evoaRepository.uploadEVOA({
							applicationAlphId, multitenancyId, fileContent,
							filename, mimetype, extension, createdBy: "System"
						}, client);

						return response.success.send(ctx, { data: pdfBuffer, responseType: "application/pdf" });
					}
				}
			} else {
				return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[404].DATA_NOT_FOUND });
			}
		}
		else {
			return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[404].DATA_NOT_FOUND });
		}
	}
};


