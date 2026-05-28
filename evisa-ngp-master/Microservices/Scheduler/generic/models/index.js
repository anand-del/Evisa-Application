
const jwt = require("jsonwebtoken");
const util = require("util");
const sqlProcess = require("../../connection");
const { commonUtility, encryption } = require("../../utility");
const configuration = require("../../configuration/configuration")();
let stringBuilder = require('string-builder');
const authentication = {
	sign: util.promisify(jwt.sign)
};
configuration.JWTSecretKey = encryption.decrypt(configuration.JWTSecretKey);

module.exports.getReminderData = async (data, multitenancyId, client) => {
	try {
		let query = new stringBuilder();
		query.append(`BEGIN
	DECLARE @statusId SMALLINT = (SELECT id FROM LstStatus WHERE multitenancyId = @multitenancyId AND masterCode = 'VFSHold')
	;WITH CTE
		AS
		(
		SELECT DISTINCT TAT.applicationNumId, TAT.applicationAlphId, TAT.statusId, TTD.email, USM.travelAgentId, TAT.webRefNo, 
		TAT.isPriority, TTD.reminderCount, 
		TAG.applicantGroupAlphId,
		LAN.masterCode AS 'cultureCode',JSON_VALUE(LAN.displayName, '$.LanguageCode') AS 'languageCode',
		TAT.applicantName, TAA.appraiserId, TAA.appraiseeId, TAG.userId, MCL.description,
		TAH.comments, TAH.createdDateTime
		FROM TrnApplicationTrack TAT WITH (NOLOCK)
		INNER JOIN TrnApplicantGroup TAG WITH (NOLOCK) ON TAG.applicantGroupNumId = TAT.applicantGroupNumId  
											AND TAG.multitenancyId = @multitenancyId 
											AND TAT.statusId = @statusId`)
		query.append((data.type) ? ` AND TAT.isPriority = ${data.type === 'express' ? '1' : '0'}` : ``)
		query.append(` INNER JOIN TrnApplicationAssessment TAA WITH (NOLOCK) ON TAA.applicationNumId = TAT.applicationNumId
		INNER JOIN UserMaster USM ON USM.userid = TAG.userId
		INNER JOIN TrnApplicationTrackDetails TTD WITH (NOLOCK) ON  TTD.applicationNumId = TAT.applicationNumId AND TTD.reminderCount ${data.type === 'express' ? ' < ' : ' = '} @count
		CROSS APPLY (SELECT ROW_NUMBER() OVER (PARTITION BY applicationNumId ORDER BY batchSequence DESC) RowNum, * FROM TrnApplicationCheckList WHERE applicationNumId = TAT.applicationNumId) ACL 
		INNER JOIN LstStatusCheckListMap SCL WITH (NOLOCK) ON SCL.id = ACL.CheckListMapId
		INNER JOIN LstStatusCheckList MCL WITH (NOLOCK) ON MCL.id = SCL.CheckListId
        INNER JOIN MstLanguage LAN WITH (NOLOCK) ON LAN.id = TTD.languageId`)
		query.append((data.visaType) ? ` INNER JOIN LstVisaType LVT WITH (NOLOCK) ON LVT.id = TAT.visaTypeId` : '')
		query.append(` CROSS APPLY (SELECT ROW_NUMBER() OVER (PARTITION BY applicationNumId ORDER BY CreatedDateTime DESC) RowNum, Comments, applicationNumId, createdDateTime
				   FROM TrnApplicationHistory WITH (NOLOCK)
				   WHERE applicationNumId = TAT.applicationNumId AND statusId = @statusId) TAH
        WHERE TAH.RowNum = 1 
        AND ACL.RowNum = 1
        AND TAT.isActive = @isActive ` )
		query.append((data.visaType) ? `AND LVT.masterCode = @visaTypeName` : '')
		query.append(`) SELECT *
		FROM CTE
		WHERE DATEDIFF(${data.IntervalType}, CTE.createdDateTime, GETDATE()) >= @Interval
    END`);

		const values = [
			{ key: "multitenancyId", value: multitenancyId },
			{ key: "count", value: (data.type === "regular") ? data.reminder : data.limit },
			{ key: "Interval", value: data.Interval },
			{ key: "isActive", value: 1 },
			{ key: "visaTypeName", value: data.visaType }
		]
		const response = await sqlProcess.executeQuery(query.toString(), values, client);

		return (commonUtility.extractDataFromQueryOutput(response)) ?
			commonUtility.extractDataFromQueryOutput(response) : [];
	} catch (err) {

	}
}

