/**
 * @module ApplicationRepository
 * @description Application repository
 * @author KenySushant
 */
const sqlProcess = require("../../database_adapters/mssql/index");
const { commonUtility } = require("./../../utility");

/**
 * Assign Applications to Appraise
 *
 * @param {Object} data applicantGroupId, multitenancyId, appraiserId, appraiseeId client
 *
 * @returns {Array} Acknowledgement
 */
module.exports.assignApplicationGroupIdToAppraisee = async (data) => {
	const values = [
		{ key: "appraiserId", value: data.appraiserId },
		{ key: "appraiseeId", value: data.appraiseeId },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "cultureCode", value: data.cultureCode },
	];

	(data.operation === "assign") ?
		values.push({ key: "applicantGroupAlphIds", value: (data.applicantGroupAlphId) ? data.applicantGroupAlphId : null }) :
		values.push({ key: "applicationAlphIds", value: (data.applicationAlphId) ? data.applicationAlphId : null });

	const acknowledgement = await sqlProcess.executeStoredProcedure(
		(data.operation === "assign") ? "PROC_BackOffice_GroupAssignmentAdd" : "PROC_BackOffice_ReAssignmentAdd",
		values,
		data.client
	);

	return commonUtility.extractSqlOutputFromSPOutput(acknowledgement);
};

/**
 * Get all appraisers
 *
 * @param {Object} data multitenancyId
 *
 * @returns {Array} Appraisers
 */
module.exports.getAppraisers = async (data) => {
	let query = "";

	if (commonUtility.strictCompare(data.masterCode, "ALL")) {
		query = `SELECT empId as 'id', employeeName as 'name', EMR.masterCode
	FROM EmpMaster EMP WITH (NOLOCK)
	INNER JOIN EmpRole EMR ON EMR.id= EMP.roleId
	WHERE EMR.masterCode in ('OCSupervisor','AppraisalOfficer','MOFAOfficer','MOFASupervisor', 'AdjudicationOfficer','AdjudicationVerifier')
	AND EMP.multitenancyId = @multitenancyId AND EMP.isActive = @isActive`;

	} else if (data.applicationNumId) {
		query = `SELECT email from EmpMaster where empId=(
                SELECT TOP 1 appraiserId from TrnApplicationAssessment WHERE applicationNumId=@applicationNumId order by assignedOn desc)
				AND  multitenancyId = @multitenancyId AND isActive = @isActive`;

	} else {
		query = `BEGIN
		DECLARE @roleId TINYINT = (SELECT id FROM EmpRole WITH (NOLOCK) WHERE multitenancyId = @multitenancyId AND masterCode = @masterCode)
		SELECT empId as 'id', employeeName as 'name'
		FROM EmpMaster WITH (NOLOCK)
		WHERE roleId = @roleId AND multitenancyId = @multitenancyId AND isActive = @isActive
		END`;
	}
	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "applicationNumId", value: data.applicationNumId },
		{ key: "masterCode", value: data.masterCode },
		{ key: "isActive", value: 1 }

	];
	const appraisers = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractDataFromQueryOutput(appraisers);
};

/**
 * Get application's events history
 *
 * @param {Object} data multitenancyId, applicationAlphId, client, cultureCode
 *
 * @returns {Array} Event History
 */
module.exports.getEventsHistory = async (data) => {
	const values = [{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "cultureCode", value: data.cultureCode },
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "empId", value: data.employeeId }
	];

	const output = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_GetEventHistory",
		values,
		data.client
	);
	return commonUtility.extractDataFromSPOutput(output);
};

/**
 * Get application's status and date
 *
 * @param {Object} data multitenancyId, applicationAlphId, client, cultureCode
 *
 * @returns {Array} Event History
 */
