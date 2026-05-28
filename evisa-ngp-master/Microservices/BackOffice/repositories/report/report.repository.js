/**
 * @module ReportRepository
 * @description Respository for Report
 * @author KenySushant
 */
const sqlProcess = require("../../database_adapters/mssql/index");
const commonUtility = require("../../utility/common-utility_manager");
const { getMultitenancyId } = require("../common/index");

module.exports.getReport = async (data) => {

	const values = [
		{ key: "reportName", value: data.name },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "nationalityId", value: commonUtility.checkIfDataExists(data.nationalityId) ? data.nationalityId : null },
		{ key: "POS", value: commonUtility.checkIfDataExists(data.POS ) ? data.POS  : null },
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
			value: commonUtility.checkIfDataExists(data.fromDate) ? commonUtility.convertDateInUTC(data.fromDate + " 00:00:01.000")  : commonUtility.subtractDate(commonUtility.getCurrentDate(null), 3, "M")
		},
		{
			key: "toDate",
			value: commonUtility.checkIfDataExists(data.toDate) ? commonUtility.convertDateInUTC(data.toDate + " 23:59:59.000") : commonUtility.getCurrentDate(null)
		},
		{ key: "empId", value: data.employeeId },
		{ key: "downloadButtonFlag", value: data.downloadButtonFlag },
		{ key: "appraisalOfficer", value: data.appraisalId ? data.appraisalId : null }
	];

	const report = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_Reports",
		values,
		data.client
	);

	return commonUtility.extractDataFromSPOutput(report);
};

module.exports.getAppointmentReport = async (data) => {

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "nationalityId", value: commonUtility.checkIfDataExists(data.nationalityId) ? data.nationalityId : null },
		{ key: "visaCategoryId", value: commonUtility.checkIfDataExists(data.visaCategoryId) ? data.visaCategoryId : null },
		{ key: "visaTypeId", value: commonUtility.checkIfDataExists(data.visaTypeId) ? data.visaTypeId : null },
		{ key: "fromDate", value: commonUtility.checkIfDataExists(data.fromDate) ? data.fromDate : null },
		{ key: "toDate", value: commonUtility.checkIfDataExists(data.toDate) ? data.toDate : null },
		{ key: "webRefNo", value: commonUtility.checkIfDataExists(data.webRefNo) ? data.webRefNo : null },
		{ key: "cultureCode", value: commonUtility.checkIfDataExists(data.cultureCode) ? data.cultureCode : "en-US" },
		{ key: "downloadButtonFlag", value: commonUtility.checkIfDataExists(data.downloadButtonFlag) ? data.downloadButtonFlag : null },
		{ key: "visaStatusId", value: commonUtility.checkIfDataExists(data.visaStatusId) ? data.visaStatusId : null },
		{ key: "appraisalOfficer", value: commonUtility.checkIfDataExists(data.appraisalOfficer) ? data.appraisalOfficer : null },
		{ key: "empId", value: commonUtility.checkIfDataExists(data.empId) ? data.empId : null },
		{ key: "index", value: commonUtility.checkIfDataExists(data.index) ? Number(data.index) : null },
		{ key: "rowCount", value: commonUtility.checkIfDataExists(data.totalRecords) ? Number(data.totalRecords) : null }
	];

	const appointmentReport = data.client === "thai" ? "MAP_BackOffice_AppointmentReport_1" : "MAP_BackOffice_AppointmentReport";

	const report = await sqlProcess.executeStoredProcedure(
		appointmentReport,
		values,
		data.client
	);

	return commonUtility.extractDataFromSPOutput(report);
};
module.exports.getBiographicDetails = async (data) => {
	const values = [
		{ key: "webRefNo", value: commonUtility.checkIfDataExists(data.webRefNo) ? data.webRefNo : null },
	];

	const report = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_GetBiographicDetails",
		values,
		data.client
	);

	return commonUtility.extractDataFromSPOutput(report);
};
module.exports.getPaymentDownload = async (params, client) => {

	const query = `select tat.multitenancyId,tat.applicationAlphId ,tat.createdBy,tag.applicantGroupAlphId from trnApplicationTrack tat WITH (NOLOCK)
	inner join TrnApplicantGroup tag WITH (NOLOCK) on tag.applicantGroupNumId=tat.applicantGroupNumId
	where webRefNo=@webRefNo`;

	const values = [
		{ key: "webRefNo", value: params.webRefNo },

	];
	const dbResult = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(dbResult);
};