module.exports.getBookingEmails = async (ApplicantGroupIds, multitenancyId, client) => {
	const param = commonUtility.getParam(ApplicantGroupIds);
	const query = `SELECT UM.email, TAG.applicantGroupAlphId FROM TrnApplicantGroup TAG
					INNER JOIN UserMaster UM ON UM.userId = TAG.userId
                    Where TAG.applicantGroupAlphId IN (${param}) 
                    AND TAG.isActive = @isActive AND TAG.multitenancyId = @multitenancyId`;

	const values = [
		{ key: "isActive", value: 1 },
		{ key: "multitenancyId", value: multitenancyId }
	];

	commonUtility.addParamValues(ApplicantGroupIds, values);
	const response = await sqlProcess.executeQuery(query, values, client);

	return (commonUtility.extractDataFromQueryOutput(response)) ?
		commonUtility.extractDataFromQueryOutput(response) : [];

}

module.exports.generateTokenForEmployee = async (user) => {
	const token = await authentication.sign({ user }, configuration.JWTSecretKey, {
		algorithm: "HS256",
		issuer: "VFS",
		audience: "aud",
		subject: "Auth Service"
	});

	return token;
};

module.exports.submitPostedData = async (applicationNumId, mFAReferenceNumber, isSuccess, mfaErrorMessage, client) => {
	const values = [
		{ key: "applicationNumId", value: applicationNumId },
		{ key: "mFAReferenceNumber", value: mFAReferenceNumber },
		{ key: "isSuccess", value: isSuccess },
		{ key: "mfaErrorMessage", value: mfaErrorMessage }
	];
	const output = await sqlProcess.executeStoredProcedure(
		"SP_SubmitPostedData",
		values,
		client
	);

	return (commonUtility.extractDataFromQueryOutput(output)) ?
		commonUtility.extractDataFromQueryOutput(output) : [];
};

module.exports.bulkUpdateReminderCount = async (applicationAlphIdArray, multitenancyId, client) => {
	const query = `UPDATE TrnApplicationTrackDetails SET reminderCount = reminderCount +1
                WHERE applicationAlphId IN ('${applicationAlphIdArray.join("','")}') AND applicationNumId
                IN (SELECT applicationNumId FROM TrnApplicationTrack WHERE multitenancyId = @multitenancyid AND applicationAlphId IN ('${applicationAlphIdArray.join("','")}'))`;

	const response = await sqlProcess.executeQuery(query, [{ key: 'multitenancyId', value: multitenancyId }], client);

	return (commonUtility.extractDataFromQueryOutput(response)) ?
		commonUtility.extractDataFromQueryOutput(response) : [];
}

module.exports.bulkInsertAuditEmail = async (auditEmails, multitenancyId, client) => {
	let query = `INSERT INTO AuditEmail(applicationAlphId, multitenancyId, emailTemplateId, emailFrom, emailTo, cc, bcc, subject, body, attachmentPath, errorMessage, createdBy, createdDateTime) VALUES`;
	const values = [];
	for (let i = 0; i < auditEmails.length; i++) {
		if (i > 0) {
			query += `,`;
		}
		query += `(@applicationAlphId${i}, @multitenancyId${i}, @emailTemplateId${i}, @emailFrom${i}, @emailTo${i}, @cc${i}, @bcc${i}, @subject${i}, @body${i},
		@attachmentPath${i}, @errorMessage${i}, @createdBy${i}, @createdDateTime${i})`;
		values.push(
			{ key: `applicationAlphId${i}`, value: auditEmails[i].applicationAlphId },
			{ key: `multitenancyId${i}`, value: multitenancyId },
			{ key: `emailTemplateId${i}`, value: auditEmails[i].emailTemplateId },
			{ key: `emailFrom${i}`, value: auditEmails[i].from },
			{ key: `emailTo${i}`, value: auditEmails[i].to },
			{ key: `cc${i}`, value: auditEmails[i].cc },
			{ key: `bcc${i}`, value: auditEmails[i].bcc },
			{ key: `subject${i}`, value: auditEmails[i].subject },
			{ key: `body${i}`, value: auditEmails[i].html },
			{ key: `attachmentPath${i}`, value: auditEmails[i].attachments },
			{ key: `errorMessage${i}`, value: auditEmails[i].errormessage },
			{ key: `createdBy${i}`, value: (auditEmails.createdby) ? auditEmails.createdby : 'System' },
			{ key: `createdDateTime${i}`, value: (auditEmails[i].createddatetime) ? auditEmails[i].createddatetime : commonUtility.getCurrentDate(null) });
	}
	if (values.length > 0) {
		const response = await sqlProcess.executeQuery(query, values, client);
		return commonUtility.extractRowsAffectedFromQueryOutput(response);
	}
}