module.exports.getApplicationStatusAndDate = async (data) => {
	const query = `BEGIN
						DECLARE @applicationNumId INT
						DECLARE @visaNumber varchar(255)
						DECLARE @StatusId SMALLINT
						DECLARE @DBToLocalTimeDifference DECIMAL(18,0)
						SELECT @applicationNumId = applicationNumId, @StatusId = statusId FROM TrnApplicationTrack WITH (NOLOCK) WHERE applicationAlphId = @applicationAlphId AND multitenancyId = @multitenancyId
						SELECT @visaNumber = visaNumber FROM TrnVisaStatus where applicationNumId=@applicationNumId
						SELECT @DBToLocalTimeDifference = CONVERT(DECIMAL(18,0),keyValue) FROM ProductConfiguration WHERE multitenancyId = @multitenancyId AND keyName = 'DBServer_To_LocalTimeZone_In_Min'
						SELECT top 1 MST.id, masterCode, JSON_VALUE(MST.displayName, '$.BackOffice."' + @cultureCode + '"') AS 'currentStatus',
						DATEADD(MINUTE, @DBToLocalTimeDifference,TAH.createdDateTime) AS 'dateTime',
						MST.processCompleted, MST.backOfficeProcessCompleted,
						CASE WHEN JSON_VALUE(TAT.Others,'$.isVisaExpressOrEmergency')=1  THEN 'Express' ELSE 'Normal' END 'ProcessingCategory',
						CASE WHEN JSON_VALUE(TAT.Others,'$.isVisaExpressOrEmergency')=1   THEN 'Within 3 Business days' ELSE '3 to 5 business days'END 'ProcessingTime',
						@visaNumber as visaNumber
						FROM TrnApplicationHistory TAH INNER JOIN LstStatus MST
						ON TAH.statusId = MST.id AND MST.id = @StatusId
						Inner Join TrnApplicationTrack TAT on TAT.applicationNumId=@applicationNumId
						WHERE TAH.applicationNumId = @applicationNumId ORDER BY dateTime DESC
                   END`;

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "cultureCode", value: data.cultureCode },
	];

	const applicationStatusAndDate = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractSingleDataFromQueryOutput(applicationStatusAndDate);
};

/**
 * Add Comments for the given Application
 *
 * @param {Object} data multitenancyId, applicationAlphId, statusId, checklistMapIds, client, employeeId
 *
 * @returns {Boolean} Acknowledgement
 */
module.exports.addComments = async (data) => {
	const values = [
		{ key: "empId", value: data.employeeId },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "statusId", value: data.statusId },
		{ key: "checklistMapIds", value: data.checklistMapIds },
		{ key: "Comment", value: data.comments },
	];

	const output = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_ReviewerCommentAdd",
		values,
		data.client
	);

	return commonUtility.extractSqlOutputFromSPOutput(output);
};

/**
 * Search applications
 *
 * @param {Object} data client, multitenancyId, webRefNo, passNumber, inwardNumber, firstName, lastName, sourceCountry, arrivalDate, departureDate, telNo, emailId, rowIndex, noOfRecords
 *
 * @return {Array} Applications
 */
