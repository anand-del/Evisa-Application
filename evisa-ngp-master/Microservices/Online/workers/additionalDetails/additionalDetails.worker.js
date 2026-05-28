/**
 * @module AdditionalDetailsWorker
 * @description AdditionalDetails worker
 * @author Yogesh Nishad
 */
const { additionalDetailsRepository } = require("../../repositories");
const { commonUtility, statusCode, response } = require("./../../utility");

const fixedColumnArr = ["stage", "applicationAlphId", "purposeOfVisitId", "nextCity", "firstTimeTraveller",
	"fatherName", "motherName", "spouseName", "isMinorApplicant", "minorCaseId", "isMinorTravellingOnSamePassport",
	"minorFamilyName", "minorGivenName", "minorGenderId", "minorDateOfBirth", "minorPlaceOfBirth", "ministryJuridictionId",
	"financialSupportId", "yearlyIncomeId", "client","isDraft"];

module.exports.submitAdditionalDetails = async function (ctx) {

	const { client, userId, multitenancyId } = ctx.meta.details.user;
	let requestBody = ctx.params;
	if(client=="qat"){
		if(requestBody.currentResidentialAAddressOne!=null){
			requestBody.qatarAddressLineOne=null;
			requestBody.nameOfContactInQatar=null;
			requestBody.addressOfContactInQatar=null;
			requestBody.IsdCodeinQatar=null;
			requestBody.mobileinQatar=null;
		}
		if(requestBody.qatarAddressLineOne!=null){
			requestBody.currentResidentialAAddressOne=null;
			requestBody.countryNationalityId=null;
		}
		if(requestBody.qatarAddressLineOne==null && requestBody.currentResidentialAAddressOne==null){
			throw new response.error.APIError(statusCode.HttpStatus[422].UNPROCESSABLE_ENTITY);
		}
		if(requestBody.qatarAddressLineOne!=null){
			if(requestBody.nameOfContactInQatar==null || requestBody.addressOfContactInQatar==null || requestBody.IsdCodeinQatar==null || requestBody.mobileinQatar==null){
				throw new response.error.APIError(statusCode.HttpStatus[422].UNPROCESSABLE_ENTITY);
			}
		}
		if(requestBody.currentResidentialAAddressOne!=null){
			if(requestBody.countryNationalityId==null){
				throw new response.error.APIError(statusCode.HttpStatus[422].UNPROCESSABLE_ENTITY);
			}
		}
	}
	let formattedRequestObj = commonUtility.formatRequest(requestBody, fixedColumnArr);
	requestBody = formattedRequestObj.obj;

	let additonalDetailsObj = {
		applicationAlphId: requestBody.applicationAlphId,
		purposeOfVisitId: requestBody.purposeOfVisitId,
		nextCity: requestBody.nextCity,
		firstTimeTraveller: requestBody.firstTimeTraveller,
		fatherName: requestBody.fatherName,
		motherName: requestBody.motherName,
		spouseName: requestBody.spouseName,
		isMinorApplicant: requestBody.isMinorApplicant,
		minorCaseId: requestBody.minorCaseId,
		isMinorTravellingOnSamePassport: requestBody.isMinorTravellingOnSamePassport,
		minorFamilyName: requestBody.minorFamilyName,
		minorGivenName: requestBody.minorGivenName,
		minorGenderId: requestBody.minorGenderId,
		minorDateOfBirth: requestBody.minorDateOfBirth,
		minorPlaceOfBirth: requestBody.minorPlaceOfBirth,
		ministryJuridictionId: requestBody.ministryJuridictionId,
		financialSupportId: requestBody.financialSupportId,
		yearlyIncomeId: requestBody.yearlyIncomeId,
		stage: requestBody.stage,
		isDraft: requestBody.isDraft,
		others: formattedRequestObj.others,
		userId,
		multitenancyId
	};

	let additionalResult = await additionalDetailsRepository.additionalDetails(additonalDetailsObj, client);
	if(commonUtility.checkSuccess(additionalResult)){
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[200].ADDED });
	}
	throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);
};

module.exports.getAdditionalDetails = async function (ctx) {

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

	let additionalDetails = await additionalDetailsRepository.getAdditionalDetails( query,client );
	if (!commonUtility.checkIfDataExists(additionalDetails)) {
		return response.success.send( ctx,{ responseStatus: statusCode.HttpStatus[ 220 ].DATA_NOT_FOUND } );
	}
	let formattedResponse=commonUtility.formatResponse(additionalDetails);
	return response.success.send(ctx, { data: formattedResponse });
};