module.exports.updateStatus = async (statusId, applicationAlphaIdArray, multitenancyId, client) => {
	const query = `UPDATE TrnApplicationTrack SET statusId = @statusId, modifiedBy = @modifiedBy 
            WHERE applicationAlphId IN ('${applicationAlphaIdArray.join("','")}') AND multitenancyId = @multitenancyId`;

	const values = [
		{ key: "statusId", value: statusId },
		{ key: "modifiedBy", value: "System" },
		{ key: "multitenancyId", value: multitenancyId }
	]

	const response = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractRowsAffectedFromQueryOutput(response);
}

module.exports.bulkInsertApplicationHistory = async (applicationHistoryArray, multitenancyId, client) => {
	let query = `INSERT INTO TrnApplicationHistory(applicationNumId, appraiserId, appraiseeId, statusId, screenName, comments, createdBy, createdDateTime) VALUES`;
	const values = [];
	for (let i = 0; i < applicationHistoryArray.length; i++) {
		if (applicationHistoryArray[i].statusId) {
			if (i > 0) {
				query += `,`;
			}
			query += `(@applicationNumId${i},@appraiserId${i},@appraiseeId${i},@statusId${i},@screenName${i},@comments${i},@createdBy${i},GETDATE())`;
			values.push(
				{ key: `applicationNumId${i}`, value: applicationHistoryArray[i].applicationNumId },
				{ key: `appraiserId${i}`, value: (applicationHistoryArray[i].appraiserId) ? applicationHistoryArray[i].appraiserId : null },
				{ key: `appraiseeId${i}`, value: (applicationHistoryArray[i].appraiseeId) ? applicationHistoryArray[i].appraiseeId : null },
				{ key: `statusId${i}`, value: applicationHistoryArray[i].statusId },
				{ key: `screenName${i}`, value: applicationHistoryArray[i].screenName },
				{ key: `comments${i}`, value: (applicationHistoryArray[i].comments) ? applicationHistoryArray[i].comments : null },
				{ key: `createdBy${i}`, value: (applicationHistoryArray.createdby) ? applicationHistoryArray.createdby : 'System' });
		}
	}
	if (values.length > 0) {
		const response = await sqlProcess.executeQuery(query, values, client);
		return commonUtility.extractRowsAffectedFromQueryOutput(response);
	}
}