module.exports.searchApplications = async (data) => {
	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "webRefNo", value: data.webRefNo },
		{ key: "inwardNumber", value: data.inwardNumber },
		{ key: "passportNumber", value: data.passportNumber },
		{ key: "firstName", value: data.firstName },
		{ key: "lastName", value: data.lastName },
		{ key: "mobileNumber", value: data.mobileNumber },
		{ key: "emailId", value: data.emailId },
		{ key: "rowIndex", value: data.rowIndex },
		{ key: "noOfRecords", value: data.noOfRecords },
		{ key: "empId", value: data.employeeId },
		{ key: "cultureCode", value: data.cultureCode }
	];

	const output = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_GlobalSearchGet",
		values,
		data.client
	);
	return commonUtility.extractDataFromSPOutput(output, true);
};
module.exports.getStatusId = (data) => {
	const query = "SELECT DISTINCT Id FROM MstStatus WHERE Name = @INPUT1";
	const paramObject = [
	  { key: "INPUT1", value: data.status }
	];

	return sqlProcess.executeQuery(query, paramObject, data.client);
};
module.exports.getApplicationInfo = async (data) => {

	const query = `SELECT TAG.applicantGroupAlphId, TAT.applicantName, TAT.webRefNo, TAT.applicationNumId, TAG.userId, USM.travelAgentId,
				TDL.email, USM.email 'primaryEmail' , LAN.masterCode as cultureCode,
				JSON_VALUE(RES.displayName, '$.MultiLingual."' + LAN.masterCode + '"') AS 'countryOfApplication',
				JSON_VALUE(TTO.displayName, '$.MultiLingual."' + LAN.masterCode + '"') AS 'mission', TAP.passportNumber,
				CASE WHEN JSON_VALUE(TAC.others, '$.isPostalAndResidentialAddressSame') = 2 THEN (JSON_VALUE(TAC.others, '$.residentialAddressLineOne') + ' ' + JSON_VALUE(TAC.others, '$.residentialAddressLineTwo')) 
				ELSE (JSON_VALUE(TAC.others, '$.postalAddressLineOne') + ' ' + JSON_VALUE(TAC.others, '$.postalAddressLineTwo')) END AS PostalAddress
				FROM TrnApplicantGroup TAG
				INNER JOIN TrnApplicationTrack TAT ON TAT.applicantGroupNumId = TAG.applicantGroupNumId
				INNER JOIN TrnApplicationTrackDetails TDL ON TDL.applicationNumId = TAT.applicationNumId
				INNER JOIN UserMaster USM ON USM.userId = TAG.userId
				INNER JOIN MstNationality RES ON RES.id = TAT.residencyId
				INNER JOIN LstRoute RTE ON RTE.id = TAT.routeId
				INNER JOIN MstNationality TTO ON TTO.id = RTE.travellingTo
				INNER JOIN MstLanguage LAN ON LAN.id = TDL.languageId
				INNER JOIN TrnApplicantPassport TAP ON TAT.passportId = TAP.passportId
				INNER JOIN TrnAccommodation TAC ON TAC.accommodationId = TAT.accommodationId
				WHERE TAT.multitenancyId = @multitenancyId AND  ${data.applicationAlphId ? `
				 TAT.applicationAlphId=@applicationAlphId `: `
				 TAG.applicantGroupAlphId=@applicantGroupAlphId `}
	
	`;

	const values = [
		{ key: "applicantGroupAlphId", value: data.applicantGroupAlphId },
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "isPrimary", value: 1 }
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);

	if (data.applicationAlphId) {
		return commonUtility.extractSingleDataFromQueryOutput(output);
	}
	return commonUtility.extractDataFromQueryOutput(output);

};

module.exports.getCheckListData = async (checklistMapIds, multitenancyId, cultureCode, client) => {
	const query = `SELECT JSON_VALUE(MSCL.displayName,'$.MultiLingual."' + @cultureCode + '"')  as description FROM LstStatusCheckListMap MSCLM
			INNER JOIN LstStatusCheckList MSCL ON MSCL.id = MSCLM.checkListId
			WHERE MSCLM.id IN (${checklistMapIds}) AND MSCLM.multitenancyId = @multitenancyId
			`;

	const values = [
		{ key: "multitenancyId", value: multitenancyId },
		{ key: "cultureCode", value: cultureCode }
	];

	const output = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(output);
};

module.exports.getStatusByTenant = async (data) => {
	const values = [{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "empId", value: data.employeeId },
		{ key: "cultureCode", value: data.cultureCode },
		{ key: "statusMasterCode", value: data.statusMasterCode }
	];

	const output = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_RoleWiseStatusList",
		values,
		data.client
	);
	return commonUtility.extractDataFromSPOutput(output);
};

