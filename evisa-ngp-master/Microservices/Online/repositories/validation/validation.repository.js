/**
 * @module validationRepository
 * @description Respository for validations
 * @author Jagan
 */
const sqlProcess = require("../../database_adapters/mssql/index");
const { commonUtility } = require("./../../utility");

module.exports = {
	getValidationDetails: async (queryData, client) => {
		const query = `SELECT DISTINCT TAT.others AS trackothers, 
						MN.masterCode AS country, 
						MG.mfaKey AS gender, 
						TP.mfaKey AS passportID,
						TAT.applicationAlphId,
						JSON_VALUE(VT.displayname,'$.MultiLingual."' + @cultureCode + '"') AS [visatype]
						FROM TrnApplicationTrack AS TAT
                        INNER JOIN Mstnationality AS MN
                        ON MN.id = TAT.residencyId
                        INNER JOIN MstGender MG
                        ON MG.id = @genderId
                        INNER JOIN MstPassportType TP
                        ON TP.id = @passportTypeId
                        INNER JOIN LstVisaType VT
                        ON VT.id = TAT.visatypeId
                        WHERE TAT.createdBy = @userId AND TAT.applicationAlphId = @ApplicationAlphId AND TAT.multitenancyId = @MultitenancyId`;

		const values = [
			{ key: "multitenancyId", value: queryData.multitenancyId },
			{ key: "applicationAlphId", value: queryData.applicationAlphId },
			{ key: "userId", value: queryData.userId },
			{ key: "genderId", value: queryData.genderId },
			{ key: "passportTypeId", value: queryData.passportTypeId },
			{ key: "cultureCode", value: "en-US" },
		];
		const dbResult = await sqlProcess.executeQuery( query,values,client );
		return commonUtility.extractSingleDataFromQueryOutput( dbResult );
	},
	saveValidateRes: async (queryData, client) => {
		let query = "UPDATE TrnApplicationTrack SET ";

		let values = [
			{ key: "applicationAlphId", value: queryData.applicationAlphId },
			{ key: "userId", value: queryData.userId },
			{ key: "others", value: queryData.others },
			{ key: "multitenancyId", value: queryData.multitenancyId },
		];

		if(queryData.response && queryData.response.sessionID){
			query += " applicationMFAKey = @sessionID, ";
			values.push({ key: "sessionID", value: queryData.response.sessionID });
		}

		query += " others = @others, modifiedDateTime = GETDATE(), modifiedBy = @userId WHERE applicationAlphId = @applicationAlphId AND createdBy = @userId AND multitenancyId = @multitenancyId";

		const data = await sqlProcess.executeQuery(query, values, client);
		return commonUtility.extractRowsAffectedFromQueryOutput(data);
	},
	getSecLValidationDetails: async (queryData, client) => {
		const query = `SELECT DISTINCT TAT.others AS trackothers, 
						TAT.applicationMFAKey AS sessionID,  
						MN.masterCode AS birthCountryID, 
						MN1.masterCode AS citizenID,
						MO.mfaKey AS occupationID,
						MP.mfaKey AS purposeID,
						TDC.fileContent AS imageFile
                        FROM TrnApplicationTrack AS TAT
                        INNER JOIN MstNationality AS MN 
						ON MN.id = @birthCountryId						
                        INNER JOIN MstOccupation AS 
						MO ON MO.id = @occupationId
						INNER JOIN MstPurposeOfVisit AS MP 
						ON MP.id = @purposeOfVisitId
						LEFT JOIN TrnApplicantDocument AS TD
						ON TD.applicationNumId = TAT.applicationNumId
                        INNER JOIN TrnDocumentContent AS TDC
						ON TDC.fileContentId  = TD.fileContentId
						INNER JOIN TrnApplicantPassport AS TAP
						ON TAP.passportId  = TAT.passportId
						LEFT JOIN MstNationality AS MN1 
						ON MN1.id = TAT.nationalityId
                        WHERE TAT.createdBy = @userId AND TAT.applicationAlphId = @ApplicationAlphId AND TAT.multitenancyId = @MultitenancyId
						`;

		const values = [
			{ key: "multitenancyId", value: queryData.multitenancyId },
			{ key: "applicationAlphId", value: queryData.applicationAlphId },
			{ key: "userId", value: queryData.userId },
			{ key: "birthCountryId", value: queryData.birthCountryId },
			{ key: "occupationId", value: queryData.occupationId },
			{ key: "purposeOfVisitId", value: queryData.purposeOfVisitId }
		];
		const dbResult = await sqlProcess.executeQuery( query,values,client );
		return commonUtility.extractSingleDataFromQueryOutput( dbResult );
	},
	internalValidateDetails: async (queryData, client) => {
		const query = `SELECT DISTINCT TAT.others AS trackothers, 
						MN.masterCode AS country, 
						MG.mfaKey AS gender, 
						TP.mfaKey AS passportID,
						JSON_VALUE(VT.displayname,'$.MultiLingual."' + @cultureCode + '"') AS [visatype],
						TAP.givenName,
						TAP.surName,
						TAP.dateOfBirth,
						TAP.issueDate,
						TAP.expiryDate,
						TAP.passportNumber,
						TAT.applicationAlphId,
						TAT.multitenancyId,
						TAT.createdBy as userId,
						JSON_VALUE(TAP.others,'$.arrivalDate') AS [arrivalDate]
						FROM TrnApplicationTrack AS TAT
                        INNER JOIN Mstnationality AS MN
                        ON MN.id = TAT.residencyId
						INNER JOIN TrnApplicantPassport AS TAP
						ON TAP.passportId  = TAT.passportId
                        INNER JOIN MstGender MG
                        ON MG.id = TAP.genderId
                        INNER JOIN MstPassportType TP
                        ON TP.id = TAP.passportTypeId
                        INNER JOIN LstVisaType VT
                        ON VT.id = TAT.visatypeId						
						WHERE TAT.createdBy = @userId AND TAT.applicationAlphId = @ApplicationAlphId AND TAT.multitenancyId = @MultitenancyId
						`;

		const values = [
			{ key: "multitenancyId", value: queryData.multitenancyId },
			{ key: "applicationAlphId", value: queryData.applicationAlphId },
			{ key: "userId", value: queryData.userId },
			{ key: "cultureCode", value: "en-US" }
		];
		const dbResult = await sqlProcess.executeQuery( query,values,client );
		return commonUtility.extractSingleDataFromQueryOutput( dbResult );
	},
	internalSecLValidationDetails: async (queryData, client) => {
		const query = `SELECT DISTINCT TAT.others AS trackothers, 
						TAT.applicationMFAKey AS sessionID,  
						MN.masterCode AS birthCountryID, 
						MO.mfaKey AS occupationID,
						MP.mfaKey AS purposeID,
						TDC.fileContent AS imageFile,
						JSON_VALUE(TAD.others,'$.placeOfBirth') AS placeOfBirth,
						JSON_VALUE(TAD.others,'$.residenceAddress') AS residenceAddress,
						JSON_VALUE(TAD.others,'$.accommodationAddress') AS accommodationAddress,
						TAD.email, 
						MN1.masterCode AS citizenID,
						JSON_VALUE(TAD.others,'$.phoneNumber') AS phoneNumber,
						JSON_VALUE(TAD.others,'$.isdCodePhone') AS isdCodePhone,
						TAD.mobile, TAD.isdCode,
						JSON_VALUE(TAD.others,'$.isVisitedKarabakh') AS isVisitedKarabakh,
						JSON_VALUE(TAD.others,'$.reasonOfVisit') AS reasonOfVisit 
						FROM TrnApplicationTrack AS TAT 
						INNER JOIN TrnApplicantDetail AS TAD ON TAD.applicantDetailId  = TAT.applicantDetailId 
						INNER JOIN MstNationality AS MN ON MN.id = TAD.birthCountryId 
						LEFT JOIN MstNationality AS MN1 ON MN1.id = TAT.nationalityId
						INNER JOIN MstOccupation AS MO ON MO.id = TAD.occupationId 
						INNER JOIN MstPurposeOfVisit AS MP ON MP.id = JSON_VALUE(TAD.others,'$.purposeOfVisitId')
						LEFT JOIN TrnApplicantDocument AS TD ON TD.applicationNumId = TAT.applicationNumId 
						INNER JOIN TrnDocumentContent AS TDC ON TDC.fileContentId  = TD.fileContentId 
						INNER JOIN TrnApplicantPassport AS TAP ON TAP.passportId  = TAT.passportId 
						WHERE TAT.createdBy = @userId AND TAT.applicationAlphId = @ApplicationAlphId AND TAT.multitenancyId = @MultitenancyId
						`;

		const values = [
			{ key: "multitenancyId", value: queryData.multitenancyId },
			{ key: "applicationAlphId", value: queryData.applicationAlphId },
			{ key: "userId", value: queryData.userId }
		];
		const dbResult = await sqlProcess.executeQuery(query, values, client);
		return commonUtility.extractSingleDataFromQueryOutput(dbResult);
	}
};