module.exports.getApprovedNonApprovedApplications = async (data, applicationAlphId, cultureCode, multitenancyId, client) => {
	let query;
	if (client == 'bra') {
		query = `SELECT DISTINCT TAG.ApplicantGroupAlphId, TAT.applicationNumId, TAT.applicantName as FullName, TAT.WebRefNo, TAT.applicationAlphId, TTD.email, TTD.mobileNumber,
    LST.masterCode as statusName,TVS.visaSticker,
    TAP.GivenName, TAP.MiddleName, TAP.SurName,FORMAT(
		CAST(
			json_value(TAT.others, '$.applicantDOB.year') + '-' +
			json_value(TAT.others, '$.applicantDOB.month') + '-' +
			json_value(TAT.others, '$.applicantDOB.day') AS DATE
		),
		'dd-MM-yyyy'
	) AS DateOfBirth, TAP.PassportNumber, TAP.IssueDate, TAP.ExpiryDate,
    PAY.TransactionDate, TAT.InwardNo,
    JSON_VALUE(NAT.displayName, '$.MultiLingual."' + @cultureCode + '"') AS Nationality,
       JSON_VALUE(NAT1.displayName, '$.MultiLingual."' + @cultureCode + '"') AS PIssuedBy,
    TVS.VisaNumber, TAT.StatusId, TVS.visaExpiryDate, TVS.visaValidFrom, TVS.visaIssueDate, TVS.comments AS Remarks,
       TAH.comments, 
    JSON_VALUE(MPV.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'lengthOfStay',
       JSON_VALUE(MP.displayName, '$.MultiLingual."' + @cultureCode + '"') AS numberOfEntries,
    JSON_VALUE(GEN.displayName, '$.MultiLingual."' + @cultureCode + '"')AS Gender,
--   JSON_VALUE(MAA.displayName, '$.MultiLingual."' + @cultureCode + '"') AS ArrivalAirport,
       JSON_VALUE(VT.displayname, '$.MultiLingual."' + @cultureCode + '"') AS VisaType,
       JSON_VALUE(VTC.displayname, '$.MultiLingual."' + @cultureCode + '"') AS VisaCategory,
       JSON_VALUE(MP.displayname, '$.MultiLingual."' + @cultureCode + '"') AS EntryType,
       JSON_VALUE(TAC.others, '$.currentOccupation') AS currentOccupation,
    TTI.ArrivalAirportId ,
       TTI.ArrivalDate, 
       TTI.ArrivalTime, 
       TTI.ArrivalFlightNumber,
    TTI.DepartureDate,
       TTI.DepartureTime, TTI.DepartureFlightNumber, TVS.AuthorizationOfficer,
    TAT.IsPriority, TAT.totalApplicationFees as Amount, 
       DOC.fileContent, 
       UM.email 'primaryEmail',
       TVD.extension    
       FROM TrnApplicantGroup TAG
       INNER JOIN UserMaster UM ON UM.userId = TAG.userId
    INNER JOIN TrnApplicationTrack TAT ON TAG.applicantGroupNumId = TAT.applicantGroupNumId AND TAT.applicationAlphId=@applicationAlphId
    INNER JOIN TrnApplicationTrackDetails TTD ON  TTD.applicationNumId = TAT.applicationNumId
    INNER JOIN TrnApplicantPassport TAP ON TAT.PassportId = TAP.PassportId
       INNER JOIN TrnAccommodation TAC ON TAC.accommodationId = TAT.accommodationId
    LEFT JOIN TrnVisaStatus TVS ON TAT.applicationNumId = TVS.applicationNumId
    INNER JOIN TrnPayment PAY ON PAY.applicantGroupNumId = TAG.applicantGroupNumId
    INNER JOIN TrnTravelInformation TTI ON TTI.TravelInformationId = TAT.TravelInformationId
    INNER JOIN LstStatus LST ON LST.id = TAT.statusId
       INNER JOIN LstVisaType VT ON VT.id = TAT.visatypeId
       INNER JOIN LstVisaCategory VTC ON VTC.id = TAT.visaCategoryId
    INNER JOIN TrnApplicantDetail TAD ON TAD.applicantDetailId = TAT.applicantDetailId
       INNER JOIN TrnApplicationHistory TAH ON TAT.applicationNumId = TAH.applicationNumId AND TAT.statusId = TAH.statusId
--   --LEFT JOIN MstAirport MAA ON MAA.id = TTI.ArrivalAirportId
    LEFT JOIN MstNationality NAT ON NAT.id = TAT.NationalityId
       LEFT JOIN MstNationality NAT1 ON NAT1.id = JSON_VALUE(TAP.others, '$.issuedBy')
    LEFT JOIN MstGender GEN ON GEN.id = TAP.GenderId
       LEFT JOIN MstEntryType MP ON MP.id = TVS.entryTypeId
       INNER JOIN TrnVaf VAF ON VAF.vafId = TAT.vafId
       --INNER JOIN MstEntryType MP ON MP.id = JSON_VALUE(VAF.others,'$.numberOfEntries')
       LEFT JOIN TrnVisaDocument TVD ON TAT.applicationNumId = TVD.applicationNumId 
       LEFT JOIN TrnVisaDocumentContent DOC ON TVD.fileContentId = DOC.fileContentId
       LEFT JOIN mstPurposeOfVisit MPV on  MPV.id =  JSON_VALUE(VAF.others,'$.lengthOfStay')  
    WHERE TAG.multitenancyId = @multitenancyId AND TAT.multitenancyId = @multitenancyId
    AND PAY.isPaid =@isPaid
    AND TAT.isActive = @isActive`;
	} else {

		query = `SELECT DISTINCT TAG.ApplicantGroupAlphId, TAT.applicationNumId, TAT.applicantName as FullName, TAT.WebRefNo, TAT.applicationAlphId, TTD.email, TTD.mobileNumber,
					LST.masterCode as statusName,
					TAP.GivenName, TAP.MiddleName, TAP.SurName, TAP.DateOfBirth, TAP.PassportNumber, TAP.IssueDate, TAP.ExpiryDate,
									JSON_VALUE(mstvisa.displayName, '$.MultiLingual."' + @cultureCode + '"') as ExpiryDate1,
					PAY.TransactionDate, TAT.InwardNo, TAP.placeOfIssue, 
					JSON_VALUE(NAT.displayName, '$.MultiLingual."' + @cultureCode + '"') AS Nationality,
									JSON_VALUE(NAT1.displayName, '$.MultiLingual."' + @cultureCode + '"') AS PIssuedBy,
					TVS.VisaNumber, TAT.StatusId, TVS.visaExpiryDate, TVS.visaValidFrom, TVS.visaIssueDate, TVS.comments AS Remarks,
									TAH.comments,  JSON_VALUE(MET.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'numberOfEntries',
									JSON_VALUE(MPV.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'lengthOfStay',
					JSON_VALUE(GEN.displayName, '$.MultiLingual."' + @cultureCode + '"')AS Gender,
					JSON_VALUE(MAA.displayName, '$.MultiLingual."' + @cultureCode + '"') AS ArrivalAirport,
									JSON_VALUE(VT.displayname, '$.MultiLingual."' + @cultureCode + '"') AS VisaType,
									JSON_VALUE(VTC.displayname, '$.MultiLingual."' + @cultureCode + '"') AS VisaCategory,
									JSON_VALUE(MP.displayname, '$.MultiLingual."' + @cultureCode + '"') AS EntryType,
									JSON_VALUE(TAC.others, '$.currentOccupation') AS currentOccupation,
					TTI.ArrivalAirportId ,TTI.ArrivalDate, TTI.ArrivalTime, TTI.ArrivalFlightNumber,
					TTI.DepartureDate, TTI.DepartureTime, TTI.DepartureFlightNumber, TVS.AuthorizationOfficer,
					TAT.IsPriority, TAT.totalApplicationFees as Amount, DOC.fileContent, UM.email 'primaryEmail', TVD.extension,  
									CASE WHEN JSON_VALUE(TAC.others, '$.isPostalAndResidentialAddressSame') = 2 THEN (JSON_VALUE(TAC.others, '$.residentialAddressLineOne') + ' ' + JSON_VALUE(TAC.others, '$.residentialAddressLineTwo')) 
					ELSE (JSON_VALUE(TAC.others, '$.postalAddressLineOne') + ' ' + JSON_VALUE(TAC.others, '$.postalAddressLineTwo')) END AS PostalAddress,
									JSON_VALUE(TAD.others, '$.dateOfBirth') AS dateOfBirth1, TTI.lengthOfStay as lengthOfStay1,TAG.noOfApplicants as numberOfEntries1
									FROM TrnApplicantGroup TAG
									INNER JOIN UserMaster UM ON UM.userId = TAG.userId
					INNER JOIN TrnApplicationTrack TAT ON TAG.applicantGroupNumId = TAT.applicantGroupNumId AND TAT.applicationAlphId=@applicationAlphId
					INNER JOIN TrnApplicationTrackDetails TTD ON  TTD.applicationNumId = TAT.applicationNumId
					INNER JOIN TrnApplicantPassport TAP ON TAT.PassportId = TAP.PassportId
									INNER JOIN TrnAccommodation TAC ON TAC.accommodationId = TAT.accommodationId
					LEFT JOIN TrnVisaStatus TVS ON TAT.applicationNumId = TVS.applicationNumId
					INNER JOIN TrnPayment PAY ON PAY.applicantGroupNumId = TAG.applicantGroupNumId
					INNER JOIN TrnTravelInformation TTI ON TTI.TravelInformationId = TAT.TravelInformationId
					INNER JOIN LstStatus LST ON LST.id = TAT.statusId
									INNER JOIN LstVisaType VT ON VT.id = TAT.visatypeId
									INNER JOIN LstVisaCategory VTC ON VTC.id = TAT.visaCategoryId
					INNER JOIN TrnApplicantDetail TAD ON TAD.applicantDetailId = TAT.applicantDetailId
									INNER JOIN TrnApplicationHistory TAH ON TAT.applicationNumId = TAH.applicationNumId AND TAT.statusId = TAH.statusId
					LEFT JOIN MstAirport MAA ON MAA.id = TTI.ArrivalAirportId
					LEFT JOIN MstNationality NAT ON NAT.id = TAT.NationalityId
									LEFT JOIN MstNationality NAT1 ON NAT1.id = JSON_VALUE(TAP.others, '$.issuedBy')
					LEFT JOIN MstGender GEN ON GEN.id = TAP.GenderId
									LEFT JOIN MstEntryType MP ON MP.id = TVS.entryTypeId
									LEFT JOIN TrnVaf VAF ON VAF.VAFID=TAT.VAFID
									LEFT JOIN MstEntryType MET ON MET.id = JSON_VALUE(VAF.others,'$.numberOfEntries')
									LEFT JOIN mstPurposeOfVisit MPV on  MPV.id =  JSON_VALUE(VAF.others,'$.lengthOfStay') 
									LEFT JOIN TrnVisaDocument TVD ON TAT.applicationNumId = TVD.applicationNumId 
									LEFT JOIN TrnVisaDocumentContent DOC ON TVD.fileContentId = DOC.fileContentId
									LEFT JOIN mstvisaexpiry mstvisa on mstvisa.Id=TVS.visaExpiryId
					WHERE ${data ? `TAT.IsPriority = ${data.type === 'express' ? '1' : '0'} AND ` : ""}
					TAG.multitenancyId = @multitenancyId AND TAT.multitenancyId = @multitenancyId
					AND PAY.isPaid = @isPaid
					AND TAT.isActive = @isActive`;

	}

	let values = [
		{ key: "multitenancyId", value: multitenancyId },
		{ key: "isActive", value: 1 },
		{ key: "isPaid", value: 1 },
		{ key: "cultureCode", value: cultureCode },
		{ key: "applicationAlphId", value: applicationAlphId },
	];

	const response = await sqlProcess.executeQuery(query, values, client);

	return (commonUtility.extractDataFromQueryOutput(response)) ?
		commonUtility.extractDataFromQueryOutput(response) : [];
}