module.exports.updateVisaDetails = async (data) => {
	let query="";
	let values="";
	if(data.client=="qat"){
		query = `BEGIN	
		DECLARE @ApplicationNumId INT
		DECLARE @getDate DATETIME = GETDATE()
		SELECT @applicationNumId = applicationNumId FROM TrnApplicationTrackDetails WITH (NOLOCK) WHERE applicationAlphId = @applicationAlphId AND multitenancyId = @multitenancyId
		IF @ApplicationNumId IS NULL
			BEGIN
				SELECT 'Invalid inputs' AS SqlOutput
				RETURN
			END
		ELSE
				IF (EXISTS (SELECT applicationNumId FROM TrnVisaStatus WHERE applicationNumId = @ApplicationNumId) )
					BEGIN
						UPDATE TrnVisaStatus	
						SET visaNumber = @visaNumber,
							comments = @comments,
							visaIssueDate = @visaIssueDate,
							modifiedBy = @empId,
							stayDuration = @stayDuration,
							visaValidFrom = @visaValidFrom,
							visaExpiryDate = @visaExpiryDate,
							entryTypeId    = @noOfEntries,	
							modifiedDateTime = @getDate
						WHERE applicationNumId = @ApplicationNumId
						SELECT 'Updated Successfully' AS SqlOutput
					END
				ELSE
					BEGIN
						INSERT INTO TrnVisaStatus (applicationNumId, visaNumber, comments, visaIssueDate, createdBy, createdDateTime, modifiedBy, modifiedDateTime, visaValidFrom, stayDuration, visaExpiryDate, entryTypeId)
						VALUES (@ApplicationNumId, @visaNumber, @comments, @visaIssueDate, @empId, @getDate, @empId, @getDate, @visaValidFrom, @stayDuration, @visaExpiryDate, @noOfEntries)
					END
			
		END`;
		values = [
			{ key: "multitenancyId", value: data.multitenancyId },
			{ key: "applicationAlphId", value: data.applicationAlphId },
			{ key: "visaNumber", value: data.visaNumber },
			{ key: "comments", value: data.comments },
			{ key: "visaIssueDate", value: data.visaIssueDate ? data.visaIssueDate : commonUtility.getCurrentDate() },
			{ key: "visaValidFrom", value: data.visaValidFrom },
			{ key: "noOfEntries", value: data.numberEntries ? data.numberEntries : "" },
			{ key: "visaExpiryDate", value: data.visaExpiry },
			{ key: "stayDuration", value: data.stayDuration },
			{ key: "empId", value: data.employeeId },
		];
	}
	else{
		query = `BEGIN	
		DECLARE @ApplicationNumId INT
		DECLARE @getDate DATETIME = GETDATE()
		SELECT @applicationNumId = applicationNumId FROM TrnApplicationTrackDetails WITH (NOLOCK) WHERE applicationAlphId = @applicationAlphId AND multitenancyId = @multitenancyId
		IF @ApplicationNumId IS NULL
			BEGIN
				SELECT 'Invalid inputs' AS SqlOutput
				RETURN
			END
		ELSE
			IF (NOT EXISTS (SELECT visaNumber FROM TrnVisaStatus WHERE visaNumber = @visaNumber) )
				IF (EXISTS (SELECT applicationNumId FROM TrnVisaStatus WHERE applicationNumId = @ApplicationNumId) )
					BEGIN
						UPDATE TrnVisaStatus	
						SET visaNumber = @visaNumber,
							comments = @comments,
							visaIssueDate = @visaIssueDate,
							modifiedBy = @empId,
							stayDuration = @stayDuration,
							visaValidFrom = @visaValidFrom,
							visaExpiryDate = @visaExpiryDate,
							entryTypeId    = @noOfEntries,	
							visaExpiryId = @visaExpiryId,		
							modifiedDateTime = @getDate
						WHERE applicationNumId = @ApplicationNumId
						SELECT 'Updated Successfully' AS SqlOutput
					END
				ELSE
					BEGIN
						INSERT INTO TrnVisaStatus (applicationNumId, visaNumber, comments, visaIssueDate, createdBy, createdDateTime, modifiedBy, modifiedDateTime, visaValidFrom, stayDuration, visaExpiryDate, entryTypeId, visaExpiryId)
						VALUES (@ApplicationNumId, @visaNumber, @comments, @visaIssueDate, @empId, @getDate, @empId, @getDate, @visaValidFrom, @stayDuration, @visaExpiryDate, @noOfEntries, @visaExpiryId)
					END
			ELSE
				BEGIN
					THROW 51000, 'The record already exist.', 1;  
				END
		END`;

		values = [
			{ key: "multitenancyId", value: data.multitenancyId },
			{ key: "applicationAlphId", value: data.applicationAlphId },
			{ key: "visaNumber", value: data.visaNumber },
			{ key: "comments", value: data.comments },
			{ key: "visaIssueDate", value: data.visaIssueDate ? data.visaIssueDate : commonUtility.getCurrentDate() },
			{ key: "visaValidFrom", value: data.visaValidFrom },
			{ key: "noOfEntries", value: data.numberEntries ? data.numberEntries : "" },
			{ key: "visaExpiryDate", value: data.visaExpiry },
			{ key: "stayDuration", value: data.stayDuration },
			{ key: "empId", value: data.employeeId },
			{ key: "visaExpiryId", value: data.visaxpiryId },
		];
	}

	const output = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractDataFromQueryOutput(output);
};

