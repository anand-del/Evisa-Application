/**
 * @module EvoaRepository
 * @description Respository for Evoa
 * @author YogeshNishad
 */
const sqlProcess = require("../../database_adapters/mssql/index");
const { commonUtility } = require("../../utility");
const commonRepository = require("../common");


module.exports.getEVOA = async (queryData, client) => {
	const query =  `SELECT DOC.fileContent, TVD.mimeType
                    FROM TrnVisaDocument TVD 
                    INNER JOIN TrnApplicationTrack TAT ON TVD.applicationNumId = TAT.applicationNumId
                    INNER JOIN TrnVisaDocumentContent DOC ON TVD.fileContentId = DOC.fileContentId
                    WHERE TAT.applicationAlphId = @applicationAlphId  and TAT.multitenancyId = @multitenancyId and TAT.createdBy = @userId`;

	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "userId", value: queryData.userId }

	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractSingleDataFromQueryOutput(data);
};


/**
 * Get Evoa details
 * @param {object} queryData queryData object
 * @param {String} client Client name
 * @returns {Object} Submit group Details
 */
module.exports.getApplicationEvisa = async (queryData, client) => {

	const query = `BEGIN
					DECLARE @ApplicationNumId INT
					SELECT @ApplicationNumId = applicationNumId
					FROM TrnApplicationTrack TAT WITH (NOLOCK) INNER JOIN TrnApplicantGroup TAG WITH (NOLOCK)
					ON TAT.applicantGroupNumId = TAG.applicantGroupNumId
					WHERE TAT.applicationAlphId = @applicationAlphId AND TAT.multitenancyId = @multitenancyId AND TAG.multitenancyId = @multitenancyId AND TAT.createdBy = @userId
 					IF @ApplicationNumId IS NOT NULL
					BEGIN
					SELECT 
						DISTINCT TAG.applicantGroupAlphId, 
						TAT.WebRefNo, 
						TAT.applicationAlphId, 
						TAD.email, 
						TAD.mobile,
						TAT.applicantName as FullName,
						JSON_VALUE(GEN.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'Gender',
						TAP.DateOfBirth as DOB, 
						TAP.PassportNumber as PPNumber, 
						TAP.IssueDate as PPDOI, 
						TAP.ExpiryDate as PPDOE, 
						PAY.TransactionDate, 
						TAT.InwardNo,
						TVS.visaNumber, 
						TVS.visaIssueDate as VisaDOI,
						TVS.visaExpiryDate as VisaDOE,
						JSON_VALUE(MST.displayName, '$.Online."' + @cultureCode + '"') AS 'statusName',
						JSON_VALUE(MAA.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'ArrivalAirport',
						JSON_VALUE(NAT.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'Nationality',
						TTI.ArrivalDate, 
						TTI.ArrivalTime, 
						TTI.ArrivalFlightNumber, 
						TTI.DepartureDate,
						TTI.DepartureTime, 
						TTI.DepartureFlightNumber, 
						TVS.AuthorizationOfficer, 
						TAT.totalApplicationFees as Amount
					FROM TrnApplicantGroup TAG
						INNER JOIN TrnApplicationTrack TAT ON TAG.applicantGroupNumId = TAT.applicantGroupNumId
						INNER JOIN TrnApplicantPassport TAP ON TAT.passportId = TAP.passportId
						INNER JOIN TrnApplicantDetail TAD ON TAD.applicantDetailId = TAT.applicantDetailId
						LEFT JOIN TrnVisaStatus TVS ON TAT.applicationNumId = TVS.applicationNumId
						INNER JOIN TrnPayment PAY ON PAY.applicantGroupNumId = TAG.applicantGroupNumId
						INNER JOIN TrnTravelInformation TTI ON TTI.travelInformationId = TAT.travelInformationId
						INNER JOIN TrnVAF VAF ON VAF.vafId = TAT.vafId
						LEFT JOIN LstStatus MST ON MST.id = TAT.statusId
						LEFT JOIN MstNationality NAT ON NAT.id = TAP.NationalityId
						LEFT JOIN MstGender GEN ON GEN.id = TAP.GenderId
						LEFT JOIN MstAirport MAA ON MAA.id = TTI.ArrivalAirportId
						WHERE TAT.applicationNumId = @ApplicationNumId AND TAT.multitenancyId = @multitenancyId  AND TAT.createdBy = @userId
					END
					ELSE
						BEGIN
						SELECT 'Invalid Parameters' AS SqlOutput;
					END;
				END`;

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


module.exports.uploadEVOA = async (queryData, client) => {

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
	return commonUtility.extractSingleDataFromQueryOutput(output);
};


module.exports.getApplicantDetailsEvisa = async (data, client) => {

	const query = `select 
			TAP.givenName, 
			TAP.surName, 
			TAP.middleName,
			TAP.dateOfBirth,
			TAP.passportNumber,
			TAP.issueDate,
			TAP.expiryDate,
			MG.masterCode as 'Sex',
			MN.description as 'Nationality',
			TVS.visaIssueDate,
			TVS.visaExpiryDate,
			TVS.visaSticker
		from 
			TrnApplicantPassport TAP
			inner join TrnApplicationTrack TAT
			on TAP.passportId = TAT.passportID
			inner join TrnVisaStatus TVS
			on TAT.applicationNumId = TVS.applicationNumId
			inner join MstGender MG
			on TAP.genderId = MG.id
			inner join MstNationality MN
			on TAP.nationalityId = MN.id
		where TVS.visaNumber = @INPUT1`;

	const values = [
	  { key: "INPUT1", value: data.visaNumber }
	];

	return sqlProcess.executeQuery(query, values, client);
};