module.exports.getApprovedThaiExtApplications = async (cultureCode, client) => {
	const values = [
		{ key: "cultureCode", value: cultureCode }
	]
	const output = await sqlProcess.executeStoredProcedure(
		"SP_GetReviewedApplications",
		values,
		client
	);
	return commonUtility.extractDataFromQueryOutput(output);
}

module.exports.uploadEVOA = async (data) => {
	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "fileContent", value: data.fileContent },
		{ key: "empId", value: "System" },
		{ key: "fileName", value: data.filename },
		{ key: "extension", value: data.extension },
		{ key: "mimeType", value: data.mimetype }
	];

	const output = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_VisaDocumentAdd",
		values,
		data.client
	);

	return commonUtility.extractSqlOutputFromSPOutput(output);
};

module.exports.getApplicantCultureCode = async (statusIdArray, multitenancyId, client) => {

	const param = commonUtility.getParam(statusIdArray);

	const query = `SELECT DISTINCT TOP 30 TAG.ApplicantGroupAlphId,TAT.applicationNumId, TAT.applicationAlphId, LANG.masterCode,LST.masterCode as statusName  
					FROM TrnApplicantGroup TAG
					INNER JOIN UserMaster UM ON UM.userId = TAG.userId
                    INNER JOIN TrnApplicationTrack TAT ON TAG.applicantGroupNumId = TAT.applicantGroupNumId
                    INNER JOIN TrnApplicationTrackDetails TTD ON  TTD.applicationNumId = TAT.applicationNumId
                    INNER JOIN MstLanguage LANG ON LANG.id=TTD.languageId
                    INNER JOIN LstStatus LST ON LST.id = TAT.statusId
                    WHERE  TAT.StatusId IN (${param})
                    AND TAG.multitenancyId = @multitenancyId AND TAT.multitenancyId = @multitenancyId
                    AND TAT.isActive = @isActive`;
	const values =
		[
			{ key: "isActive", value: 1 },
			{ key: "multitenancyId", value: multitenancyId }
		];
	commonUtility.addParamValues(statusIdArray, values);
	const response = await sqlProcess.executeQuery(query, values, client);

	return (commonUtility.extractDataFromQueryOutput(response)) ?
		commonUtility.extractDataFromQueryOutput(response) : [];
};