module.exports.getApplicantCultureCode = async (params, client) => {
	let query = "";
	let values =
		[
			{ key: "multitenancyId", value: params.multitenancyId }
		];
	if (params.applicationAlphId) {
		query = `SELECT LANG.masterCode 
                   FROM TrnApplicationTrackDetails TTD WITH (NOLOCK)
                   INNER JOIN MstLanguage LANG WITH (NOLOCK) ON LANG.id=TTD.languageId 
                   WHERE TTD.multitenancyId = @multitenancyId AND TTD.applicationAlphId=@applicationAlphId`;

		values.push({ key: "applicationAlphId", value: params.applicationAlphId });

	} else {
		query = `SELECT LANG.masterCode 
                   FROM TrnApplicationTrackDetails TTD WITH (NOLOCK)
                   INNER JOIN TrnApplicationTrack TAT WITH (NOLOCK) ON TAT.applicationNumId=TTD.applicationNumId
                   INNER JOIN TrnApplicantGroup TAG WITH (NOLOCK) ON TAG.applicantGroupNumId=TAT.applicantGroupNumId
                   INNER JOIN MstLanguage LANG WITH (NOLOCK) ON LANG.id=TTD.languageId 
                   WHERE TTD.multitenancyId = @multitenancyId AND TAG.applicantGroupAlphId=@applicantGroupAlphId AND isPrimary=@isPrimary`;

		values.push({ key: "applicantGroupAlphId", value: params.applicantGroupAlphId });
		values.push({ key: "isPrimary", value: 1 });
	}


	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractSingleDataFromQueryOutput(data);
};

