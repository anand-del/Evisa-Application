/**
 * @module DocumentRepository
 * @description Respository for Document
 * @author KenySushant
 */
const sqlProcess = require("./../../database_adapters/mssql/index");
const commonUtility = require("../../utility/common-utility_manager");

module.exports.getApplicantDocuments = async (data) => {
	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "applicantDocId", value: data.applicantDocId },
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "requestType", value: data.requestType },
		{ key: "cultureCode", value: data.cultureCode },
		{ key: "empId", value: data.employeeId }
	];
	const documentContents = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_AllDocumentGet",
		values,
		data.client
	);
	return commonUtility.extractDataFromSPOutput(documentContents);
};

module.exports.uploadDocument = async (data) => {
	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "applicantDocId", value: data.applicantDocId },
		{ key: "documentId", value: data.documentListId },
		{ key: "fileContent", value: data.fileContent },
		{ key: "fileName", value: data.fileName },
		{ key: "docSize", value: data.docSize },
		{ key: "extension", value: data.extension },
		{ key: "width", value: data.width },
		{ key: "height", value: data.height },
		{ key: "originalFileName", value: data.originalFileName },
		{ key: "mimeType", value: data.mimetype },
		{ key: "empId", value: data.employeeId },
		{ key: "oldapplicantDocId", value: data.oldapplicantDocId }
	];

	const documentContents = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_DocumentAdd",
		values,
		data.client
	);

	return commonUtility.extractSqlOutputFromSPOutput(documentContents);
};

module.exports.getDocumentWithContent = async (data) => {
	let query = `
		DECLARE @ApplicationNumId INT = (SELECT applicationNumId FROM TrnApplicationTrack WITH (NOLOCK) WHERE multitenancyId = @multitenancyId AND applicationAlphId = @applicationAlphId)
		SELECT TDC.FileContent, TAD.fileName, TAD.mimeType, TAD.applicantDocId, TAD.documentId AS 'documentListid'  
		FROM TrnApplicantDocument TAD 
		INNER JOIN TrnDocumentContent TDC ON TAD.fileContentId = TDC.fileContentId
		WHERE applicationNumId = @ApplicationNumId `;

	if (data.documentListId) {
		query += " AND TAD.documentId = @documentListId";
	}

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "documentListId", value: data.documentListId }
	];

	const response = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractDataFromQueryOutput(response);
};

module.exports.getDocument = async (data) => {
	const query = `SELECT TAT.applicationAlphId, TAT.applicationNumId, TDC.fileContentId, TAD.documentId , TAD.applicantDocId
					FROM TrnDocumentContent AS TDC
					INNER JOIN TrnApplicantDocument TAD ON TDC.FileContentId = TAD.FileContentId
					INNER JOIN TrnApplicationTrack TAT ON TAT.applicationNumId = TAD.applicationNumId
					WHERE TAT.applicationAlphId = @applicationAlphId AND TAT.multitenancyId = @multitenancyId AND TAD.applicantDocId = @applicantDocId `;

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "applicantDocId", value: data.applicantDocId },
		{ key: "applicationAlphId", value: data.applicationAlphId }
	];

	const response = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractDataFromQueryOutput(response);
};

module.exports.deleteDocument = async (data) => {
	const query = `
				BEGIN
				DECLARE @applicationNumId INT
				SELECT @ApplicationNumId = applicationNumId
				FROM TrnApplicationTrackDetails TAT WITH (NOLOCK)
				WHERE TAT.applicationAlphId = @ApplicationAlphId AND TAT.multitenancyId = @MultitenancyId
				IF @ApplicationNumId IS NULL
				BEGIN
					SELECT 'Invalid Parameter' AS SqlOutput
				RETURN
				END	
				ELSE
				BEGIN
					DECLARE @fileContentId INT = (SELECT fileContentId FROM TrnApplicantDocument WHERE applicantDocId = @applicantDocId AND applicationNumId = @applicationNumId)
					DECLARE @statusId SMALLINT = (SELECT id FROM LstStatus WHERE multitenancyId = @MultitenancyId AND masterCode = 'DocumentDeleted')
					DELETE FROM TrnApplicantDocument WHERE applicantDocId = @applicantDocId AND applicationNumId = @applicationNumId
					DELETE FROM TrnDocumentContent WHERE fileContentId = @fileContentId
					INSERT INTO TrnApplicationHistory ([applicationNumId], [appraiserId], [appraiseeId], [statusId], [screenName], [comments], [createdBy], [createdDateTime])
					VALUES (@applicationNumId, NULL, NULL, @statusId, 'Document Deleted', 'Document Deleted from Back Office', @empId, GETDATE())

					SELECT 'SuccessfullyAdded' AS SqlOutput;
				END
			END`;

	const values = [
		{ key: "applicantDocId", value: data.applicantDocId },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "empId", value: data.employeeId }
	];

	const result = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractSingleDataFromQueryOutput(result);
};