module.exports.getPendingPGApps = async (multitenancyId, client) => {
	const query = `
	select TAT.webRefNo, TAT.paymentReceiptRefNumber, TAT.ApplicationAlphId, TAG.applicantGroupAlphId from TrnApplicationTrack TAT
	inner join TrnPayment TP on TAT.applicantGroupNumId = TP.applicantGroupNumId 
	inner join TrnApplicantGroup TAG on TAG.applicantGroupNumId = TAT.applicantGroupNumId
	where TAT.paymentReceiptRefNumber is not null and TP.bankResult = 'PENDING' and TP.isPaid = 0
	AND TAT.multitenancyId = @multitenancyId
                    AND TAT.isActive = @isActive
					AND TP.CreatedDateTime > convert(varchar, getdate(), 1)`;
	const values =
		[
			{ key: "isActive", value: 1 },
			{ key: "multitenancyId", value: multitenancyId }
		];
	const response = await sqlProcess.executeQuery(query, values, client);

	return (commonUtility.extractDataFromQueryOutput(response)) ?
		commonUtility.extractDataFromQueryOutput(response) : [];
};

module.exports.getVisaFeeReportList = async (data) => {

	let fromdate = commonUtility.subtractDate(commonUtility.getCurrentDate('YYYY-MM-DD 09:00:00.000'), 1, 'd');
	let todate = commonUtility.getCurrentDate('YYYY-MM-DD 08:59:59.000');
	console.log("From Date ->", fromdate); //eslint-disable-line
	console.log("To Date ->", todate); //eslint-disable-line
	console.log("date in UTC", commonUtility.convertDateInUTC(fromdate)); //eslint-disable-line

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "nationalityId", value: commonUtility.checkIfDataExists(data.nationalityId) ? data.nationalityId : null },
		{ key: "POS", value: commonUtility.checkIfDataExists(data.POS) ? data.POS : null },
		{ key: "visaTypeId", value: commonUtility.checkIfDataExists(data.visaTypeId) ? data.visaTypeId : null },
		{ key: "webRefNo", value: commonUtility.checkIfDataExists(data.webRefNo) ? data.webRefNo : null },
		{ key: "cultureCode", value: commonUtility.checkIfDataExists(data.cultureCode) ? data.cultureCode : null },
		{ key: "visaStatusId", value: commonUtility.checkIfDataExists(data.statusId) ? data.statusId : null },
		{ key: "index", value: commonUtility.checkIfDataExists(data.index) ? data.index : null },
		{ key: "rowCount", value: commonUtility.checkIfDataExists(data.pageCount) ? data.pageCount : null },
		{
			key: "visaCategoryId",
			value: commonUtility.checkIfDataExists(data.visaCategoryId) ? data.visaCategoryId : null
		},
		{
			key: "fromDate",
			value: commonUtility.convertDateInUTC(fromdate)
		},
		{
			key: "toDate",
			value: commonUtility.convertDateInUTC(todate)
		},
		{ key: "empId", value: data.employeeId },
		{ key: "downloadButtonFlag", value: data.downloadButtonFlag },
		{ key: "appraisalOfficer", value: data.appraisalId ? data.appraisalId : null }
	]

	const output = await sqlProcess.executeStoredProcedure(
		"MAP_BackOffice_VisaFeeReport",
		values,
		data.client
	);
	return commonUtility.extractDataFromQueryOutput(output);
}

