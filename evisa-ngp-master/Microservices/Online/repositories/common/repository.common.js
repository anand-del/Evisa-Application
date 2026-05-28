/**
 * @module RepositoryAccessory
 * @description Accessory for repository
 * @author KenySushant
 */
const sqlProcess = require("../../database_adapters/mssql/index");
const { commonUtility } = require("../../utility");
const masterRepository = require("../master/master.repository");

module.exports.getMultitenancyId = async (client) => {
	const query =
		"SELECT id FROM LstMultitenancy WHERE masterCode=@client AND isActive=@isActive";

	const values = [
		{ key: "client", value: client },
		{ key: "isActive", value: 1 },
	];
	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractSingleDataFromQueryOutput(data).id;
};

module.exports.getProductConfig = async (queryData, client) => {
	const query = `SELECT keyValue
					FROM ProductConfiguration PRD
					INNER JOIN LstMultitenancy LSM ON PRD.multitenancyId = LSM.id
					WHERE LSM.masterCode = @client AND keyName = @keyName`;

	const values = [
		{ key: "keyName", value: queryData.keyName },
		{ key: "client", value: client },
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractSingleDataFromQueryOutput(data);
};
module.exports.getVisaCategoryName = async (queryData, client) => {
	const query = `SELECT DISTINCT LVT.masterCode FROM LstVisaCategory LVT INNER JOIN TrnApplicationTrack TAP
					ON TAP.visaCategoryId = LVT.id
					WHERE applicationAlphId = @applicationAlphId AND TAP.multitenancyId = @multitenancyId`;
	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "applicationAlphId", value: queryData.applicationAlphId }
	];
	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};
module.exports.getDocumentDetails = async (queryData, client) => {
	const query = `SELECT TAD.taigerKeyValue , TTD.isPassportCompleted, TTD.isTravelInformationCompleted, TTD.isAccommodationCompleted, TAD.taigerKeyValue AS id, TAD.isReplaced, DOC.isExtractionEnabled, TAD.IsDocumentSame
					FROM LstDocument DOC
					INNER JOIN TrnApplicantDocument TAD ON DOC.id = TAD.documentId
					INNER JOIN TrnApplicationTrackDetails TTD ON TAD.applicationNumId = TTD.applicationNumId
					WHERE DOC.subType = @type
					AND TTD.applicationAlphId = @applicationAlphId
					AND DOC.multitenancyId = @multitenancyId
					AND TTD.multitenancyId = @multitenancyId
					AND TTD.createdBy = @userId`;

	const values = [
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "userId", value: queryData.userId },
		{ key: "type", value: queryData.type },
	];
	const data = await sqlProcess.executeQuery(query, values, client);

	if (commonUtility.strictCompare(queryData.type, "flightbookingsv2")) {
		return commonUtility.extractDataFromQueryOutput(data);
	}
	return commonUtility.extractSingleDataFromQueryOutput(data);
};

/**
 * This function is used to get the master id
 *
 * @param {object} queryData object
 * @param {String} tablename Master tablename
 * @param {String} value The value to be check for
 * @param {String} client The name of the client
 * @returns {string} masterdata Returns the db result
 */
module.exports.getMasterForExtraction = async (
	queryData,
	tablename,
	value,
	client
) => {
	try {
		value = commonUtility.replaceSpecialCharAndTrim(value);
		queryData.tableName = tablename;
		queryData.whereClause = ` AND masterCode='${value}'`;
		const masterData = await masterRepository.getMaster(queryData, client);
		return commonUtility.isEmptyArray(masterData) ? "" : masterData[0].id;
	} catch (err) {
		return "";
	}
};

/**
 * This function is used to get the list id
 *
 * @param {object} queryData object
 * @param {String} tablename Master tablename
 * @param {String} value The value to be check for
 * @param {String} client The name of the client
 * @returns {string} masterdata Returns the db result
 */
module.exports.getListForExtraction = async (
	queryData,
	tablename,
	value,
	client
) => {
	try {
		queryData.tableName = tablename;
		queryData.inputOptionalParameter = commonUtility.replaceSpecialCharAndTrim(
			value
		);
		queryData.columnName = "masterCode";
		const masterData = await masterRepository.getList(queryData, client);
		return commonUtility.isEmptyArray(masterData) ? "" : masterData[0].id;
	} catch (err) {
		return "";
	}
};

module.exports.getRouteSchema = async (queryData, client) => {
	const query = `DECLARE @masterCode NVARCHAR(50)
	               SELECT @masterCode = masterCode FROM LstRoute WHERE residencyId = @residencyId AND travellingTo = @destinationId AND multitenancyId = @multitenancyId
					IF EXISTS (SELECT 1 FROM ProductConfiguration WHERE keyName = @masterCode AND multitenancyId = @multitenancyId)
						BEGIN
							SELECT keyValue FROM ProductConfiguration WHERE keyName = @masterCode AND multitenancyId = @multitenancyId
						END
					ELSE
						BEGIN
							SELECT keyValue FROM ProductConfiguration WHERE keyName = @keyName AND multitenancyId = @multitenancyId
						END`;

	const values = [
		{ key: "keyName", value: queryData.keyName },
		{ key: "client", value: client },
		{ key: "residencyId", value: queryData.residencyId },
		{ key: "destinationId", value: queryData.destinationId },
		{ key: "multitenancyId", value: queryData.multitenancyId },

	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractSingleDataFromQueryOutput(data);
};

module.exports.getRefNoAndAppointmentTimeAndDate = async (client, applicationAlphId) => {

	const query = `SELECT TAT.webRefNo, TAT.applicantName, TA.AppointmentDate, TA.StartTime, STMPAD.Address
					FROM TrnApplicationTrack TAT
					INNER JOIN TrnAppointment TA ON TAT.applicationNumId = TA.ApplicantId
					INNER JOIN  LstStampingAddress STMPAD ON STMPAD.StampinglocationId= JSON_VALUE(TAT.others,'$.stampingLocation')
					WHERE TAT.applicationAlphId = @applicationAlphId`;

	const values = [
		{ key: "applicationAlphId", value: applicationAlphId }
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.getTemplate = async (templateName, multitenancyId, client) => {
	const query = `SELECT DISTINCT id, masterCode as 'emailTemplateName', subject, fromMail, body, toMail, cc, bcc,
                body, attachmentPath, displayName, languageCode FROM LstEmailTemplates
                WHERE isActive = @isActive AND masterCode = @emailTemplateName AND multitenancyId = @multitenancyId`;

	const values = [
		{ key: "isActive", value: 1 },
		{ key: "emailTemplateName", value: templateName },
		{ key: "multitenancyId", value: multitenancyId },
	];

	const response = await sqlProcess.executeQuery(query, values, client);

	return (commonUtility.extractDataFromQueryOutput(response)) ?
		commonUtility.extractDataFromQueryOutput(response)[0] : null;

};
