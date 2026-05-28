const sqlProcess = require("../../../connection");
const { commonUtility } = require("../../../utility");

module.exports.updateStatus = async(statusId, applicationAlphaIdArray, multitenancyId, client) => {
    const query = `UPDATE TrnApplicationTrack SET statusId = @statusId, modifiedBy = @modifiedBy 
            WHERE applicationAlphId IN ('${applicationAlphaIdArray.join("','")}') AND multitenancyId = @multitenancyId`;
    
    const values = [
        { key: "statusId", value: statusId },
        { key: "modifiedBy", value: "System"},
        { key: "multitenancyId", value: multitenancyId }
    ]

    const response = await sqlProcess.executeQuery(query, values, client);
    
    return commonUtility.extractRowsAffectedFromQueryOutput(response);
}

module.exports.getApplications = async (recommended, missingDocument, multitenancyId, client) => {
    const query = `SELECT DISTINCT top 50 TAT.webRefNo, TAT.applicationNumId, TAT.applicationAlphId, TAT.IsPriority, TAT.InwardNo,
                TAP.GivenName, TAP.MiddleName, TAP.SurName, MSS.MFAKey as Salutation,
                TAP.DateOfBirth, GEN.MFAKey NonMinorGender, NAT.MFAKey AS NationalityMFAKeys, TAP.PassportNumber, TAP.IssueDate, TAP.ExpiryDate, TAP.PlaceOfIssue,
                TTI.ArrivalDate, TTI.ArrivalTime, TTI.ArrivalFlightNumber, MOC.MFAKey AS OccupationMFAKey, TAP.PermanentAddress,
                TAC.AccommodationOrOwnerName, TAC.StreetAddress, CIT.MFAKey AS CityMFAKey, DIS.MFAKey AS DistrictMFAKey,SDI.MFAKey AS SubDistrictMFAKey,
                TAC.PinCode, TAC.ReferenceDetails,  PAY.TransactionDate,
                AAP.MFAKey AS ArrivalAirportMFAKey, VAF.isMinorTravellingOnSamePassport, VAF.MinorGivenName, VAF.MinorFamilyName,
                VAF.MinorDateOfBirth, MGN.MFAKey MinorGender, VAF.MinorPlaceOfBirth, TTI.LengthOfStay, TAD.Mobile, TAD.Email,
                TTI.DepartureFlightNumber, MFT.MFAKey FlightType, VAF.FirstTimeTraveller,
                CASE WHEN TAG.noOfApplicants = 1 THEN 'Individual' ELSE 'Group/Family' END AS Category,
                POS.MFAKey PlaceOfStay, POV.MFAKey PurposeOfVisit,
                MYI.MFAKey YearlyIncome, VAF.NextCity,
                JSON_VALUE(RES.displayName, '$.MultiLingual."en-US"') AS 'ResidencyName',
                JSON_VALUE(BOC.displayName, '$.MultiLingual."en-US"') AS 'BoardedCountryName',
                TTI.DepartureDate, TTI.DepartureTime
                FROM TrnApplicantGroup TAG
                INNER JOIN TrnApplicationTrack TAT ON TAG.applicantGroupNumId = TAT.applicantGroupNumId AND TAG.multitenancyId = @multitenancyId AND TAT.multitenancyId = @multitenancyId
                INNER JOIN TrnApplicantPassport TAP ON TAT.PassportId = TAP.PassportId
                INNER JOIN TrnTravelInformation TTI ON TTI.TravelInformationId = TAT.TravelInformationId
                INNER JOIN TrnAccommodation TAC ON TAC.AccommodationId = TAT.AccommodationId
                INNER JOIN TrnVAF VAF ON VAF.vafId = TAT.vafId
                INNER JOIN TrnApplicantDetail TAD ON TAD.applicantDetailId = TAT.applicantDetailId
                INNER JOIN LstRoute RTE ON RTE.id = TAT.routeId
                INNER JOIN MstNationality NAT ON NAT.id = RTE.NationalityId
                INNER JOIN TrnPayment PAY ON PAY.applicantGroupNumId = TAG.applicantGroupNumId
                INNER JOIN LstStatus MST ON MST.id = TAT.statusId
                LEFT JOIN MstOccupation MOC ON MOC.id = TAD.OccupationId
                LEFT JOIN LstCity CIT ON CIT.id = TAC.CityId
                LEFT JOIN LstDistrict DIS ON DIS.id = TAC.DistrictId
                LEFT JOIN LstSubDistrict SDI ON SDI.id = TAC.SubDistrictId
                LEFT JOIN MstAirport AAP ON AAP.id = TTI.ArrivalAirportId
                LEFT JOIN MstSalutation MSS ON MSS.id = TAP.SalutationId
                LEFT JOIN MstGender GEN ON GEN.id = TAP.GenderId
                LEFT JOIN MstGender MGN ON MGN.id = VAF.minorGenderId
                LEFT JOIN MstFlightType MFT ON MFT.id = TTI.arrivalTypeOfFlight
                LEFT JOIN MstPlaceOfStay POS ON POS.id = TAC.PlaceOfStayId
                LEFT JOIN MstPurposeOfVisit POV ON POV.id = VAF.purposeOfVisitId
                LEFT JOIN MstYearlyIncome MYI ON MYI.id = VAF.yearlyIncomeId
                LEFT JOIN MstNationality RES ON RES.id = TAT.ResidencyId
                LEFT JOIN MstNationality BOC ON BOC.id = TTI.boardedCountry
                WHERE MST.masterCode IN (@INPUT1, @INPUT2) AND TAT.multitenancyId = @multitenancyId
	            AND PAY.isPaid = @isPaid
	            AND TAT.isActive = @isActive
                ORDER BY PAY.TransactionDate`;

    const values = [{ key: "INPUT1", value: recommended },
                { key: "INPUT2", value: missingDocument }, 
                { key: "multitenancyId", value: multitenancyId },
                { key: "isActive", value: 1 },
                { key: "isPaid", value: 1 }
    ];
    
    const response = await sqlProcess.executeQuery(query, values, client);
    
    return (commonUtility.extractDataFromQueryOutput(response)) ? 
                commonUtility.extractDataFromQueryOutput(response) : [];
}

