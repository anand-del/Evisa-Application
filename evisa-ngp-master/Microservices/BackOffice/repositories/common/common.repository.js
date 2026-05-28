/**
 * @module RepositoryAccessories
 * @description Repository Accessories
 * @author KenySushant
 */
const sqlProcess = require("../../database_adapters/mssql/index");
const { commonUtility } = require("../../utility");

module.exports.executeQuery = async (query, values, client) => {
	const output = await sqlProcess.executeQuery(query, values, client);
	const recordsUpdated = commonUtility.extractRowsAffectedFromQueryOutput(
		output
	);

	if (!recordsUpdated) {
		throw new Error("Problem in updation");
	}

	return true;
};

module.exports.getProductConfig = async (multitenancyId, keyName, client) => {
	const query = ` SELECT keyValue, keyName, valueDataType FROM ProductConfiguration WHERE multitenancyId = @multitenancyId 
                     ${keyName ? "AND keyName = @keyName" : ""} `;

	const values = [
		{ key: "keyName", value: keyName },
		{ key: "multitenancyId", value: multitenancyId },
	];

	const data = await sqlProcess.executeQuery(query, values, client);

	return keyName
		? commonUtility.extractSingleDataFromQueryOutput(data)
		: commonUtility.extractDataFromQueryOutput(data);
};


module.exports.getEvisaApplicationSP = async (queryData, client) => {
	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "cultureCode", value: queryData.cultureCode },
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
	];
	const output = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_EvisaGet",
		values,
		client
	);

	return commonUtility.extractDataFromQueryOutput(output);
};

module.exports.getApplicationEvisaData = async (queryData, client) => {
	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "cultureCode", value: queryData.cultureCode },
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
	];

	const query = ` SELECT DISTINCT TAG.ApplicantGroupAlphId, TAT.applicationNumId, TAT.applicantName as FullName, TAT.WebRefNo, TAT.applicationAlphId, TTD.email, TTD.mobileNumber,

		LST.masterCode as statusName,
	
		TAP.GivenName, TAP.MiddleName, TAP.SurName, TAP.DateOfBirth, TAP.PassportNumber, TAP.IssueDate, TAP.ExpiryDate,
	
		PAY.TransactionDate, TAT.InwardNo,
	
		JSON_VALUE(NAT.displayName, '$.MultiLingual."' + @cultureCode + '"') AS Nationality,
	
		   JSON_VALUE(NAT1.displayName, '$.MultiLingual."' + @cultureCode + '"') AS PIssuedBy,
	
		TVS.VisaNumber, TAT.StatusId, TVS.visaExpiryDate, TVS.visaValidFrom, TVS.visaIssueDate, TVS.comments AS Remarks,TVS.visaSticker,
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
	
		AND PAY.isPaid = 1
	
		AND TAT.isActive = 1`;
	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.getVisaCategory = async (queryData, client) => {
	const values = [
	];
	let query = "select masterCode from lstvisacategory";

	const data = await sqlProcess.executeQuery(query, null, client);
	return commonUtility.extractDataFromQueryOutput(data);
};


