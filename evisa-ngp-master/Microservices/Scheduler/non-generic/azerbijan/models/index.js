const sqlProcess = require("../../../connection");
const { commonUtility } = require("../../../utility");

module.exports = {
    getApplicantValues: async function(multitenancyId, client){
        const query = `SELECT DISTINCT                            
                            JSON_VALUE(TAT.others, '$.validationResponse.sessionID') AS sessionID,
                            TAT.others AS trackothers,
                            TAT.applicationAlphId,
                            TAT.applicationNumId,
                            TAT.createdBy,
                            LANG.masterCode
                            FROM TrnApplicantDetail TAD
                            INNER JOIN TrnApplicationTrack TAT ON TAD.applicantDetailId = TAT.applicantDetailId                            
                            INNER JOIN TrnApplicantGroup  AS TAG ON TAT.applicantGroupNumId=TAG.applicantGroupNumId
                            INNER JOIN TrnApplicationTrackDetails TTD ON  TTD.applicationNumId = TAT.applicationNumId
                            INNER JOIN MstLanguage LANG ON LANG.id=TTD.languageId
                            LEFT JOIN TrnPayment PAY ON PAY.applicantGroupNumId = TAG.applicantGroupNumId
                            WHERE PAY.isPaid=@isPaid AND TAT.multitenancyId = @multitenancyId AND JSON_VALUE(TAT.others, '$.notifyPayment.statusid') IN (0, 2) AND TAT.statusId = 11`; // status id 11 is payment success
       
        const values = [
                    { key: "multitenancyId", value: multitenancyId },
                    { key: "isPaid", value: 1 }
        ];
        
        const response = await sqlProcess.executeQuery(query, values, client);
        
        return commonUtility.extractDataFromQueryOutput(response);
    },
    notifyPaymentApps: async function(multitenancyId, client){
        const query = `SELECT DISTINCT                            
                            JSON_VALUE(TAT.others, '$.validationResponse.sessionID') AS sessionID,
                            TAT.others AS trackothers,
                            TAT.applicationAlphId,
                            TAT.createdBy
                            FROM TrnApplicantDetail TAD
                            INNER JOIN TrnApplicationTrack TAT ON TAD.applicantDetailId = TAT.applicantDetailId                            
                            INNER JOIN TrnApplicantGroup  AS TAG ON TAT.applicantGroupNumId=TAG.applicantGroupNumId
                            INNER JOIN TrnApplicationTrackDetails TTD ON  TTD.applicationNumId = TAT.applicationNumId                            
                            LEFT JOIN TrnPayment PAY ON PAY.applicantGroupNumId = TAG.applicantGroupNumId
                            WHERE PAY.isPaid=@isPaid AND TAT.multitenancyId = @multitenancyId AND JSON_VALUE(TAT.others, '$.sendApplication.statusid') = 0 AND ( JSON_VALUE(TAT.others, '$.notifyPayment.statusid') IS NULL OR JSON_VALUE(TAT.others, '$.notifyPayment.statusid') NOT IN (0, 2) ) AND TAT.statusId = 11`; // status id 11 is payment success
       
        const values = [
                    { key: "multitenancyId", value: multitenancyId },
                    { key: "isPaid", value: 1 }
        ];
        
        const response = await sqlProcess.executeQuery(query, values, client);
        
        return commonUtility.extractDataFromQueryOutput(response);
    },
    saveResponse: async function(queryData, client) {
		let query = "UPDATE TrnApplicationTrack SET others = @others WHERE applicationAlphId = @applicationAlphId AND createdBy = @userId AND multitenancyId = @multitenancyId;";
        
        if(queryData.applicationNumId){
            query += " INSERT INTO TrnVisaStatus (applicationNumId, createdBy, createdDateTime, modifiedBy, modifiedDateTime, visaNumber, stayDuration, visaIssueDate, comments) VALUES(@applicationNumId, @system, GETDATE(), @system, GETDATE(), @visaNumber, @stayDayCount, GETDATE(), @comments); ";
        }        
		
        const values = [
			{ key: "applicationAlphId", value: queryData.applicationAlphId },
			{ key: "userId", value: queryData.userId },
			{ key: "others", value: queryData.others },
			{ key: "multitenancyId", value: queryData.multitenancyId },
            {key: 'applicationNumId', value: queryData.applicationNumId},
            {key: 'visaNumber', value: queryData.visaNumber},
            {key: 'stayDayCount', value: queryData.stayDayCount},            
            {key: 'system', value: 'System'},
            {key: 'comments', value: queryData.comment}
		];
		const data = await sqlProcess.executeQuery(query, values, client);
		return commonUtility.extractRowsAffectedFromQueryOutput(data);
	},
    getApprovedNonApprovedApplications: async function(data,applicationAlphId, cultureCode, multitenancyId, client) {
        const query = `SELECT DISTINCT TAG.ApplicantGroupAlphId, TAT.applicationNumId, TAT.applicantName as FullName, TAT.WebRefNo, TAT.applicationAlphId, TTD.email, TTD.mobileNumber,
                    LST.masterCode as statusName,
                    TAP.GivenName, TAP.MiddleName, TAP.SurName, TAP.DateOfBirth, TAP.PassportNumber, TAP.IssueDate, TAP.ExpiryDate,
                    PAY.TransactionDate, TAT.InwardNo,
                    JSON_VALUE(NAT.displayName, '$.MultiLingual."' + @cultureCode + '"') AS Nationality,
                    JSON_VALUE(TAT.others, '$.validationResponse.possibleEntryDate') AS PossibleEntryDate,
                    JSON_VALUE(TAT.others, '$.validationResponse.possibleExitDate') AS PossibleExitDate,
                    JSON_VALUE(TAT.others, '$.validationResponse.stayDayCount') AS stayDayCount,
                    JSON_VALUE(VT.displayname, '$.MultiLingual."' + @cultureCode + '"') AS VisaType,
                    JSON_VALUE(MP.displayName, '$.MultiLingual."' + @cultureCode + '"') AS PurposeOfVisit,
                    JSON_VALUE(TAD.others, '$.residenceAddress') AS ResidenceAddress,
                    JSON_VALUE(TAD.others, '$.placeOfBirth') AS BirthPlace,
                    JSON_VALUE(MPT.displayName, '$.MultiLingual."' + @cultureCode + '"') AS PassportType,
                    TVS.VisaNumber, TAT.StatusId,
                    JSON_VALUE(GEN.displayName, '$.MultiLingual."' + @cultureCode + '"')AS Gender,
                    JSON_VALUE(MAA.displayName, '$.MultiLingual."' + @cultureCode + '"') AS ArrivalAirport,
                    TTI.ArrivalAirportId ,TTI.ArrivalDate, TTI.ArrivalTime, TTI.ArrivalFlightNumber,
                    TTI.DepartureDate, TTI.DepartureTime, TTI.DepartureFlightNumber, TVS.AuthorizationOfficer,
                    TAT.IsPriority, TAT.totalApplicationFees as Amount, DOC.fileContent, UM.email 'primaryEmail', TVD.extension    
					FROM TrnApplicantGroup TAG
					INNER JOIN UserMaster UM ON UM.userId = TAG.userId
                    INNER JOIN TrnApplicationTrack TAT ON TAG.applicantGroupNumId = TAT.applicantGroupNumId AND TAT.applicationAlphId=@applicationAlphId
                    INNER JOIN TrnApplicationTrackDetails TTD ON  TTD.applicationNumId = TAT.applicationNumId
                    INNER JOIN TrnApplicantPassport TAP ON TAT.PassportId = TAP.PassportId
                    INNER JOIN MstPassportType MPT ON MPT.id = TAP.passportTypeId
                    LEFT JOIN TrnVisaStatus TVS ON TAT.applicationNumId = TVS.applicationNumId
                    INNER JOIN TrnPayment PAY ON PAY.applicantGroupNumId = TAG.applicantGroupNumId
                    INNER JOIN TrnTravelInformation TTI ON TTI.TravelInformationId = TAT.TravelInformationId
                    INNER JOIN LstStatus LST ON LST.id = TAT.statusId
                    INNER JOIN TrnApplicantDetail TAD ON TAD.applicantDetailId = TAT.applicantDetailId
                    INNER JOIN LstVisaType VT ON VT.id = TAT.visatypeId
                    INNER JOIN MstPurposeOfVisit AS MP ON MP.id=JSON_VALUE(TAD.others, '$.purposeOfVisitId')
                    LEFT JOIN MstAirport MAA ON MAA.id = TTI.ArrivalAirportId
                    LEFT JOIN MstNationality NAT ON NAT.id = TAT.NationalityId
                    LEFT JOIN MstGender GEN ON GEN.id = TAP.GenderId
					LEFT JOIN TrnVisaDocument TVD ON TAT.applicationNumId = TVD.applicationNumId 
					LEFT JOIN TrnVisaDocumentContent DOC ON TVD.fileContentId = DOC.fileContentId
                    WHERE ${data?`TAT.IsPriority = ${data.type ==='express'?'1':'0'} AND `:""}
                     TAG.multitenancyId = @multitenancyId AND TAT.multitenancyId = @multitenancyId
                    AND PAY.isPaid = @isPaid
                    AND TAT.isActive = @isActive`;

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
    },
    uploadEVOA: async (data) => {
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
    },
    bulkInsertApplicationHistory: async(applicationHistoryArray, multitenancyId, client) => {
        let query = `INSERT INTO TrnApplicationHistory(applicationNumId, appraiserId, appraiseeId, statusId, screenName, comments, createdBy, createdDateTime) VALUES`;
        const values = [];
        for (let i = 0; i < applicationHistoryArray.length; i++) {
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
                { key: `createdBy${i}`, value: (applicationHistoryArray.createdby) ? applicationHistoryArray.createdby : 'System'});
        }
    
        const response = await sqlProcess.executeQuery(query, values, client);
        return commonUtility.extractRowsAffectedFromQueryOutput(response);
    },
    bulkInsertAuditEmail: async(auditEmails, multitenancyId, client) => {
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
                { key: `attachmentPath${i}`, value: auditEmails[i].attachments},
                { key: `errorMessage${i}`, value: auditEmails[i].errormessage},
                { key: `createdBy${i}`, value: (auditEmails.createdby) ? auditEmails.createdby : 'System'},
                { key: `createdDateTime${i}`, value: (auditEmails[i].createddatetime) ? auditEmails[i].createddatetime : commonUtility.getCurrentDate(null) });
        }
    
        const response = await sqlProcess.executeQuery(query, values, client);
        return commonUtility.extractRowsAffectedFromQueryOutput(response);
    },
    updateStatus: async(statusId, applicationAlphaIdArray, multitenancyId, client) => {
        const query = `UPDATE TrnApplicationTrack SET statusId = @statusId, modifiedBy = @modifiedBy 
                WHERE applicationAlphId IN ('${applicationAlphaIdArray.join("','")}') AND multitenancyId = @multitenancyId`;
    
        const values = [
            { key: "statusId", value: statusId },
            { key: "modifiedBy", value: "System"},
            { key: "multitenancyId", value: multitenancyId }
        ]
    
        const response = await sqlProcess.executeQuery(query, values, client);
    
        return commonUtility.extractRowsAffectedFromQueryOutput(response);
    },
    getTabledata: async function(tableName, multitenancyId, client){
        const query = `SELECT *
                            FROM ${tableName}
                            WHERE multitenancyId = @multitenancyId
                            AND isActive = @isActive`;
       
        const values = [
                    { key: "multitenancyId", value: multitenancyId },
                    { key: "isActive", value: 1 }
        ];
        
        const response = await sqlProcess.executeQuery(query, values, client);
        
        return commonUtility.extractDataFromQueryOutput(response);
    },
    excuteCustomQuery: async function(query, multitenancyId, client){
        const values = [
            { key: "multitenancyId", value: multitenancyId }
        ];

        const response = await sqlProcess.executeQuery(query, values, client);

        return commonUtility.extractRowsAffectedFromQueryOutput(response);
    }
}
