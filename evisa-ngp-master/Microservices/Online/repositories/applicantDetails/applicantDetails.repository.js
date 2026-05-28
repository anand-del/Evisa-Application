/**
 * @module ApplicantDetailsRepository
 * @description Respository for User ApplicantDetails
 * @author TejasShinde
 */
const sqlProcess = require("../../database_adapters/mssql/index");
const { commonUtility } = require("../../utility");

module.exports.submitApplicantDetails = async (queryData, client) => {
	const values = [
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "userId", value: queryData.userId },
		{ key: "maritalStatusId", value: queryData.maritalStatusId },
		{ key: "previousNationalityId", value: queryData.previousNationalityId },
		{ key: "currentNationalityId", value: queryData.currentNationalityId },
		{ key: "professionId", value: queryData.professionId },
		{ key: "occupationId", value: queryData.occupationId },
		{ key: "qualificationId", value: queryData.qualificationId },
		{ key: "relationshipId", value: queryData.relationshipId },
		{ key: "surNameAtBirth", value: queryData.surNameAtBirth },
		{ key: "birthCountryId", value: queryData.birthCountryId },
		{ key: "email", value: queryData.email },
		{ key: "isdCode", value: queryData.isdCode },
		{ key: "mobile", value: queryData.mobile },
		{ key: "others", value: JSON.stringify(queryData.others) },
		{ key: "isDraftFlag", value: queryData.isDraft },
		{ key: "nextStatusName", value: queryData.stage }
	];

	const data = await sqlProcess.executeStoredProcedure(
		"PROC_Online_ApplicantDetailAdd",
		values,
		client
	);

	return commonUtility.extractSingleDataFromQueryOutput(data);
};

module.exports.getApplicantDetails = async (queryData, client) => {
	const query = `SELECT maritalStatusId, previousNationalityId, currentNationalityId, professionId, occupationId, qualificationId,
	                relationshipId, surNameAtBirth, birthCountryId, email, isdCode, mobile, TAD.others
					FROM TrnApplicationTrack TAT INNER JOIN TrnApplicantDetail TAD
					ON TAT.applicantDetailId = TAD.applicantDetailId
					WHERE TAT.multitenancyId = @multitenancyId AND TAT.applicationAlphId = @applicationAlphId AND TAT.createdBy = @userId`;

	const values = [
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "userId", value: queryData.userId },
	];
	const dbResult = await sqlProcess.executeQuery( query,values,client );

	return commonUtility.extractSingleDataFromQueryOutput( dbResult );

};