module.exports.getVisaApplicationFormDetails = async (params, client) => {
	const query = `SELECT TAP.surName,
				   JSON_VALUE(TAP.others,'$.surNameAtBirth') AS [surNameAtBirth],
				   TAP.givenName, TAP.dateOfBirth,
				   JSON_VALUE(TAP.others,'$.placeOfBirth') AS [placeOfBirth],
				   TAP.passportNumber,TAT.applicationNumId,
				   JSON_VALUE(TAP.others,'$.otherTravelDocument') AS [otherTravelDocument],
				   JSON_VALUE(GEN.displayName,'$.MultiLingual."' + @cultureCode + '"') AS [gender],
				   JSON_VALUE(BCT.displayName,'$.MultiLingual."' + @cultureCode + '"') AS [birthCountry],
				   JSON_VALUE(NAT.displayName,'$.MultiLingual."' + @cultureCode + '"') AS [currentNationality],
				   JSON_VALUE(NAB.displayName,'$.MultiLingual."' + @cultureCode + '"') AS [nationalityAtBirth],
				   JSON_VALUE(MMS.displayName,'$.MultiLingual."' + @cultureCode + '"') AS [civilStatus],
				   JSON_VALUE(TAD.others,'$.guardianSurName') AS [guardianSurName],
				   JSON_VALUE(TAD.others,'$.guardianFirstName') AS [guardianFirstName],
				   JSON_VALUE(TAD.others,'$.guardianAddress') AS [guardianAddress],
				   JSON_VALUE(TAD.others,'$.guardianIsdCode') AS [guardianIsdCode],
				   JSON_VALUE(TAD.others,'$.guardianEmail') AS [guardianEmail],
				   JSON_VALUE(GNA.displayName,'$.MultiLingual."' + @cultureCode + '"') AS [guardianNationality],
				   JSON_VALUE(TAD.others,'$.guardianMobile') AS [guardianMobile],
				   JSON_VALUE(TAD.others,'$.nationalIdentityNo') AS [nationalIdentityNo],
				   JSON_VALUE(TAD.others,'$.familyEUMemberSurName') AS [familyEUMemberSurName],
				   JSON_VALUE(TAD.others,'$.familyEUMemberFirstName') AS [familyEUMemberFirstName],
				   JSON_QUERY(TAD.others,'$.familyEUMemberDateOfBirth') AS [familyEUMemberDateOfBirth],
				   JSON_VALUE(FEU.displayName,'$.MultiLingual."' + @cultureCode + '"') AS [familyEUMemberNationality],
				   JSON_VALUE(TAD.others,'$.familyEUMemberTravelDocumentNo') AS [familyEUMemberTravelDocumentNo],
				   JSON_VALUE(MPT.displayName,'$.MultiLingual."' + @cultureCode + '"') AS [travelDocument],
				   TAP.issueDate AS [dateOfIssue],
				   TAP.expiryDate AS [validUntil],
				   JSON_VALUE(REL.displayName,'$.MultiLingual."' + @cultureCode + '"') AS [relationshipWithFamilyEUMember],
				   JSON_VALUE(ISB.displayName,'$.MultiLingual."' + @cultureCode + '"') AS [issuedByCountry],
				   TAD.email,
				   JSON_VALUE(TAD.others,'$.applicantAddress') AS [applicantAddress],
				   TAD.mobile, TAD.isdCode,
				   JSON_VALUE(TAD.others,'$.otherCountryResidence') AS [otherCountryResidence],
				   JSON_VALUE(TAD.others,'$.currentOccupation') AS [currentOccupation],
				   JSON_VALUE(TAD.others,'$.employerName') AS [employerName],
				   JSON_VALUE(TAD.others,'$.employerAddress') AS [employerAddress],
				   JSON_VALUE(TAD.others,'$.employerMobile') AS [employerMobile],
				   JSON_VALUE(TAD.others,'$.validUntil') AS [residencePermitNoValidUntil],
				   JSON_VALUE(POV.displayName,'$.MultiLingual."' + @cultureCode + '"') AS [purposeOfVisit],
				   JSON_VALUE(DTN.displayName,'$.MultiLingual."' + @cultureCode + '"') AS [destination],
				   JSON_VALUE(TTI.others,'$.stateOfFirstEntry') AS [stateOfFirstEntry],
				   JSON_VALUE(ETN.displayName,'$.MultiLingual."' + @cultureCode + '"') AS [noOfEntries],
				   TTI.arrivalDate, TTI.departureDate,
				   JSON_VALUE(TAD.others,'$.fingerprintsCollected') AS [fingerprintsCollected],
				   JSON_VALUE(TAD.others,'$.visaSticketNumber') AS [visaStickerNumber],
				   JSON_VALUE(TAD.others,'$.otherCivilStatus') AS [otherCivilStatus],
				   JSON_VALUE(TAD.others,'$.dateOfCollection') AS [dateOfCollection],
				   JSON_VALUE(TTI.others,'$.residencePermitNo') AS [residencePermitNo],
				   JSON_VALUE(TTI.others,'$.additionalInfoOfStayPurpose') AS [additionalInfoOfStayPurpose],
				   JSON_VALUE(TTI.others,'$.stateOfDestination') AS [stateOfDestination],
				   JSON_VALUE(TTI.others,'$.stateOfFirstEntry') AS [stateOfFirstEntry],
				   JSON_VALUE(TTI.others,'$.travelValidUntil') AS [travelValidUntil],
				   JSON_VALUE(TTI.others,'$.travelValidFrom') AS [travelValidFrom],
				   JSON_VALUE(TTI.others,'$.issuedBy') AS [issuedByEntryPermit],
				   JSON_VALUE(TTI.others,'$.otherPurposeOfVisit') AS [otherPurposeOfVisit],
				   JSON_VALUE(ACC.others,'$.surNameOfContactPerson') AS [surNameOfContactPerson],
				   JSON_VALUE(ACC.others,'$.firstNameOfContactPerson') AS [firstNameOfContactPerson],
				   JSON_VALUE(ACC.others,'$.emailOfContactPerson') AS [emailOfContactPerson],
				   JSON_VALUE(ACC.others,'$.addressOfContactPerson') AS [addressOfContactPerson],
				   JSON_VALUE(ACC.others,'$.phoneNumberOfContactPerson') AS [phoneNumberOfContactPerson],
				   JSON_VALUE(ACC.others,'$.nameAndAddressOfInvitingOrganisation') AS [nameAndAddressOfInvitingOrganisation],
				   JSON_VALUE(ACC.others,'$.phoneNumberOfInvitingOrganisation') AS [phoneNumberOfInvitingOrganisation],
				   JSON_VALUE(PAR.displayName,'$.MultiLingual."' + @cultureCode + '"') AS [costOfTravellingId],
				   PAR.masterCode AS 'costOfTravelling',
				   JSON_VALUE(CHI.displayName,'$.MultiLingual."' + @cultureCode + '"') AS [meansOfSupport],
				   JSON_VALUE(ACC.others,'$.otherMeansOfSupport') AS [otherMeansOfSupport],
				   JSON_VALUE(ACC.others,'$.sponser') AS [sponser],
				   JSON_VALUE(ACC.others,'$.email') AS [emailOfInvitingPerson],
				   JSON_VALUE(ACC.others,'$.phoneNumber') AS [phoneNumberOfInvitingPerson],
				   ACC.accommodationOrOwnerName,
				   ACC.streetAddress,
				   JSON_VALUE(ACC.others,'$.isdCodeOfInvitingOrganisation') AS [isdCodeOfInvitingOrganisation]
				   FROM TrnApplicationTrack TAT
				   INNER JOIN TrnApplicantPassport TAP ON TAT.passportId = TAP.passportId
				   INNER JOIN TrnApplicantDetail TAD ON TAT.applicantDetailId = TAD.applicantDetailId
				   INNER JOIN TrnTravelInformation TTI ON TAT.travelInformationId = TTI.travelInformationId
				   INNER JOIN TrnAccommodation ACC ON TAT.accommodationId = ACC.accommodationId
				   LEFT JOIN MstMaritalStatus MMS ON MMS.id = TAD.maritalStatusId
				   INNER JOIN MstGender GEN ON GEN.id = TAP.genderId
				   LEFT JOIN MstPassportType MPT ON MPT.id = TAP.passportTypeId
				   INNER JOIN LstRoute RTE ON TAT.routeId = RTE.id
				   INNER JOIN MstNationality DTN ON RTE.travellingTo = DTN.id
				   INNER JOIN MstNationality NAT ON TAT.nationalityId = NAT.id
				   LEFT JOIN MstEntryType ETN ON ETN.id = JSON_VALUE(TTI.others,'$.noOfEntriesReqId')
				   LEFT JOIN MstNationality BCT ON BCT.id =  JSON_VALUE(TAP.others,'$.birthCountryId')
				   LEFT JOIN MstNationality NAB ON NAB.id =  JSON_VALUE(TAP.others,'$.nationalityAtBirthId')
				   LEFT JOIN MstNationality GNA ON GNA.id =  JSON_VALUE(TAD.others,'$.guardianNationalityId')
				   LEFT JOIN MstNationality FEU ON FEU.id =  JSON_VALUE(TAD.others,'$.familyEUMemberNationalityId')
				   LEFT JOIN MstRelationship REL ON REL.id =  JSON_VALUE(TAD.others,'$.relationshipWithFamilyEUMember')
				   LEFT JOIN MstNationality ISB ON ISB.id =  JSON_VALUE(TAP.others,'$.issuedBy')
				   LEFT JOIN MstPurposeOfVisit POV ON POV.id =  JSON_VALUE(TTI.others,'$.purposeOfVisitId')
				   LEFT JOIN MstParent PAR ON PAR.id = JSON_VALUE(ACC.others,'$.costOfTravellingId') AND contentType = 'COST_OF_TRAVELLING'
				   LEFT JOIN MstChild CHI ON CHI.id = JSON_VALUE(ACC.others,'$.meansOfSupportId')
				   WHERE applicationAlphId = @applicationAlphId AND TAT.multitenancyId = @multitenancyId`;

	const values = [
		{ key: "applicationAlphId", value: params.applicationAlphId },
		{ key: "multitenancyId", value: params.multitenancyId },
		{ key: "cultureCode", value: "en-US" },
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractSingleDataFromQueryOutput(data);
};

module.exports.updateIsVAFDownloaded = async (params, client) => {
	const query = `UPDATE TrnApplicationTrackDetails
				   SET isVAFDownloaded = @isVAFDownloaded
				   WHERE multitenancyId = @multitenancyId AND applicationAlphId = @applicationAlphId`;

	const values = [
		{ key: "isVAFDownloaded", value: params.isVAFDownloaded },
		{ key: "applicationAlphId", value: params.applicationAlphId },
		{ key: "multitenancyId", value: params.multitenancyId },
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	const rows = commonUtility.extractRowsAffectedFromQueryOutput(data);
	return !!rows;
};

module.exports.getSavedApplicationForm = async (queryData, client) => {
	const query = `SELECT DOC.fileContent, TVD.mimeType
                    FROM TrnVisaDocument TVD 
                    INNER JOIN TrnApplicationTrack TAT ON TVD.applicationNumId = TAT.applicationNumId
                    INNER JOIN TrnVisaDocumentContent DOC ON TVD.fileContentId = DOC.fileContentId
                    WHERE TAT.applicationAlphId = @applicationAlphId  and TAT.multitenancyId = @multitenancyId`;

	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "applicationAlphId", value: queryData.applicationAlphId }
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractSingleDataFromQueryOutput(data);
};

module.exports.saveApplicationForm = async (queryData, client) => {
	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "fileContent", value: queryData.fileContent },
		{ key: "empId", value: queryData.createdBy },
		{ key: "fileName", value: queryData.filename },
		{ key: "extension", value: queryData.extension },
		{ key: "mimeType", value: queryData.mimetype }
	];

	const output = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_VisaDocumentAdd",
		values,
		client
	);

	return output;
};


