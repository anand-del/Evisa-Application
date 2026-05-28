/**
 * @module PassportWorker
 * @description Passport worker
 * @author TejasShinde
 */

const { passportRepository, commonRepository } = require("./../../repositories");
const { commonUtility, response, statusCode, encryption } = require("./../../utility");
const { configurationFactory } = require("./../../factories");
const piSalt = configurationFactory().app_config.encryption.pii_salt;
const validationWorker = require("./../validation");

const fixedColumnArr = ["applicationAlphId", "salutationId", "givenName", "surName", "middleName", "genderId", "dateOfBirth", "passportNumber", "passportTypeId",
	"issueDate", "expiryDate", "placeOfIssue", "nationalityId", "permanentAddress", "client","isDraft"];
const encryptColumnArr=["givenName", "surName", "middleName", "passportNumber"];
const encryptColumnArrQat=["surName", "middleName", "passportNumber"];

module.exports.upsertPassport = async function (ctx) {
	const { client, userId, multitenancyId } = ctx.meta.details.user;
	let requestBody = ctx.params;
	let applicantName;
	//Don't validate for draft values
	if (!requestBody.isDraft) {
		const validation = await validationWorker.initBlacklistvalidation(ctx, this.logger);
		if(!validation){
			this.logger.error("Do-validation failed: " + validation);
			throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);
		}
	}
	// For thai, we need to show middle name also in all cases
	if(client == "thai") {
		applicantName = encryption.encrypt((`${requestBody.givenName ? requestBody.givenName + " " : ""}${requestBody.middleName ? requestBody.middleName + " " : ""}${requestBody.surName ? requestBody.surName : ""}`), piSalt);
	} else {
		applicantName = encryption.encrypt((`${requestBody.givenName ? requestBody.givenName + " " : ""}${requestBody.surName ? requestBody.surName : ""}`), piSalt);
	}
	let formattedRequestObj = commonUtility.formatRequest(requestBody, fixedColumnArr);
	requestBody = formattedRequestObj.obj;

	for(let index =0;index<encryptColumnArr.length;index++){
		let key=encryptColumnArr[index];
		requestBody[key]=requestBody[key]? encryption.encrypt(requestBody[key], piSalt):null;
	}
	const passportObj = {
		applicationAlphId: requestBody.applicationAlphId,
		salutationId: requestBody.salutationId,
		givenName: requestBody.givenName,
		surName: requestBody.surName,
		middleName: requestBody.middleName,
		genderId: requestBody.genderId,
		dateOfBirth: requestBody.dateOfBirth,
		passportNumber: requestBody.passportNumber,
		passportTypeId: requestBody.passportTypeId,
		issueDate: requestBody.issueDate,
		expiryDate: requestBody.expiryDate,
		placeOfIssue: requestBody.placeOfIssue,
		nationalityId: requestBody.nationalityId,
		permanentAddress: requestBody.permanentAddress,
		stage: requestBody.stage,
		isDraft: requestBody.isDraft,
		others: formattedRequestObj.others,
		applicantName,
		userId,
		multitenancyId
	};
	const passportResult = await passportRepository.upsertPassport(passportObj, client);
	if(commonUtility.checkSuccess(passportResult)){
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[200].ADDED });
	}
	throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);

};

module.exports.getPassport = async (ctx) => {

	const { client, userId, cultureCode, multitenancyId } = ctx.meta.details.user;

	const { applicationAlphId } = ctx.params;

	const passportObj = {
		applicationAlphId,
		client,
		userId: userId,
		multitenancyId: multitenancyId,
		cultureCode: cultureCode
	};

	let [passportDetails, documentDetails] = await Promise.all([
		passportRepository.getPassport(passportObj, client),
		commonRepository.getDocumentDetails({ applicationAlphId, multitenancyId, userId, type: "passport_internal" }, client)
	]);

	if (!passportDetails) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}
	//check for db data exists

	if (commonUtility.isExtractionEnabled(documentDetails, "isPassportCompleted")) {
		//call extraction
		let response = await ctx.call("v1.extraction.getDocumentExtractedDetailsById", {
			identifier: documentDetails.taigerKeyValue,
			client: passportObj.client
		});
		//mapped the object
		response = await passportRepository.getMappedObj(response, passportObj.client, passportObj.multitenancyId, cultureCode);
		passportDetails = {
			...passportDetails,
			...response
		};
	}
	let formattedResponse=commonUtility.formatResponse(passportDetails);

	if(client=="qat"){
		for(let index =0;index<encryptColumnArrQat.length;index++){
			let key=encryptColumnArrQat[index];
			formattedResponse[key]=formattedResponse[key]? encryption.decrypt(formattedResponse[key], piSalt):null;
		}
	}else{
		for(let index =0;index<encryptColumnArr.length;index++){
			let key=encryptColumnArr[index];
			formattedResponse[key]=formattedResponse[key]? encryption.decrypt(formattedResponse[key], piSalt):null;
		}
	}
	return response.success.send(ctx, { data: formattedResponse });
};