module.exports.getImmigrationReportList = async (data) => {

	let fromdate = commonUtility.subtractDate(commonUtility.getCurrentDate('YYYY-MM-DD 09:00:00.000'), 1, 'd');
	let todate = commonUtility.getCurrentDate('YYYY-MM-DD 08:59:59.000');

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "nationalityId", value: commonUtility.checkIfDataExists(data.nationalityId) ? data.nationalityId : null },
		{ key: "POS", value: commonUtility.checkIfDataExists(data.POS) ? data.POS : null },
		{ key: "visaTypeId", value: commonUtility.checkIfDataExists(data.visaTypeId) ? data.visaTypeId : null },
		{ key: "webRefNo", value: commonUtility.checkIfDataExists(data.webRefNo) ? data.webRefNo : null },
		{ key: "cultureCode", value: commonUtility.checkIfDataExists(data.cultureCode) ? data.cultureCode : null },
		{ key: "visaStatusId", value: commonUtility.checkIfDataExists(data.statusId) ? data.statusId : null },
		{ key: "index", value: commonUtility.checkIfDataExists(data.index) ? data.index : null },
		{ key: "rowCount", value: commonUtility.checkIfDataExists(data.pageCount) ? data.pageCount : null },
		{
			key: "visaCategoryId",
			value: commonUtility.checkIfDataExists(data.visaCategoryId) ? data.visaCategoryId : null
		},
		{
			key: "fromDate",
			value: commonUtility.convertDateInUTC(fromdate)
		},
		{
			key: "toDate",
			value: commonUtility.convertDateInUTC(todate)
		},
		{ key: "empId", value: data.employeeId },
		{ key: "downloadButtonFlag", value: data.downloadButtonFlag },
		{ key: "appraisalOfficer", value: data.appraisalId ? data.appraisalId : null },
		{ key: "immigrationOfficeId", value: data.immigrationOfficeId ? data.immigrationOfficeId : null }
	]
	const output = await sqlProcess.executeStoredProcedure(
		"MAP_Scheduler_ImmiReceiptReport",
		values,
		data.client
	);
	return commonUtility.extractDataFromQueryOutput(output);
}