module.exports.getEVOA = async (queryData, client) => {
	const query = `SELECT fileName, extension, mimeType, PRD.keyValue
					FROM TrnApplicationTrack TAT WITH (NOLOCK)
					LEFT JOIN TrnVisaDocument TVD WITH (NOLOCK) ON TVD.applicationNumId = TAT.applicationNumId
					CROSS JOIN ProductConfiguration PRD WITH (NOLOCK)
					WHERE TAT.applicationAlphId = @applicationAlphId
					AND TAT.multitenancyId = @multitenancyId
					AND PRD.keyName = 'visaDocumentSpecifications'
					AND PRD.multitenancyId = @multitenancyId`;

	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "applicationAlphId", value: queryData.applicationAlphId }
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.getVisaType = async (queryData, client) => {
	const query = `SELECT DISTINCT LVT.masterCode FROM TrnApplicationTrack TAT INNER JOIN LstVisaType LVT
					ON TAT.visaTypeId = LVT.id
					WHERE applicationAlphId = @applicationAlphId AND TAT.multitenancyId = @multitenancyId`;
	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "applicationAlphId", value: queryData.applicationAlphId }
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.getVisaCategory = async (queryData, client) => {
	const query = `SELECT DISTINCT LVT.masterCode FROM TrnApplicationTrack TAT INNER JOIN LstVisaType LVT
					ON TAT.visaTypeId = LVT.id
					WHERE applicationAlphId = @applicationAlphId AND TAT.multitenancyId = @multitenancyId`;
	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "applicationAlphId", value: queryData.applicationAlphId }
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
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
module.exports.getValidationValues = async (queryData, client) => {

	const query = `SELECT TAP.expiryDate, CAT.noofDays, TAT.visaTypeId, TTR.arrivalDate, COALESCE(CAST(JSON_VALUE(TAT.others, '$.isQatarResident') as int),0) as isQatarResident
				FROM TrnApplicationTrack TAT
				INNER JOIN TrnApplicantPassport TAP ON TAT.passportId = TAP.passportId
				INNER JOIN TrnTravelInformation TTR ON TAT.travelInformationId = TTR.travelInformationId
				INNER JOIN LstVisaCategory CAT ON TAT.visaCategoryId = CAT.id
				WHERE TAT.multitenancyId = @multitenancyId AND TAT.applicationAlphId = @ApplicationAlphId`;

	const values = [
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "multitenancyId", value: queryData.multitenancyId }
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.visaExpectedDate = async (queryData, client) => {
	const values = [
		{ key: "visaTypeId", value: queryData.visaTypeId },
		{ key: "cultureCode", value: queryData.cultureCode },
		{ key: "multitenancyId", value: queryData.multitenancyId },
	];

	const data = await sqlProcess.executeStoredProcedure(
		"PROC_Online_GetExpectedDate",
		values,
		client
	);
	return commonUtility.extractDataFromSPOutput(data);
};

/**
 * Get Fields History
 *
 * @param {Object} data multitenancyId and applicationAlphId
 *
 * @returns {Array} Fields history
 */
module.exports.getFieldsHistory = async (data) => {
	const values = [{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "cultureCode", value: data.cultureCode },
		{ key: "applicationAlphId", value: data.applicationAlphId }
	];

	const output = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_GetFieldHistory",
		values,
		data.client
	);
	return commonUtility.extractDataFromSPOutput(output);
};


