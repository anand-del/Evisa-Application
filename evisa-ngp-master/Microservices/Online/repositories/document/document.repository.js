/**
 * @module DocumentRepository
 * @description Respository for Document
 * @author TejasShinde
 */
const sqlProcess = require("../../database_adapters/mssql/index");
const { commonUtility } = require("./../../utility");

module.exports.getAllDocuments = async (data, client) => {
	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "userId", value: data.userId },
		{ key: "routeId", value: data.routeId },
		{ key: "visaCategoryId", value: data.visaCategoryId },
		{ key: "visaTypeId", value: data.visaTypeId },
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "cultureCode", value: data.cultureCode },
		{ key: "documentIdentifierId", value: data.documentIdentifierId }

	];

	const documentContents = await sqlProcess.executeStoredProcedure(
		"PROC_Online_AllDocumentList",
		values,
		client
	);

	return commonUtility.extractDataFromQueryOutput(documentContents);
};

module.exports.addDocument = async (data, client) => {
       let values = [
		{ key: "fileContent", value: data.fileContent },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "applicantDocId", value: data.applicantDocId },
		{ key: "statusName", value: data.statusToUpdate },
		{ key: "documentId", value: data.documentId },
		{ key: "fileName", value: data.fileName },
		{ key: "docSize", value: data.docSize },
		{ key: "extension", value: data.extension },
		{ key: "width", value: data.width },
		{ key: "height", value: data.height },
		{ key: "originalFileName", value: data.originalFileName },
		{ key: "mimeType", value: data.mimeType },
		{ key: "userId", value: data.userId },
		{ key: "isDocumentSame", value: data.isDocumentSame },
		{ key: "isCopied", value: data.isCopied },
		{ key: "fromApplicantDocId", value: data.applicationAlphId },
		{ key: "oldapplicantDocId", value: data.oldapplicantDocId }
	];
	const documentContents = await sqlProcess.executeStoredProcedure(
		"PROC_Online_DocumentsAdd",
		values,
		client
	);
	return commonUtility.extractSingleDataFromQueryOutput(documentContents);
};

module.exports.getDocument = async (queryData, client) => {
	const query = `BEGIN
					DECLARE @ApplicationNumId VARCHAR(100)
					DECLARE @FileContentId INT
					SELECT @ApplicationNumId = TAD.applicationNumId, @FileContentId = TAD.fileContentId
					FROM TrnApplicantDocument TAD WITH (NOLOCK)
					INNER JOIN TrnApplicationTrack TAT ON TAD.ApplicationNumId = TAT.ApplicationNumId
					INNER JOIN LstDocument LDC ON LDC.id = TAD.documentId
					WHERE  TAT.applicationAlphId = @applicationAlphId
							AND TAT.createdBy = @userId
							AND TAT.MultitenancyId =  @multitenancyId
							${queryData.applicantDocId ? "AND ApplicantDocId =  @applicantDocId" : ""}
							${queryData.masterCode ? "AND LDC.masterCode =  @masterCode" : ""}
					IF @ApplicationNumId IS NOT NULL
						BEGIN
								SELECT TDC.fileContent ,TAD.mimeType, TAD.extension, TAD.applicantDocId
								FROM TrnDocumentContent TDC WITH (NOLOCK)
								INNER JOIN TrnApplicantDocument TAD ON TAD.fileContentId = TDC.fileContentId
								INNER JOIN LstDocument LDC ON LDC.id = TAD.documentId
								WHERE TAD.applicationNumId = @ApplicationNumId
								${queryData.multiple === 0 ? " AND TDC.fileContentId =  @FileContentId" : ""}
								${queryData.masterCode ? " AND LDC.masterCode =  @masterCode" : ""}
						END
					ELSE
				        BEGIN
				            SELECT 'InvalidParameters' as error
				        END
				END`;
	const values = [
		{ key: "applicantDocId", value: queryData.applicantDocId },
		{ key: "masterCode", value: queryData.masterCode },
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "userId", value: queryData.userId },
		{ key: "multitenancyId", value: queryData.multitenancyId }
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.complete = async (data) => {
	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "userId", value: data.userId },
		{ key: "isDraftFlag", value: data.isDraft },
		{ key: "nextStatusName", value: data.stage }
	];

	const documentContents = await sqlProcess.executeStoredProcedure(
		"PROC_Online_DocumentUploadComplete",
		values,
		data.client
	);

	return commonUtility.extractSingleDataFromQueryOutput(documentContents);
};

