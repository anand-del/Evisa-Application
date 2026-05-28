/**
 * @module AccommodationRepository
 * @description Respository for User Accommodation
 * @author KenySushant
 */
const sqlProcess = require("../../database_adapters/mssql/index");
const { commonUtility } = require("../../utility");
const commonRepository = require("./../common");

/**
 * Submit accommodation
 * @param {object} queryData queryData object
 * @param {String} client Client name
 * @returns {Object} Submit accommodation Details
 */
module.exports.accommodation = async (queryData, client) => {
	const values = [
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "userId", value: queryData.userId },
		{ key: "placeOfStayId", value: queryData.placeOfStayId },
		{ key: "accommodationOrOwnerName", value: queryData.accommodationOrOwnerName },
		{ key: "referenceDetails", value: queryData.referenceDetails },
		{ key: "cityId", value: queryData.cityId },
		{ key: "districtId", value: queryData.districtId },
		{ key: "subDistrictId", value: queryData.subDistrictId },
		{ key: "pinCode", value: queryData.pinCode },
		{ key: "streetAddress", value: queryData.streetAddress },
		{ key: "others", value: JSON.stringify(queryData.others) },
		{ key: "isDraftFlag", value: queryData.isDraft },
		{ key: "nextStatusName", value: queryData.stage },
	];
	const data = await sqlProcess.executeStoredProcedure(
		"PROC_Online_AccommodationAdd",
		values,
		client
	);

	return commonUtility.extractSingleDataFromQueryOutput(data);
};

/**
 * Get Accommodation details
 * @param {object} queryData queryData object
 * @param {String} client Client name
 * @returns {Object} Submit group Details
 */
module.exports.getAccommodationDetails = async (queryData, client) => {
	const query = `SELECT placeOfStayId, accommodationOrOwnerName, cityId, districtId, subDistrictId, pinCode, streetAddress, ACC.others
					FROM TrnApplicationTrack TAT INNER JOIN TrnAccommodation ACC
					ON TAT.accommodationId = ACC.accommodationId
					WHERE TAT.multitenancyId = @multitenancyId AND TAT.applicationAlphId = @applicationAlphId AND TAT.createdBy = @userId`;

	const values = [
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "userId", value: queryData.userId },
	];
	const dbResult = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractSingleDataFromQueryOutput(dbResult);
};

module.exports.getMappedObj = async (accommodationObj, client, multitenancyId, cultureCode) => {

	// remove buffer content
	delete accommodationObj.fileContent;
	let queryData = {
		cultureCode,
		multitenancyId,
	};
	return {
		accommodationOrOwnerName: accommodationObj.AccommodationOrOwnerName ? accommodationObj.AccommodationOrOwnerName : "",
		cityId: accommodationObj.CityId ? await commonRepository.getListForExtraction(queryData, "LstCity", accommodationObj.CityId, client) : "",
		districtId: accommodationObj.DistrictId ? await commonRepository.getListForExtraction(queryData, "LstDistrict", accommodationObj.DistrictId, client) : "",
		subDistrictId: accommodationObj.SubDistrictId ? await commonRepository.getListForExtraction(queryData, "LstSubDistrict", accommodationObj.SubDistrictId, client) : "",
		placeOfStayId: accommodationObj.PlaceOfStayId ? await commonRepository.getMasterForExtraction(queryData, "MstPlaceOfStay", accommodationObj.PlaceOfStayId, client) : "",
		pinCode: accommodationObj.PinCode ? accommodationObj.PinCode : "",
		streetAddress: accommodationObj.StreetAddress ? accommodationObj.StreetAddress : ""
	};
};