module.exports.getApplicantCultureCode = async (params, client) => {
	let query = `SELECT LANG.masterCode , JSON_VALUE(LANG.displayName, '$.LanguageCode') AS 'languageCode'
                   FROM TrnApplicationTrackDetails TTD
                   INNER JOIN MstLanguage LANG ON LANG.id=TTD.languageId 
                   WHERE TTD.multitenancyId = @multitenancyId AND TTD.applicationAlphId=@applicationAlphId`;

	const values =
		[
			{ key: "applicationAlphId", value: params.applicationAlphId },
			{ key: "multitenancyId", value: params.multitenancyId }
		];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractSingleDataFromQueryOutput(data);
};

module.exports.getVerification = async (params) => {
	const query = ` SELECT verification FROM TrnApplicantDocument A 
	WHERE  applicationNumId IN (
	SELECT applicationNumId FROM TrnApplicationTrack WHERE applicationAlphId = @applicationAlphID) `;

	const values = [
		{ key: "applicationAlphId", value: params.applicationAlphId }
	];
	const data = await sqlProcess.executeQuery(query, values, params.client);
	return commonUtility.extractDataFromQueryOutput(data);
};

/**
 * Add Comments for the given Application
 *
 * @param {Object} data multitenancyId, applicationAlphId, statusId, checklistMapIds, client, employeeId
 *
 * @returns {Boolean} Acknowledgement
 */
module.exports.allocateSlot = async (data) => {
	const values = [
		{ key: "fromDate", value: data.fromDate },
		{ key: "toDate", value: data.toDate },
		{ key: "refDate", value: data.refDate ? data.refDate : null },
		{ key: "visaGroup", value: data.visaGroup },
		{ key: "allocationCategory", value: data.allocationCategory },
		{ key: "timeBands", value: data.timeBands },
		{ key: "seatCount", value: data.seatCount }
	];

	const output = await sqlProcess.executeStoredProcedure(
		"SP_CreateSlots",
		values,
		data.client
	);

	return (output.recordset ? output.recordset[0].errorMessage : "Added Successfully");
};

/**
 * Get slot tables
 * @param {ctx} ctx Data
 * @returns {data} Data
 */
module.exports.getSlotTable = async (ctx) => {
	const query = `SELECT * from ${ctx.tableName}`;

	const values = [
		{ key: "multitenancyId", value: ctx.multitenancyId }
	];

	const data = await sqlProcess.executeQuery(query, values, ctx.client);
	return commonUtility.extractDataFromQueryOutput(data);
};

/**
 * Get slot tables
 * @param {data} data Data
 * @returns {result} result
 */
module.exports.getToMailAndCC = async (data) => {
	const query = `SELECT toMail,cc FROM LstEmailTemplates
					WHERE masterCode = 'VFS_Verification_Passed' AND multitenancyId = @multitenancyId`;

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "cultureCode", value: data.cultureCode }
	];

	const result = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractDataFromQueryOutput(result);
};

/**
 * Get slot tables
 * @param {data} data Data
 * @returns {result} result
 */
module.exports.getToMailAndCCVisaExpress = async (data) => {
	const query = `SELECT toMail,cc,bcc FROM LstEmailTemplates
					WHERE masterCode = 'Express_Fee_Applicants' AND multitenancyId = @multitenancyId`;

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "cultureCode", value: data.cultureCode }
	];

	const result = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractDataFromQueryOutput(result);
};