module.exports.getApplicationDocument = async (queryData, client) => {

	let query = `
        SELECT TDC.fileContent,TAT.applicationAlphId, TAT.applicationNumId, TDC.fileContentId, TAD.docSize, TAD.extension, TAD.height ,
        TAD.width, TAD.fileName , TAD.mimeType, TAD.originalFileName , TAD.documentId , TAD.applicantDocId
        FROM TrnDocumentContent AS TDC
        INNER JOIN TrnApplicantDocument TAD ON TDC.FileContentId = TAD.FileContentId
        INNER JOIN TrnApplicationTrack TAT ON TAT.applicationNumId = TAD.applicationNumId
        WHERE TAT.multitenancyId = @multitenancyId AND TAT.createdBy = @userId 
    `;

	const values = [
		{ key: "userId", value: queryData.userId },
		{ key: "multitenancyId", value: queryData.multitenancyId }
	];

	if (queryData.applicantDocId) {
		query += " AND TAD.applicantDocId = @applicantDocId";
		values.push({ key: "applicantDocId", value: queryData.applicantDocId });
	}
	if (queryData.documentId) {
		query += " AND TAD.documentId = @documentId";
		values.push({ key: "documentId", value: queryData.documentId });
	}
	if (queryData.applicationNumId) {
		query += " AND TAD.applicationNumId = @applicationNumId";
		values.push({ key: "applicationNumId", value: queryData.applicationNumId });
	}
	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractSingleDataFromQueryOutput(data);

};


module.exports.getDocumentDetails = async (queryData, client) => {
	const query = `SELECT isExtractionEnabled, docType, subType
					FROM LstDocument
					WHERE multitenancyId = @multitenancyId AND id = @documentId`;
	const values = [
		{ key: "documentId", value: queryData.documentId },
		{ key: "multitenancyId", value: queryData.multitenancyId }
	];
	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractSingleDataFromQueryOutput(data);
};

module.exports.updateExtractionId = async (queryData, client) => {
	const query = `BEGIN
	
	DECLARE @ApplicationNumId INT
	SELECT @ApplicationNumId = applicationNumId
	FROM TrnApplicationTrack TAT WITH (NOLOCK)
	WHERE TAT.applicationAlphId = @applicationAlphId AND multitenancyId = @multitenancyId AND createdBy = @userId
	IF @ApplicationNumId IS NOT NULL
		BEGIN
			UPDATE TrnApplicantDocument
			SET taigerKeyValue = @documentExtractionId
			WHERE applicantDocId = @applicantDocId AND applicationNumId = @ApplicationNumId
		
			SELECT 'Successfully Updated' AS sqlOutput;
		END
	ELSE
		BEGIN
			SELECT 'Invalid inputs' AS sqlOutput;
		END
END`;

	const values = [
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "userId", value: queryData.userId },
		{ key: "documentExtractionId", value: queryData.documentExtractionId },
		{ key: "applicantDocId", value: queryData.applicantDocId },
	];
	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.getPendingDocuments = async (queryData, client) => {
	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "userId", value: queryData.userId },
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "cultureCode", value: queryData.cultureCode }
	];

	const documentContents = await sqlProcess.executeStoredProcedure(
		"PROC_Online_PendingDocumentList",
		values,
		client
	);

	return commonUtility.extractDataFromQueryOutput(documentContents);
};

