/**
 * @module AccommodationWorker
 * @description Accommodation` worker
 * @author Yogesh Nishad
 */
const { accommodationRepository, commonRepository, masterRepository } = require("../../repositories");
const { commonUtility, statusCode, response } = require("./../../utility");

const fixedColumnArr = ["stage", "applicationAlphId", "applicantGroupAlphId", "placeOfStayId", "accommodationOrOwnerName",
	"referenceDetails", "cityId", "districtId", "subDistrictId", "pinCode", "streetAddress", "client","isDraft"];

module.exports.submitAccommodation = async function (ctx) {

	const { client, userId, multitenancyId, cultureCode } = ctx.meta.details.user;
	let requestBody = ctx.params;

	let formattedRequestObj = commonUtility.formatRequest(requestBody, fixedColumnArr);
	requestBody = formattedRequestObj.obj;
	if(requestBody.isPreviousWorkExperience==1 && client=="qat"){
		if(requestBody.employerName==null || requestBody.employerName==""  || requestBody.employerName==undefined){
			throw new response.error.APIError(statusCode.HttpStatus[422].UNPROCESSABLE_ENTITY);
		}
	}
	if(requestBody.isInvestmentInOtherCountry==1 && client=="qat"){
		if(requestBody.businessInvestment==null || requestBody.businessInvestment=="" || requestBody.businessInvestment==undefined){
			throw new response.error.APIError(statusCode.HttpStatus[422].UNPROCESSABLE_ENTITY);
		}
		if(requestBody.establishAndOperationCost==null || requestBody.establishAndOperationCost=="" || requestBody.establishAndOperationCost==undefined){
			throw new response.error.APIError(statusCode.HttpStatus[422].UNPROCESSABLE_ENTITY);
		}
		if(requestBody.fundingProjectSource==null || requestBody.fundingProjectSource=="" || requestBody.fundingProjectSource==undefined){
			throw new response.error.APIError(statusCode.HttpStatus[422].UNPROCESSABLE_ENTITY);
		}
	}
	const accommodationObj = {
		applicationAlphId: requestBody.applicationAlphId,
		placeOfStayId: requestBody.placeOfStayId,
		accommodationOrOwnerName: requestBody.accommodationOrOwnerName,
		referenceDetails: requestBody.referenceDetails,
		cityId: requestBody.cityId,
		districtId: requestBody.districtId,
		subDistrictId: requestBody.subDistrictId,
		pinCode: requestBody.pinCode,
		streetAddress: requestBody.streetAddress,
		stage: requestBody.stage,
		isDraft: requestBody.isDraft,
		others: formattedRequestObj.others,
		client,
		userId,
		multitenancyId
	};

	try {
		if (client == "bra") {
			if (requestBody.nationalityId && requestBody.stateOrProvinceofAddressId && requestBody.zipcodeIdOfAddress) {
				const masterDetails = await masterRepository.getJurisdictionFromCountryStateAndZipCode(
					{
						cultureCode,
						countryId: requestBody.nationalityId,
						stateId: requestBody.stateOrProvinceofAddressId,
						zipcodeId: requestBody.zipcodeIdOfAddress
					},
					client
				);
				accommodationObj.others.juridictionPostId = (masterDetails && masterDetails[0] && masterDetails[0].id) ? masterDetails[0].id : null;
			}
		}
	} catch (error) {
		throw new response.error.APIError(statusCode.HttpStatus[424].UPDATE_FAILED);
	}

	let accommodationResult = await accommodationRepository.accommodation(accommodationObj, client);
	if(commonUtility.checkSuccess(accommodationResult)){
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[200].ADDED });
	}
	throw new response.error.APIError(statusCode.HttpStatus[424].UPDATE_FAILED);
};

module.exports.getAccommodation = async function (ctx) {

	const {
		applicationAlphId,
	} = ctx.params;

	const { userId, client, multitenancyId, cultureCode } = ctx.meta.details.user;

	const query = {
		userId,
		cultureCode,
		multitenancyId,
		applicationAlphId,
	};

	let [accommodationDetails, documentDetails] = await Promise.all([
		accommodationRepository.getAccommodationDetails(query, client),
		commonRepository.getDocumentDetails({ applicationAlphId, multitenancyId, userId, type: "HotelBooking" }, client)
	]);

	if (!accommodationDetails) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}
	if (commonUtility.isExtractionEnabled(documentDetails,"isAccommodationCompleted")) {
		//call extraction
		let response = await ctx.call("v1.extraction.getDocumentExtractedDetailsById", {
			identifier: documentDetails.taigerKeyValue,
			client
		});
		//mapped the object
		response = await accommodationRepository.getMappedObj(response, client, multitenancyId, cultureCode);
		accommodationDetails = {
			...accommodationDetails,
			...response
		};
	}
	accommodationDetails = commonUtility.formatResponse(accommodationDetails);
	return response.success.send(ctx, { data: accommodationDetails });
};
