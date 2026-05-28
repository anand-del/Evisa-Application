/**
 * @module ApplicantDetailsWorker
 * @description ApplicantDetails worker
 * @author Yogesh Nishad
 */
const { applicantDetailsRepository } = require("../../repositories");
const { commonUtility, statusCode, response, encryption } = require("./../../utility");
const validationWorker = require("./../validation");
const { configurationFactory } = require("./../../factories");
const piSalt = configurationFactory().app_config.encryption.pii_salt;

const fixedColumnArr = ["stage", "applicationAlphId", "applicantGroupAlphId", "maritalStatusId", "previousNationalityId", "currentNationalityId", "professionId", "occupationId", "qualificationId", "relationshipId", "surNameAtBirth", "birthCountryId", "email", "isdCode", "mobile", "client"];

module.exports.submitApplicantDetails = async function (ctx) {
	const { client, userId, multitenancyId } = ctx.meta.details.user;
	let requestBody = ctx.params;
	let applicantName;
	if (!requestBody.isDraft) {
		const validation = await validationWorker.initSecLevelvalidation(ctx, this.logger);
		if(!validation){
			this.logger.error("second level validation failed: " + validation);
			throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);
		}
	}
	if(client == "ner") {
		applicantName = encryption.encrypt((`${requestBody.givenName ? requestBody.givenName + " " : ""}${requestBody.surName ? requestBody.surName : ""}`), piSalt);
		requestBody.applicantName = applicantName;
		requestBody.givenName = encryption.encrypt(requestBody.givenName, piSalt);
		requestBody.surName = encryption.encrypt(requestBody.surName, piSalt);
	}
	let formattedRequestObj = commonUtility.formatRequest(requestBody, fixedColumnArr);
	requestBody = formattedRequestObj.obj;

	let applicantDetailsObj = {
		applicationAlphId: requestBody.applicationAlphId,
		applicantGroupAlphId: requestBody.applicantGroupAlphId,
		maritalStatusId: requestBody.maritalStatusId,
		previousNationalityId: requestBody.previousNationalityId,
		currentNationalityId: requestBody.currentNationalityId,
		professionId: requestBody.professionId,
		occupationId: requestBody.occupationId,
		qualificationId: requestBody.qualificationId,
		relationshipId: requestBody.relationshipId,
		surNameAtBirth: requestBody.surNameAtBirth,
		birthCountryId: requestBody.birthCountryId,
		email: requestBody.email,
		isdCode: requestBody.isdCode,
		mobile: requestBody.mobile,
		stage: requestBody.stage,
		isDraft: requestBody.isDraft,
		others: formattedRequestObj.others,
		userId,
		multitenancyId
	};

	let applicantDetailResult = await applicantDetailsRepository.submitApplicantDetails(applicantDetailsObj, client);
	if(commonUtility.checkSuccess(applicantDetailResult)){
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[200].ADDED });
	} else {
		throw new response.error.APIError(statusCode.HttpStatus[424].UPDATE_FAILED);
	}
};

module.exports.getApplicantDetails = async function (ctx) {

	const {
		applicationAlphId,
		applicantGroupAlphId
	} = ctx.params;

	const { userId, client, multitenancyId, cultureCode } = ctx.meta.details.user;

	const query = {
		userId,
		cultureCode,
		multitenancyId,
		applicantGroupAlphId,
		applicationAlphId,
	};

	let applicantDetails = await applicantDetailsRepository.getApplicantDetails( query,client );

	if (!commonUtility.checkIfDataExists(applicantDetails)) {
		return response.success.send( ctx,{ responseStatus: statusCode.HttpStatus[ 220 ].DATA_NOT_FOUND } );
	}
	let formattedResponse=commonUtility.formatResponse(applicantDetails);
	if(commonUtility.checkIfDataExists(formattedResponse)) {
		if(client == "ner") {
			formattedResponse.applicantName = encryption.decrypt(formattedResponse.applicantName, piSalt).trim();
			formattedResponse.givenName = encryption.decrypt(formattedResponse.givenName, piSalt).trim();
			formattedResponse.surName = encryption.decrypt(formattedResponse.surName, piSalt).trim();
		}
	}
	return response.success.send(ctx, { data: formattedResponse });
};