module.exports.addFamilyMember = async function (ctx) {
	let requestBody = ctx.params;
	const { client, userId, multitenancyId } = ctx.meta.details.user;
	let applicantName;
	//Don't validate for draft values
	if (!requestBody.isDraft) {
		const validation = await validationWorker.initBlacklistvalidation(ctx, this.logger);
		if(!validation){
			this.logger.error("Do-validation failed: " + validation);
			throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);
		}
	}
	// For thai, we need to show middle name also in all cases
	if(client == "thai") {
		 applicantName = encryption.encrypt((`${requestBody.givenName ? requestBody.givenName + " " : ""}${requestBody.middleName ? requestBody.middleName + " " : ""}${requestBody.surName ? requestBody.surName : ""}`), piSalt);
	} else {
	     applicantName = encryption.encrypt((`${requestBody.givenName ? requestBody.givenName + " " : ""}${requestBody.surName ? requestBody.surName : ""}`), piSalt);
	}
	let formattedRequestObj = commonUtility.formatRequest(requestBody, fixedColumnArr);
	requestBody = formattedRequestObj.obj;

	for(let index =0;index<encryptColumnArr.length;index++){
		let key=encryptColumnArr[index];
		requestBody[key]=requestBody[key]? encryption.encrypt(requestBody[key], piSalt):null;
	}
	const passportObj = {
		applicationAlphId: requestBody.applicationAlphId,
		applicantGroupAlphId: requestBody.applicantGroupAlphId,
		salutationId: requestBody.salutationId,
		givenName: requestBody.givenName,
		surName: requestBody.surName,
		middleName: requestBody.middleName,
		genderId: requestBody.genderId,
		dateOfBirth: requestBody.dateOfBirth,
		passportNumber: requestBody.passportNumber,
		passportTypeId: requestBody.passportTypeId,
		issueDate: requestBody.issueDate,
		expiryDate: requestBody.expiryDate,
		placeOfIssue: requestBody.issuedBy,
		nationalityId: requestBody.nationalityId,
		permanentAddress: requestBody.permanentAddress,
		stage: requestBody.stage,
		isDraft: requestBody.isDraft,
		others: formattedRequestObj.others,
		applicantName,
		userId,
		multitenancyId
	};
	const passportResult = await passportRepository.addFamilyMember(passportObj, client);
	console.log(passportResult) //eslint-disable-line
	if(commonUtility.checkSuccess(passportResult)){
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[200].ADDED });
	}
	throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);

};

module.exports.getFamilyMember = async (ctx) => {

	const { client, userId, cultureCode, multitenancyId } = ctx.meta.details.user;

	const { applicantGroupAlphId } = ctx.params;

	const passportObj = {
		applicantGroupAlphId,
		client,
		userId: userId,
		multitenancyId: multitenancyId,
		cultureCode: cultureCode
	};

	let memberDetails = await passportRepository.getFamilyMember(passportObj, client);
	if (memberDetails && memberDetails.length) {

		let length = memberDetails.length;
		for (let index = 0; index < length; index++) {
			let memberDetail = memberDetails[index];
			memberDetail.givenName = (encryption.decrypt(memberDetail.givenName, piSalt)).trim();
			memberDetail.surName = (encryption.decrypt(memberDetail.surName, piSalt)).trim();
			memberDetail.passportNumber = (encryption.decrypt(memberDetail.passportNumber, piSalt)).trim();
			memberDetail.middleName =memberDetail.middleName ? (encryption.decrypt(memberDetail.middleName, piSalt)).trim() : "";
			memberDetail.expiryDate = memberDetail.expiryDate ? commonUtility.convertDateToStringwithSlash(memberDetail.expiryDate) : "",
			memberDetail.issueDate = memberDetail.issueDate ? commonUtility.convertDateToStringwithSlash(memberDetail.issueDate) : "",
			memberDetail.dateOfBirth = memberDetail.dateOfBirth ? commonUtility.convertDateToStringwithSlash(memberDetail.dateOfBirth) : "";
		}
	}

	if (!memberDetails) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	return response.success.send(ctx, { data: memberDetails });
};

module.exports.updateFamilyMember = async function (ctx) {
	let requestBody = ctx.params;
	const { client, userId, multitenancyId } = ctx.meta.details.user;
	let applicantName;

	const passportObj = {
		applicationAlphId: requestBody.applicantAlphaId,
		applicantGroupAlphId: requestBody.applicantGroupAlphId,
		givenName: encryption.encrypt(requestBody.givenName, piSalt),
		surName: encryption.encrypt(requestBody.surName, piSalt),
		genderId: requestBody.genderId,
		dateOfBirth: requestBody.dateOfBirth,
		passportNumber: encryption.encrypt(requestBody.passportNumber, piSalt),
		passportTypeId: requestBody.passportTypeId,
		issueDate: requestBody.issueDate,
		expiryDate: requestBody.expiryDate,
		placeOfIssue: requestBody.issuedBy,
		applicantName,
		userId,
		multitenancyId
	};
	const passportResult = await passportRepository.updateFamilyMember(passportObj, client);
	if(commonUtility.checkSuccess(passportResult[0])){
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[200].ADDED });
	}
	throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);

};


