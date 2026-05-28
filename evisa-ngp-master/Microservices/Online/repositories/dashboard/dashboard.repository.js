/**
 * @module DashboardRepository
 * @description Respository for Dashboard
 * @author Yogesh Nishad
 */
const sqlProcess = require("../../database_adapters/mssql/index");
const { commonUtility } = require("../../utility");

/**
 * Get getApplications details
 * @param {object} queryData queryData object
 * @param {String} client Client name
 * @returns {Object} Submit group Details
 */
module.exports.getApplications = async (queryData, client) => {
	const values = [
		{ key: "userId", value: queryData.userId },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "cultureCode", value: queryData.cultureCode },
		{ key: "requestType", value: queryData.requestType },
	];

	const data = await sqlProcess.executeStoredProcedure(
		"PROC_Online_UserApplicationGet",
		values,
		client
	);

	return commonUtility.extractDataFromQueryOutput(data);
};

/**
 * Get Applications Status
 * @param {object} queryData queryData object
 * @param {String} client Client name
 * @returns {Object}  Applications Status
 */
module.exports.getApplicationsStatus = async (queryData, client) => {
	const query = `SELECT LST.id, LST.masterCode AS [statusName], LST.flowSequence
					FROM TrnApplicantGroup TAG WITH (NOLOCK)
					INNER JOIN TrnApplicationTrack TAT ON TAG.applicantGroupNumId = TAT.applicantGroupNumId
					AND TAG.userId = @userId
					AND TAT.applicationAlphId = @applicationAlphId
					AND TAT.multitenancyId = @multitenancyId
					INNER JOIN LstStatus LST ON TAT.statusId = LST.id`;

	const values = [
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "applicantGroupAlphId", value: queryData.applicantGroupAlphId },
		{ key: "userId", value: queryData.userId },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "cultureCode", value: queryData.cultureCode },
	];

	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractSingleDataFromQueryOutput(data);
};

/**
 * Delete Application Group
 * @param {object} queryData queryData object
 * @param {String} client Client name
 * @returns {Object}  Delete Application Group
 * */
module.exports.deleteApplicationGroup = async (queryData, client) => {
	const values = [
		{ key: "applicantGroupAlphId", value: queryData.applicantGroupAlphId },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "userId", value: queryData.userId },
	];

	const data = await sqlProcess.executeStoredProcedure(
		"PROC_Online_DeleteDocket",
		values,
		client
	);

	return commonUtility.extractSingleDataFromQueryOutput(data);
};

module.exports.getDocumentWithContent = async (data) => {
	const query = `
		DECLARE @ApplicationNumId INT = (SELECT applicationNumId FROM TrnApplicationTrack WITH (NOLOCK) WHERE multitenancyId = @multitenancyId AND applicationAlphId = @applicationAlphId AND createdBy = @userId)
		SELECT TDC.FileContent, TAD.fileName, TAD.mimeType, TAD.applicantDocId, TAD.documentId AS 'documentListid'
		FROM TrnApplicantDocument TAD 
		INNER JOIN TrnDocumentContent TDC ON TAD.fileContentId = TDC.fileContentId
		WHERE applicationNumId = @ApplicationNumId`;

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "userId", value: data.userId }
	];

	const response = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractDataFromQueryOutput(response);
};