module.exports.insertVisaStatus = async (applicationNumId) => {
    let query =`INSERT INTO TrnVisaStatus (applicationNumId, createdBy, createdDateTime, modifiedBy, modifiedDateTime) VALUES(
        @applicationNumId, @createdBy, @createdDateTime, @modifiedBy, @modifiedDateTime)`;

    let values =[
        {key: 'applicationNumId', value: applicationNumId},
        {key: 'createdBy', value: "System"},
        {key: 'createdDateTime', value: commonUtility.getCurrentDate()},
        {key: 'modifiedBy', value: "System"},
        {key: 'modifiedDateTime', value: commonUtility.getCurrentDate()}];

    const response = await sqlProcess.executeQuery(query, values, client);
    return commonUtility.extractRowsAffectedFromQueryOutput(response);
}

module.exports.insertApplicationHistory = async (applicationNumId, statusId, screenName, comments) => {
    let query = `INSERT INTO TrnApplicationHistory(applicationNumId, appraiserId, appraiseeId, statusId, screenName, comments, createdBy, createdDateTime) VALUES (
                )`;

    let values =[
            {key: 'applicationNumId', value: applicationNumId},
            {key: 'appraiserId', value: null},
            {key: 'appraiseeId', value: null},
            {key: 'statusId', value: statusId},            
            {key: 'screenName', value: screenName},
            {key: 'comments', value: comments},
            {key: 'comments', value: comments},
            {key: 'createdBy', value: "System"},
            {key: 'createdDateTime', value: commonUtility.getCurrentDate()},
        ];
            
        const response = await sqlProcess.executeQuery(query, values, client);
        return commonUtility.extractRowsAffectedFromQueryOutput(response);
}