module.exports.getApplicationEvisa = async (queryData, client) => {
	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "cultureCode", value: queryData.cultureCode },
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
	];
	let query="";
	if(client=="qat"){
		query = `BEGIN
			DECLARE @ApplicationNumId INT
			SELECT @ApplicationNumId = applicationNumId
			FROM TrnApplicationTrack TAT WITH (NOLOCK) INNER JOIN TrnApplicantGroup TAG WITH (NOLOCK)
			ON TAT.applicantGroupNumId = TAG.applicantGroupNumId
			WHERE TAT.applicationAlphId = @applicationAlphId AND TAT.multitenancyId = @multitenancyId AND TAG.multitenancyId = @multitenancyId
			IF @ApplicationNumId IS NOT NULL
			BEGIN
			SELECT DISTINCT TAG.applicantGroupAlphId, TAT.WebRefNo, TAT.applicationAlphId,
			JSON_VALUE(VAF.Others,'$.email') as Email,
			TAD.mobile,
			TAP.modifiedDateTime as Date,
			TAT.applicantName as FullName,
			JSON_VALUE(TAT.Others,'$.isQatarResident') as isQatarResident,
			JSON_VALUE(TAT.Others,'$.qatarId') as qatarId,
			JSON_VALUE(TAC.Others,'$.currentOccupation') as Occupation,
			JSON_VALUE(GEN.displayName, '$.MultiLingual."' + @CultureCode + '"') AS 'Gender',
			NAT.description as 'Nationality',
			TAP.DateOfBirth as DOB, TAP.PassportNumber as PPNumber, TAP.IssueDate as PPDOI, TAP.ExpiryDate as PPDOE,
			JSON_VALUE(TAP.Others,'$.passportIssuedBy') as PlaceOfIssue,
			JSON_VALUE(NAT.displayName, '$.MultiLingual."' + @CultureCode + '"') as PlaceOfBirth,
			JSON_VALUE(VAF.Others,'$.currentResidentialAAddressOne') as PermanentAddress,
			JSON_VALUE(VAF.Others,'$.qatarAddressLineOne') as AddressinQatar,
			JSON_VALUE(VAF.Others,'$.mobileNumber') as MobileNo,
			JSON_VALUE(VAF.Others,'$.mobileinQatar') as TelOffice,
			JSON_VALUE(TAP.Others,'$.passportIssuedBy') as PlaceOfApproval,
			JSON_VALUE(MPT.displayName, '$.MultiLingual."' + @CultureCode + '"') as 'PassportType',
			TAP.issuedate as DateOfApproval,
			format(SWITCHOFFSET(getDate(), '+03:00'), 'dd-MM-yyyy') AS TransactionDate,
			format(SWITCHOFFSET(getDate(), '+03:00'), 'HH:mm') AS TransactionTime,
			format(DATEADD(day, 3, getDate()),'dd-MM-yyyy') AS DueDate,
			PAY.pgBankTransactionId, TAT.InwardNo,
			TVS.VisaNumber, JSON_VALUE(MST.displayName, '$.BackOffice."' + @CultureCode + '"') AS 'statusName',
			TTI.ArrivalDate, TTI.ArrivalTime, TTI.ArrivalFlightNumber, TTI.DepartureDate,
			TTI.DepartureTime, TTI.DepartureFlightNumber, TVS.visaNumber, TVS.AuthorizationOfficer, TAT.totalApplicationFees as Amount,
			SER.deductAmount as DeductAmount
			FROM TrnApplicantGroup TAG
			INNER JOIN TrnApplicationTrack TAT ON TAG.applicantGroupNumId = TAT.applicantGroupNumId
			INNER JOIN TrnApplicantPassport TAP ON TAT.passportId = TAP.passportId
			INNER JOIN TrnAccommodation TAC ON TAT.accommodationId = TAC.accommodationId
			INNER JOIN TrnApplicantDetail TAD ON TAD.applicantDetailId = TAT.applicantDetailId
			LEFT JOIN TrnVisaStatus TVS ON TAT.applicationNumId = TVS.applicationNumId
			INNER JOIN TrnPayment PAY ON PAY.applicantGroupNumId = TAG.applicantGroupNumId
			INNER JOIN TrnTravelInformation TTI ON TTI.travelInformationId = TAT.travelInformationId
			INNER JOIN MstPassportType MPT on MPT.multitenancyId=TAT.multitenancyId
			INNER JOIN TrnVAF VAF ON VAF.vafId = TAT.vafId
			INNER JOIN LstService SER ON SER.multitenancyId = TAT.multitenancyId
			LEFT JOIN LstStatus MST ON MST.id = TAT.statusId
			LEFT JOIN MstNationality NAT ON NAT.id = JSON_VALUE(TAP.Others,'$.placeOfBirth')
			LEFT JOIN MstGender GEN ON GEN.id = TAP.GenderId
			WHERE TAT.applicationNumId = @ApplicationNumId and TAP.passportTypeId=MPT.id AND TAT.multitenancyId = @multitenancyId;

		END
		ELSE
			BEGIN
			SELECT 'Invalid Parameters' AS SqlOutput;
		END;
		END`;
		const data = await sqlProcess.executeQuery(query, values, client);
		return commonUtility.extractDataFromQueryOutput(data);//extractMultiDataFromQueryOutput
	}
	else{
		query = `BEGIN
					DECLARE @ApplicationNumId INT
					SELECT @ApplicationNumId = applicationNumId
					FROM TrnApplicationTrack TAT WITH (NOLOCK) INNER JOIN TrnApplicantGroup TAG WITH (NOLOCK)
					ON TAT.applicantGroupNumId = TAG.applicantGroupNumId
					WHERE TAT.applicationAlphId = @applicationAlphId AND TAT.multitenancyId = @multitenancyId AND TAG.multitenancyId = @multitenancyId
 					IF @ApplicationNumId IS NOT NULL
					BEGIN
					SELECT DISTINCT TAG.applicantGroupAlphId, TAT.WebRefNo, TAT.applicationAlphId, TAD.email, TAD.mobile,
					TAT.applicantName as FullName,
					JSON_VALUE(GEN.displayName, '$.MultiLingual."' + @CultureCode + '"') AS 'Gender',
					TAP.DateOfBirth as DOB, TAP.PassportNumber as PPNumber, TAP.IssueDate as PPDOI, TAP.ExpiryDate as PPDOE, PAY.TransactionDate, TAT.InwardNo,
					TVS.VisaNumber, JSON_VALUE(MET.displayName, '$.MultiLingual."' + @CultureCode + '"') AS 'numberOfEntries',
					JSON_VALUE(MPV.displayName, '$.MultiLingual."' + @CultureCode + '"') AS 'lengthOfStay',
					JSON_VALUE(MST.displayName, '$.BackOffice."' + @CultureCode + '"') AS 'statusName',
					JSON_VALUE(MAA.displayName, '$.MultiLingual."' + @CultureCode + '"') AS 'ArrivalAirport',
					TTI.ArrivalDate, TTI.ArrivalTime, TTI.ArrivalFlightNumber, TTI.DepartureDate,
					TTI.DepartureTime, TTI.DepartureFlightNumber, TVS.visaNumber, TVS.AuthorizationOfficer, TAT.totalApplicationFees as Amount
					FROM TrnApplicantGroup TAG
					INNER JOIN TrnApplicationTrack TAT ON TAG.applicantGroupNumId = TAT.applicantGroupNumId
					INNER JOIN TrnApplicantPassport TAP ON TAT.passportId = TAP.passportId
					INNER JOIN TrnApplicantDetail TAD ON TAD.applicantDetailId = TAT.applicantDetailId
					LEFT JOIN TrnVisaStatus TVS ON TAT.applicationNumId = TVS.applicationNumId
					INNER JOIN TrnPayment PAY ON PAY.applicantGroupNumId = TAG.applicantGroupNumId
					INNER JOIN TrnTravelInformation TTI ON TTI.travelInformationId = TAT.travelInformationId
					INNER JOIN TrnVAF VAF ON VAF.vafId = TAT.vafId
					INNER JOIN mstEntryType MET on  MET.id =  JSON_VALUE(VAF.others,'$.numberOfEntries') 
					LEFT JOIN mstPurposeOfVisit MPV on  MPV.id =  JSON_VALUE(VAF.others,'$.lengthOfStay') 
					LEFT JOIN LstStatus MST ON MST.id = TAT.statusId
					LEFT JOIN MstNationality NAT ON NAT.id = TAP.NationalityId
					LEFT JOIN MstGender GEN ON GEN.id = TAP.GenderId
					LEFT JOIN MstAirport MAA ON MAA.id = TTI.ArrivalAirportId
					WHERE TAT.applicationNumId = @ApplicationNumId AND TAT.multitenancyId = @multitenancyId
				END
				ELSE
					BEGIN
					SELECT 'Invalid Parameters' AS SqlOutput;
				END;
			END`;
		const data = await sqlProcess.executeQuery(query, values, client);
		return commonUtility.extractDataFromQueryOutput(data);

	}

};
module.exports.getDocuments = async (queryData, client) => {
	const query = `select JSON_VALUE(LDC.displayName, '$.MultiLingual."' + @cultureCode + '"') as documents
	from TrnApplicantDocument AD
	Inner JOIN LstDocument LDC ON AD.documentId = LDC.Id
	Inner JOIN TrnApplicationTrack TAT on TAT.applicationNumId=AD.applicationNumId
	where TAT.applicationAlphId = @applicationAlphId`;

	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "cultureCode", value: queryData.cultureCode },
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.uploadEVOA = async (data) => {
	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "fileContent", value: data.fileContent },
		{ key: "empId", value: data.employeeId },
		{ key: "fileName", value: data.filename },
		{ key: "extension", value: data.extension },
		{ key: "mimeType", value: data.mimetype },
	];

	const output = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_VisaDocumentAdd",
		values,
		data.client
	);

	return commonUtility.extractSqlOutputFromSPOutput(output);
};