module.exports.getImmigrationOfficeList = async (client) => {
	const query = `select id, masterCode, description, displayName from LstImmigrationOffice as lstIMGO where lstIMGO.isActive = @isActive`;
	const values =
		[
			{ key: "isActive", value: 1 },
		];
	const response = await sqlProcess.executeQuery(query, values, client);

	return (commonUtility.extractDataFromQueryOutput(response)) ?
		commonUtility.extractDataFromQueryOutput(response) : [];
};

module.exports.getApplicantDetails = async (client) => {
	const values = [];
	const output = await sqlProcess.executeStoredProcedure(
		"SP_GetRecommendedApplications",
		values,
		client
	);

	return (commonUtility.extractDataFromQueryOutput(output)) ?
		commonUtility.extractDataFromQueryOutput(output) : [];
};

module.exports.getAppointmentReport = async (data, multitenancyId) => {

	const values = [
		{ key: "multitenancyId", value: multitenancyId },
		{ key: "nationalityId", value: commonUtility.checkIfDataExists(data.nationalityId) ? data.nationalityId : null },
		{ key: "visaCategoryId", value: commonUtility.checkIfDataExists(data.visaCategoryId) ? data.visaCategoryId : null },
		{ key: "visaTypeId", value: commonUtility.checkIfDataExists(data.visaTypeId) ? data.visaTypeId : null },
		{ key: "fromDate", value: commonUtility.checkIfDataExists(data.fromDate) ? data.fromDate : null },
		{ key: "toDate", value: commonUtility.checkIfDataExists(data.toDate) ? data.toDate : null },
		{ key: "webRefNo", value: commonUtility.checkIfDataExists(data.webRefNo) ? data.webRefNo : null },
		{ key: "cultureCode", value: "en-US" },  //commonUtility.checkIfDataExists(data.cultureCode) ? data.cultureCode : null },
		{ key: "downloadButtonFlag", value: commonUtility.checkIfDataExists(data.downloadButtonFlag) ? data.downloadButtonFlag : null },
		{ key: "visaStatusId", value: commonUtility.checkIfDataExists(data.visaStatusId) ? data.visaStatusId : null },
		{ key: "appraisalOfficer", value: commonUtility.checkIfDataExists(data.appraisalOfficer) ? data.appraisalOfficer : null },
		{ key: "empId", value: commonUtility.checkIfDataExists(data.empId) ? data.empId : null },
		{ key: "index", value: commonUtility.checkIfDataExists(data.index) ? data.index : null },
		{ key: "rowCount", value: commonUtility.checkIfDataExists(data.rowCount) ? data.rowCount : null }
	];

	const report = await sqlProcess.executeStoredProcedure(
		"MAP_BackOffice_AppointmentReport",
		values,
		data.client
	);

	return commonUtility.extractDataFromSPOutput(report);
};