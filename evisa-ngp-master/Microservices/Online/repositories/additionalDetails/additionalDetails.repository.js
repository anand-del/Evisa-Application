/**
 * @module AdditionalDetailsRepository
 * @description Respository for User AdditionalDetails
 * @author KenySushant
 */
const sqlProcess = require("../../database_adapters/mssql/index");
const { commonUtility } = require("../../utility");

/**
 * Submit additionalDetails
 * @param {object} queryData queryData object
 * @param {String} client Client name
 * @returns {Object} Submit additionalDetails Details
 */
module.exports.additionalDetails = async (queryData, client) => {
	const values = [
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "userId", value: queryData.userId },
		{ key: "purposeOfVisitId", value: queryData.purposeOfVisitId },
		{ key: "nextCity", value: queryData.nextCity },
		{ key: "firstTimeTraveller", value: queryData.firstTimeTraveller },
		{ key: "fatherName", value: queryData.fatherName },
		{ key: "motherName", value: queryData.motherName },
		{ key: "spouseName", value: queryData.spouseName },
		{ key: "isMinorApplicant", value: queryData.isMinorApplicant },
		{ key: "minorCaseId", value: queryData.minorCaseId },
		{ key: "isMinorTravellingOnSamePassport", value: queryData.isMinorTravellingOnSamePassport },
		{ key: "minorFamilyName", value: queryData.minorFamilyName },
		{ key: "minorGivenName", value: queryData.minorGivenName },
		{ key: "minorGenderId", value: queryData.minorGenderId },
		{ key: "minorDateOfBirth", value: queryData.minorDateOfBirth },
		{ key: "minorPlaceOfBirth", value: queryData.minorPlaceOfBirth },
		{ key: "financialSupportId", value: queryData.financialSupportId },
		{ key: "yearlyIncomeId", value: queryData.yearlyIncomeId },
		{ key: "others", value: JSON.stringify(queryData.others) },
		{ key: "isDraftFlag", value: queryData.isDraft },
		{ key: "nextStatusName", value: queryData.stage }
	];
	const data = await sqlProcess.executeStoredProcedure(
		"PROC_Online_VAFAdd",
		values,
		client
	);

	return commonUtility.extractSingleDataFromQueryOutput(data);
};

/**
 * Get AdditionalDetails details
 * @param {object} queryData queryData object
 * @param {String} client Client name
 * @returns {Object} Submit group Details
 */
module.exports.getAdditionalDetails = async (queryData, client) => {

	const query = `SELECT purposeOfVisitId, nextCity, firstTimeTraveller, fatherName, motherName, spouseName, isMinorApplicant, minorCaseId,
					isMinorTravellingOnSamePassport, minorFamilyName, minorGivenName, minorGenderId, minorDateOfBirth, minorPlaceOfBirth, financialSupportId, yearlyIncomeId, VAF.others
					FROM TrnApplicationTrack TAT INNER JOIN TrnVAF VAF
					ON TAT.vafId = VAF.vafId
					WHERE TAT.multitenancyId = @multitenancyId AND TAT.applicationAlphId = @applicationAlphId AND TAT.createdBy = @userId`;

	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "userId", value: queryData.userId },
	];
	const dbResult = await sqlProcess.executeQuery( query,values,client );

	return commonUtility.extractSingleDataFromQueryOutput( dbResult );
};