module.exports.deleteDocument = async (params, client) => {
	const query = `
        BEGIN
		DECLARE @applicationNumId INT
		DECLARE @statusId SMALLINT

		SELECT @statusId = id FROM LstStatus WHERE masterCode = 'DocumentsUpload' AND multitenancyId = @multitenancyId

        SELECT @ApplicationNumId = applicationNumId
        FROM TrnApplicationTrackDetails TAT WITH (NOLOCK)
        WHERE TAT.createdBy = @userId AND TAT.applicationAlphId = @ApplicationAlphId AND TAT.multitenancyId = @multitenancyId
	    IF @ApplicationNumId IS NULL
            BEGIN
	    		SELECT 'Invalid Parameter' AS SqlOutput
	    		RETURN
            END
        ELSE
            BEGIN
	    		DECLARE @fileContentId INT
	    		SELECT @fileContentId = fileContentId FROM TrnApplicantDocument WHERE applicantDocId = @applicantDocId AND applicationNumId = @applicationNumId
    
	    		DELETE FROM TrnApplicantDocument WHERE applicantDocId = @applicantDocId AND applicationNumId = @applicationNumId
				DELETE FROM TrnDocumentContent WHERE fileContentId = @fileContentId
				
				UPDATE TrnApplicationTrack SET statusId = @statusId WHERE applicationNumId = @applicationNumId AND createdBy = @userId
            END
        END
        `;

	const values = [
		{ key: "userId", value: params.userId },
		{ key: "applicantDocId", value: params.applicantDocId },
		{ key: "multitenancyId", value: params.multitenancyId },
		{ key: "applicationAlphId", value: params.applicationAlphId },
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractRowsAffectedFromQueryOutput(data);
};


module.exports.deleteFileContent = async (params, client) => {
	const query = `delete FROM  TrnDocumentContent 
				WHERE fileContentId=@fileContentId AND CreatedBy=@createdBy`;

	const values = [
		{ key: "createdBy", value: params.userId },
		{ key: "fileContentId", value: params.fileContentId }
	];

	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractSingleDataFromQueryOutput(data);
};

module.exports.updateIsCopied = async (params, client) => {
	const query = `BEGIN
				   DECLARE @applicationNumId INT
				   SELECT @ApplicationNumId = applicationNumId
				   FROM TrnApplicationTrackDetails TAT WITH (NOLOCK)
				   WHERE TAT.createdBy = @userId AND TAT.applicationAlphId = applicationAlphId AND TAT.multitenancyId = @MultitenancyId
				   IF @ApplicationNumId IS NULL
				       BEGIN
				      SELECT 'Invalid Parameter' AS SqlOutput
				      RETURN
				       END
				   ELSE
				       BEGIN
							UPDATE TrnApplicantDocument
							SET isCopied=@isCopied, modifiedDateTime=@modifiedDateTime
							WHERE applicantDocId=@applicantDocId AND applicationNumId=@applicationNumId AND createdBy=@userId;
				       END
				   END`;

	const values = [
		{ key: "isCopied", value: params.isCopied },
		{ key: "applicantDocId", value: params.copiedApplicantDocId },
		{ key: "applicationAlphId", value: params.applicationAlphId },
		{ key: "userId", value: params.userId },
		{ key: "modifiedDateTime", value: params.modifiedDateTime },
		{ key: "multitenancyId", value: params.multitenancyId },
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.copyDocumentsFromOtherApplications = async (params, client) => {
	const values = [
		{ key: "fromApplicantDocId", value: params.applicantDocId },
		{ key: "toApplicationAlphId", value: params.to },
		{ key: "userId", value: params.userId },
		{ key: "toDocumentId", value: params.documentId },
		{ key: "multitenancyId", value: params.multitenancyId },
		{ key: "statusName", value: "DocumentsUpload" },
	];

	const output = await sqlProcess.executeStoredProcedure(
		"PROC_Online_CopyDocument",
		values,
		client
	);

	return commonUtility.extractSingleDataFromQueryOutput(output);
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
				   WHERE applicationAlphId = @applicationAlphId AND TAT.createdBy = @userId AND TAT.multitenancyId = @multitenancyId`;

	const values = [
		{ key: "applicationAlphId", value: params.applicationAlphId },
		{ key: "userId", value: params.userId },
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
	const query =  `SELECT DOC.fileContent, TVD.mimeType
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
	const query =  `SELECT TAD.extension, TDC.fileContent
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

module.exports.removeDocument = async (userId,applicantDocId, client) => {

	const query = `
	      BEGIN
            DECLARE @oldFileContentId INT = (SELECT fileContentId FROM TrnApplicantDocument WITH (NOLOCK) WHERE applicantDocId = @applicantDocId and createdBy=@userId)

			DELETE FROM TrnApplicantDocument WHERE applicantDocId = @applicantDocId and createdBy=@userId

			DELETE FROM TrnDocumentContent WHERE fileContentId = @oldFileContentId and createdBy=@userId

		  END`;

	const values = [
		{ key: "userId", value: userId },
		{ key: "applicantDocId", value: applicantDocId },
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return  commonUtility.extractRowsAffectedFromQueryOutput(data);
};