module.exports.getMasterData = async (data) => {
	const query = `SELECT id, sequenceNumber 
  ${
	data.tableName !== "LstRoute" && data.tableName !== "LstRouteConfig"
		? " ,masterCode ,description, JSON_VALUE(displayName, '$.MultiLingual.\"' + @cultureCode + '\"') AS 'name'"
		: data.tableName === "LstRouteConfig"
			? ""
			: ", masterCode as name"
}
				 FROM ${data.tableName} WITH (NOLOCK)
				 WHERE multitenancyId =  @multitenancyId
				 ORDER BY sequenceNumber`;

	const values = [
		{ key: "cultureCode", value: data.cultureCode },
		{ key: "multitenancyId", value: data.multitenancyId },
	];

	const masterData = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractDataFromQueryOutput(masterData);
};

module.exports.getColumns = async (multitenancyId, tableName, client) => {
	const query = `SELECT COLUMN_NAME, DATA_TYPE, ICOL.IS_NULLABLE, CHARACTER_MAXIMUM_LENGTH,
              SCHEMA_NAME(pk_tab.schema_id) + '.' + pk_tab.name as PRIMARY_TABLE,
              CASE WHEN COLUMN_NAME = IDN.name THEN 1 ELSE 0 END AS IDENTITY_COLUMN
              FROM sys.tables TAB
              INNER JOIN sys.columns COL
              ON COL.object_id = TAB.object_id
              LEFT OUTER JOIN sys.foreign_key_columns FK_COLS
              ON FK_COLS.parent_object_id = TAB.object_id
              AND FK_COLS.parent_column_id = COL.column_id
              LEFT OUTER JOIN sys.tables PK_TAB
              ON PK_TAB.object_id = FK_COLS.referenced_object_id
              INNER JOIN INFORMATION_SCHEMA.COLUMNS ICOL
              ON object_id(ICOL.TABLE_NAME) = TAB.object_id AND COL.name = ICOL.COLUMN_NAME
              LEFT JOIN sys.identity_columns IDN
              ON OBJECT_NAME(IDN.object_id) = @TableName
              WHERE TAB.name = @TableName
              ORDER BY schema_name(tab.schema_id) + '.' + TAB.name,
              COL.column_id`;

	const values = [
		{ key: "multitenancyId", value: multitenancyId },
		{ key: "TableName", value: tableName },
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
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

module.exports.getMultitenancyId = async(client) => {
	const query = "SELECT Id FROM LstMultitenancy WHERE masterCode = @masterCode AND isActive = @isActive";

	const values = [
		{ key: "masterCode", value: client },
		{ key: "isActive", value: 1 }
	];

	const output = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(output)[0].Id;
};