module.exports.getEmailData = async (params, client) => {

	let query="";
	if (client == "qat") {
		query = `SELECT TAT.applicationAlphId, CUR.masterCode AS currencyCode, TAT.applicantName, TAT.InwardNo, USM.email,
		TAT.isPrimary, TAT.sequenceNumber, TAP.passportNumber, TAT.NationalityId AS nationality,TAT.routeId,
		NULL as stampingAddress,
		NULL as stampingLocation,
		JSON_VALUE(NAT.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'nationalityName',
		JSON_VALUE(NAT2.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'countryOfApplication',
		JSON_VALUE(NAT3.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'mission',
		TAP.dateOfBirth, TAP.permanentAddress, TAS.serviceId, SER.masterCode AS serviceCode,
		JSON_VALUE(SER.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'serviceName',
		TAS.serviceFeesWithoutTax, TAS.serviceFeesWithTax, TAS.adultFees, TAS.currencyId,
		JSON_VALUE(CUR.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'currencyName',TAX.taxId,
		JSON_VALUE(MTX.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'taxName',
		TAX.taxAmount, TAT.inwardNo, TAT.webRefNo,TAT.paymentReceiptRefNumber, 
		format(SWITCHOFFSET(PAY.TransactionDate, '+03:00'), 'dd-MM-yyyy') AS transactionDate,
		format(SWITCHOFFSET(PAY.TransactionDate, '+03:00'), 'HH:mm') AS transactionTime,
		PAY.amount,PAY.pgBankTransactionId,TAT.totalApplicationFees,
		JSON_VALUE(CAT.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'visaCategoryName',
		JSON_VALUE(TYP.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'visaTypeName',
		PC.keyValue as staticBaseUrl,
		ISNULL(JSON_VALUE(VAF.others, '$.currentResidentialAAddressOne'),ISNULL(JSON_VALUE(VAF.others, '$.qatarAddressLineOne'),'')) + ' ' + ISNULL(JSON_VALUE(VAF.others, '$.currentResidentialAAddressTwo'),ISNULL(JSON_VALUE(VAF.others, '$.qatarAddressLineTwo'),'')) AS 'NerPermanentAddress'		FROM UserMaster USM WITH (NOLOCK)
		INNER JOIN TrnApplicantGroup TAG WITH (NOLOCK) ON USM.userId = TAG.userId AND TAG.multitenancyId = @multitenancyId
		INNER JOIN TrnApplicationTrack TAT WITH (NOLOCK) ON TAG.applicantGroupNumId = TAT.applicantGroupNumId AND TAT.multitenancyId = @multitenancyId
		INNER JOIN TrnVAF VAF ON VAF.vafId = TAT.vafId
		INNER JOIN TrnPayment PAY WITH (NOLOCK) ON PAY.applicantgroupNumId = TAT.applicantgroupNumId
		INNER JOIN TrnApplicantPassport TAP ON TAP.passportId = TAT.passportId
		INNER JOIN TrnApplicationServices TAS ON TAS.applicationNumId = TAT.applicationNumId
		INNER JOIN TrnAccommodation TAC ON TAC.accommodationId = TAT.accommodationId
		LEFT JOIN TrnApplicationServicesTax TAX ON TAX.applicationNumId = TAT.applicationNumId AND TAX.serviceId = TAS.serviceId	
		INNER JOIN MstNationality NAT ON NAT.id = TAT.nationalityId
		INNER JOIN MstNationality NAT2 ON NAT2.id = TAT.residencyId
		INNER JOIN LstService SER WITH (NOLOCK) ON SER.id = TAS.serviceId
		LEFT JOIN LstTax MTX ON MTX.id = TAX.taxid
		INNER JOIN MstCurrency CUR ON CUR.id = TAS.currencyId
		INNER JOIN LstVisaCategory CAT ON CAT.id = TAT.visaCategoryId
		INNER JOIN LstVisaType TYP ON TYP.id = TAT.visaTypeId
		INNER JOIN LstRoute RTE ON RTE.id = TAT.routeId
		INNER JOIN ProductConfiguration	PC ON PC.multitenancyId=TAT.multitenancyId
		INNER JOIN MstNationality NAT3 ON NAT3.id = RTE.travellingTo
		WHERE TAG.applicantGroupAlphId = @applicantGroupAlphId AND TAG.UserId = @userId
		AND PC.keyName='static_base_url'
		AND TAT.isActive = @isActive
		ORDER BY TAT.isPrimary DESC, TAT.sequenceNumber`;
	} else {
		query = `SELECT TAT.applicationAlphId, CUR.masterCode AS currencyCode, TAT.applicantName, TAT.InwardNo, USM.email,
	TAT.isPrimary, TAT.sequenceNumber, TAP.passportNumber, TAT.NationalityId AS nationality,TAT.routeId,
	(select Address  from lstStampingAddress where StampinglocationId in(JSON_VALUE(TAT.others,'$."stampingLocation"'))) as stampingAddress,
	(select JSON_VALUE(displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'displayName'  from lstStampingLocation where Id in(JSON_VALUE(TAT.others,'$.stampingLocation'))) as stampingLocation,
	JSON_VALUE(NAT.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'nationalityName',
	JSON_VALUE(NAT2.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'countryOfApplication',
	JSON_VALUE(NAT3.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'mission',
	TAP.dateOfBirth, TAP.permanentAddress, TAS.serviceId, SER.masterCode AS serviceCode,
	JSON_VALUE(SER.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'serviceName',
	TAS.serviceFeesWithoutTax, TAS.serviceFeesWithTax, TAS.adultFees, TAS.currencyId,
	JSON_VALUE(CUR.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'currencyName',
	TAX.taxId,
	JSON_VALUE(MTX.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'taxName',
	TAX.taxAmount, TAT.inwardNo, TAT.webRefNo, PAY.transactionDate, PAY.amount,TAT.totalApplicationFees,
	JSON_VALUE(CAT.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'visaCategoryName',
	JSON_VALUE(TYP.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'visaTypeName',
	JSON_VALUE(TAC.others, '$.residentialAddressLineOne') + ' ' + JSON_VALUE(TAC.others, '$.residentialAddressLineTwo') AS 'NerPermanentAddress'
	FROM UserMaster USM WITH (NOLOCK)
	INNER JOIN TrnApplicantGroup TAG WITH (NOLOCK) ON USM.userId = TAG.userId AND TAG.multitenancyId = @multitenancyId
	INNER JOIN TrnApplicationTrack TAT WITH (NOLOCK) ON TAG.applicantGroupNumId = TAT.applicantGroupNumId AND TAT.multitenancyId = @multitenancyId
	INNER JOIN TrnPayment PAY WITH (NOLOCK) ON PAY.applicantgroupNumId = TAT.applicantgroupNumId
	INNER JOIN TrnApplicantPassport TAP WITH (NOLOCK) ON TAP.passportId = TAT.passportId
	INNER JOIN TrnApplicationServices TAS WITH (NOLOCK) ON TAS.applicationNumId = TAT.applicationNumId
	INNER JOIN TrnAccommodation TAC WITH (NOLOCK) ON TAC.accommodationId = TAT.accommodationId
	LEFT JOIN TrnApplicationServicesTax TAX WITH (NOLOCK) ON TAX.applicationNumId = TAT.applicationNumId AND TAX.serviceId = TAS.serviceId	
	INNER JOIN MstNationality NAT WITH (NOLOCK) ON NAT.id = TAT.nationalityId
	INNER JOIN MstNationality NAT2 WITH (NOLOCK) ON NAT2.id = TAT.residencyId
	INNER JOIN LstService SER WITH (NOLOCK) ON SER.id = TAS.serviceId
	LEFT JOIN LstTax MTX WITH (NOLOCK) ON MTX.id = TAX.taxid
	INNER JOIN MstCurrency CUR WITH (NOLOCK) ON CUR.id = TAS.currencyId
	INNER JOIN LstVisaCategory CAT WITH (NOLOCK) ON CAT.id = TAT.visaCategoryId
	INNER JOIN LstVisaType TYP WITH (NOLOCK) ON TYP.id = TAT.visaTypeId
	INNER JOIN LstRoute RTE WITH (NOLOCK) ON RTE.id = TAT.routeId
	INNER JOIN MstNationality NAT3 WITH (NOLOCK) ON NAT3.id = RTE.travellingTo
	WHERE TAG.applicantGroupAlphId = @applicantGroupAlphId AND TAG.UserId = @userId
	 AND TAT.isActive = @isActive
	ORDER BY TAT.isPrimary DESC, TAT.sequenceNumber`;
	}
	const values = [
		{ key: "applicantGroupAlphId", value: params.applicantGroupAlphId },
		{ key: "multitenancyId", value: params.multitenancyId },
		{ key: "isActive", value: 1 },
		{ key: "userId", value: params.userId },
		{ key: "cultureCode", value: params.cultureCode },
	];
	const dbResult = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(dbResult);
};

module.exports.getEmailTemplate = async (queryData, client) => {
	const query = `SELECT id, masterCode, body, attachmentPath, languageCode
                FROM LstEmailTemplates WITH (NOLOCK)
                WHERE multitenancyId =  @multitenancyId AND cultureCode=@cultureCode AND isActive = @isActive AND masterCode=@masterCode`;

	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "isActive", value: 1 },
		{ key: "cultureCode", value: queryData.cultureCode },
		{ key: "masterCode", value: queryData.templateName },
	];
	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};