module.exports.updateVisaPassprtDispatchDetails = async (data) => {
	const query = `BEGIN	
		DECLARE @ApplicationNumId INT
		DECLARE @getDate DATETIME = GETDATE()
		SELECT @applicationNumId = applicationNumId FROM TrnApplicationTrackDetails WITH (NOLOCK) WHERE applicationAlphId = @applicationAlphId AND multitenancyId = @multitenancyId
		IF @ApplicationNumId IS NULL
			BEGIN
				SELECT 'Invalid inputs' AS SqlOutput
				RETURN
			END
		ELSE
			
				IF (EXISTS (SELECT applicationNumId FROM TrnVisaStatus WHERE applicationNumId = @ApplicationNumId) )
					BEGIN
						UPDATE TrnVisaStatus	
						SET 
							comments = @comments,	
							Passportdispatchdate = @Passportdispatchdate,
							Passporttracknumber = @Passporttracknumber,
							modifiedDateTime = @getDate
						WHERE applicationNumId = @ApplicationNumId
						SELECT 'Updated Successfully' AS SqlOutput
					END
					ELSE
					BEGIN
						SELECT 'Invalid inputs' AS SqlOutput
					END
		END`;

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "comments", value: data.comments },
		{ key: "Passportdispatchdate", value: data.changeDispatchDateFormate },
		{ key: "Passporttracknumber", value: data.postalTrackingNo },

	];

	const output = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractDataFromQueryOutput(output);
};

module.exports.getFile = async (data) => {
	const query = `SELECT CON.fileContent as 'file',
				TAD.fileName as 'fileName',TAD.mimeType as mimeType,
				SUBSTRING(TAD.extension, 2, ( DATALENGTH(TAD.extension)-1 )) as 'extension'
				from TrnApplicationTrack TAT
				inner join TrnApplicantDocument TAD on TAD.applicationNumId=TAT.applicationNumId
				inner join LstDocument DOC on DOC.id=TAD.documentid
				inner join TrnDocumentContent CON on CON.fileContentId=TAD.fileContentId
				where TAT.applicationalphid=@applicationAlphId
				and DOC.masterCode=@masterCode`;
	const paramObject = [
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "masterCode", value: data.masterCode }
	];
	const output = await sqlProcess.executeQuery(query, paramObject, data.client);
	return commonUtility.extractDataFromQueryOutput(output);
};

module.exports.revertStatusIdIfNotFileUpl = async (data) => {
	const query = "update TrnApplicationTrack set statusid=(select id from LstStatus where masterCode='VerificationComplete') where	applicationAlphId=@applicationAlphId;";

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "applicationAlphId", value: data.applicationAlphId },
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractDataFromQueryOutput(output);
};
module.exports.updateComments = async (data) => {
	const query = `BEGIN	
	DECLARE @ApplicationNumId INT
	DECLARE @TranHistoryId INT
	DECLARE @getDate DATETIME = GETDATE()
	SELECT @applicationNumId = applicationNumId FROM TrnApplicationTrack WITH (NOLOCK) WHERE applicationAlphId = @applicationAlphId AND multitenancyId = @multitenancyId
	SELECT @TranHistoryId = id FROM TrnApplicationHistory WITH (NOLOCK) WHERE applicationNumId = @applicationNumId AND screenName='Reviewer - MOIApproved' order by createdDateTime asc
	IF @ApplicationNumId IS NULL
		BEGIN
			SELECT 'Invalid inputs' AS SqlOutput
			RETURN
		END
	ELSE
		
			IF (EXISTS (SELECT applicationNumId FROM TrnApplicationTrack WHERE applicationNumId = @ApplicationNumId) )
				BEGIN
					UPDATE TrnApplicationHistory	
					SET 
						comments = @comments
					WHERE id = @TranHistoryId
					
					SELECT 'Updated' AS SqlOutput
				END
				ELSE
				BEGIN
					SELECT 'Invalid inputs' AS SqlOutput
				END
	END`;

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "comments", value: data.commentsVisaNumber }
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractDataFromQueryOutput(output);
};