module.exports.getCDGResponseObj = (cdgResponseObj) => {
    return {
        "ApplicationId" : cdgResponseObj.applicationAlphId,
        "WebRefNo" : cdgResponseObj.webRefNo,
        "responseTime" : commonUtility.getCurrentDate("MM/DD/YYYY HH:mm:ss a"),
        "requestTime" : cdgResponseObj.requestTime,
        "httpStatusCode" : cdgResponseObj.statusCode,
        "httpStatusCodeDetails" : cdgResponseObj.statusCode ? cdgResponseObj.statusCode.toString() : cdgResponseObj.jobStatus,
        "jobStatus" : cdgResponseObj.jobStatus,
        "ministryServiceError" : cdgResponseObj.ministryServiceError
    }
}

module.exports.getDocuments = async (applicationAlphId, multitenancyId, client) => {
    const query = `SELECT TAD.ApplicantDocId, TAD.documentId as documentListId, TAD.FileContentId, TDC.FileContent,
                    TAD.DocSize, TAD.MimeType, TAD.Extension,TAD.TaigerKeyvalue,TRC.CompressedFile, MDL.logicalName
                    FROM TrnapplicantDocument TAD WITH (NOLOCK)
                    LEFT JOIN TrnTaigerResponseContent TRC WITH (NOLOCK)					
                    ON TAD.taigerkeyvalue = TRC.taigerkeyvalue INNER JOIN TrnDocumentContent TDC
                    ON TAD.FileContentId = TDC.FileContentId
                    INNER JOIN LstDocument MDL WITH (NOLOCK)
                    ON TAD.documentId = MDL.id
                    INNER JOIN TrnApplicationTrack TAT ON TAT.applicationNumId = TAD.applicationNumId
                    WHERE TAT.applicationAlphId = @applicationAlphId AND MDL.multitenancyId = @multitenancyId AND TAT.isActive = @isActive`

    const values = [{ key: "applicationAlphId", value: applicationAlphId },
                    { key: "multitenancyId", value: multitenancyId },
                    { key: "isActive", value: 1 }]                
                    
    const response = await sqlProcess.executeQuery(query, values, client);
                
            return (commonUtility.extractDataFromQueryOutput(response)) ? 
            commonUtility.extractDataFromQueryOutput(response) : [];
}

module.exports.getDataTrasmittedToEvoa = async (client) => {
    const values = [];

	const output = await sqlProcess.executeStoredProcedure(
		"SP_GetDataTransmittedApplications",
		values,
		client
	);

	return commonUtility.extractDataFromQueryOutput(output);
}

module.exports.getBatchNumber = async (client) => {
    const query = `SELECT TOP 1 * FROM KTBBatchNumber ORDER BY ModifiedDateTime DESC`;
    const values = [];

    const response = await sqlProcess.executeQuery(query, values, client);
    return (commonUtility.extractDataFromQueryOutput(response)) ? 
            commonUtility.extractDataFromQueryOutput(response) : [];
}

module.exports.addBatchNumber = async (client, batchNumber) => {
    const query =`INSERT INTO KTBBatchNumber (BatchNumber, ModifiedDateTime) 
                   VALUES(@batchNumber,@ModifiedDateTime)`
    const values = [
        { key:'batchNumber', value:batchNumber },
        { key:'ModifiedDateTime', value:commonUtility.getCurrentDate() } 
    ];

    const response = await sqlProcess.executeQuery(query, values, client);
    return commonUtility.extractRowsAffectedFromQueryOutput(response);
};


module.exports.storeKTBDetails = async (fileName, batchNumber, Applications, client) => {
    let query = `UPDATE KTBDataSentInfo 
                 SET  BatchNumber=@BatchNumber,SentToBank=@SentToBank, VFSBatchFileName=@VFSBatchFileName, ModifiedDateTime=@ModifiedDateTime
                 WHERE WebRefNo IN(`;
    for(let i=0; i<Applications.length; i++){
        if ( i > 0 ) {
            query = query+',';
        }
        query = query + "'" + Applications[i].WebRefNo + "'";
    }
    query = query + ')';
    let values = [
        { key : 'BatchNumber', value : batchNumber },
        { key : 'SentToBank', value : 1 },
        { key : 'VFSBatchFileName', value : fileName },
        { key : 'ModifiedDateTime', value : commonUtility.getCurrentDate() },
    ];
    
    const response = await sqlProcess.executeQuery(query, values, client);
    
    return commonUtility.extractRowsAffectedFromQueryOutput(response);
};