module.exports.getPhotoBuffer = async (queryData, client) => {
	const query = `SELECT TAD.extension, TDC.fileContent
                    FROM TrnDocumentContent TDC
                    INNER JOIN TrnApplicantDocument TAD ON TAD.fileContentId=TDC.fileContentId
                    INNER JOIN TrnApplicationTrack TAT ON TAT.applicationNumId=TAD.applicationNumId
                    WHERE TAD.applicationNumId = @applicationNumId AND 
                    TAD.documentId = (Select id from LstDocument where masterCode=@docMasterCode ) and TAT.multitenancyId = @multitenancyId`;

	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "applicationNumId", value: queryData.applicationNumId },
		{ key: "docMasterCode", value: "PHOTOGRAPH" }

	];
	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractSingleDataFromQueryOutput(data);
};

module.exports.removeDocument = async (applicantDocId, client) => {

	const query = `
			BEGIN
				DECLARE @oldFileContentId INT = (SELECT fileContentId FROM TrnApplicantDocument WITH (NOLOCK) WHERE applicantDocId = @applicantDocId)

				DELETE FROM TrnApplicantDocument WHERE applicantDocId = @applicantDocId

				DELETE FROM TrnDocumentContent WHERE fileContentId = @oldFileContentId

		    END`;

	const values = [
		{ key: "applicantDocId", value: applicantDocId },
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractRowsAffectedFromQueryOutput(data);
};

module.exports.getVerificationDetails = async (params, client) => {

	const query = `
	DECLARE @applicationNumId INT = (SELECT applicationNumId FROM TrnApplicationTrack WITH (NOLOCK)	
	WHERE applicationAlphId = @applicationAlphId )
	SELECT verification
	FROM TrnApplicantDocument WHERE applicationNumId = @applicationNumId AND documentId = @documentListId`;

	const values = [
		{ key: "applicationAlphId", value: params.applicationAlphId },
		{ key: "documentListId", value: params.documentListId }
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.verifyVAFDocument = async (params, client) => {
	const query = `
	BEGIN
	    DECLARE @applicationNumId INT = (SELECT applicationNumId FROM TrnApplicationTrack WITH (NOLOCK)	
		WHERE applicationAlphId = @applicationAlphId )
	    UPDATE TrnApplicantDocument SET verification = @verification
	    WHERE applicationNumId = @applicationNumId AND documentId = @documentListId
    END`;

	const values = [
		{ key: "verification", value: params.verification },
		{ key: "applicationAlphId", value: params.applicationAlphId },
		{ key: "documentListId", value: params.documentListId }
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	const rows = commonUtility.extractRowsAffectedFromQueryOutput(data);
	return !!rows;
};
module.exports.getApplicantDocumentsUrl = async (data) => {
	let query = `select applicantDocId,mimeType,extension,FileContent,TDC.filecontentid, fileName 
		from [TrnApplicantDocument] TAD
		inner join [TrnDocumentContent] TDC on TAD.fileContentId=TDC.fileContentId
		inner join TrnApplicationTrack TAT on TAT.applicationNumId=TAD.applicationNumId
		where TAD.applicantDocId=@applicantDocId 
		and TAT.applicationAlphId=@applicationAlphId`;

	const values = [
		{ key: "applicantDocId", value: data.documentId },
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "client", value: data.client },
	];

	const documentDetails = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractDataFromQueryOutput(documentDetails);
};
