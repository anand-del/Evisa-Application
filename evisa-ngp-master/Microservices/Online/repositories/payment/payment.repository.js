/* eslint-disable no-unused-vars */ // TODO remove this line once done with devlopment
/**
 * @module PaymentRepository
 * @description Repository for Payment
 * @author Kanchan
 */

const sqlProcess = require("./../../database_adapters/mssql/index");
const commonUtility = require("../../utility/common-utility_manager");

let stringBuilder = require("string-builder");

const payment = module.exports;


payment.getPrePayment = async (params, client) => {

	const query = `
	SELECT * FROM (
	SELECT TAT.webRefNo, TAT.visaCategoryId,TAT.visaTypeId,TAT.applicationAlphId,TAT.sequenceNumber, TAT.applicantName AS applicantName, 
	TAP.givenName, TAP.middleName, TAP.surName, TAP.passportNumber,USM.travelAgentId,
	JSON_VALUE(TAT.others,'$.isVisaExpressOrEmergency') as isVisaExpressOrEmergency,
	(select JSON_VALUE(displayname, '$.MultiLingual."' + @cultureCode + '"') AS 'displayName'  from LstVisaCategory where Id in(JSON_VALUE(TAT.others,'$.visaDuration'))) as visaDuration,
	TTI.departureDate,TTI.arrivalDate, TAG.applicantGroupAlphId, MRC.serviceId, MRC.currencyId,
	JSON_VALUE(MSC.displayName, '$.MultiLingual."' + @cultureCode + '"') AS  currencyName,
	MSC.masterCode, SER.masterCode AS serviceCode, 
	JSON_VALUE(SER.displayName, '$.MultiLingual."' + @cultureCode + '"') AS serviceName,
	SER.description AS serviceDescription,  MRC.adultfees, MRC.childfees, MRC.infantfees,
	CASE WHEN TAS.serviceId = MRC.serviceId THEN 1 ELSE 0 END userSelectedService,  MRC.isMandatory,
	RCT.taxId, JSON_VALUE(TAX.displayName, '$.MultiLingual."' + @cultureCode + '"') AS taxName,
	ISNULL(RCT.taxAmount,0) as taxAmount, RCT.taxPercentage, USM.email, SER.isPriority AS serviceIsPriority, TAT.isPriority AS appIsPriority,
	JSON_VALUE(CAT.displayName, '$.MultiLingual."' + @cultureCode + '"') visaCategoryName,
	JSON_VALUE(TYP.displayName, '$.MultiLingual."' + @cultureCode + '"') visaTypeName, isPrimary
	FROM UserMaster USM WITH(NOLOCK)
	INNER JOIN TrnApplicantGroup TAG WITH(NOLOCK) ON USM.userId = TAG.userId AND TAG.applicantGroupAlphId = @applicantGroupAlphId
	INNER JOIN TrnApplicationTrack TAT ON TAG.applicantGroupNumId = TAT.applicantGroupNumId
	INNER JOIN TrnApplicantPassport TAP ON TAP.passportId=TAT.passportId
	INNER JOIN TrnTravelInformation TTI ON TTI.travelInformationId=TAT.travelInformationId
	RIGHT JOIN LstRouteConfig MRC WITH(NOLOCK) ON  TAT.routeId = MRC.routeId AND TAT.visaCategoryId = MRC.visaCategoryId AND TAT.visaTypeId = MRC.visaTypeId
	LEFT JOIN TrnApplicationServices TAS ON TAS.applicationNumId=TAT.applicationNumId AND MRC.serviceId = TAS.serviceId
	INNER JOIN LstService SER WITH(NOLOCK) ON SER.id = MRC.serviceId
	INNER JOIN MstCurrency MSC WITH(NOLOCK) ON MSC.id = MRC.currencyId
	LEFT JOIN LstRouteConfigTax RCT WITH(NOLOCK) ON MRC.id = RCT.routeConfigId
	LEFT JOIN LstTax TAX WITH(NOLOCK) ON TAX.id = RCT.taxId
	INNER JOIN LstVisaCategory CAT ON CAT.id = TAT.visaCategoryId
	INNER JOIN LstVisaType TYP ON TYP.id = TAT.visaTypeId
	WHERE  TAT.multitenancyId = @multitenancyId
	AND TAG.userId = @userId
	AND TAT.isActive = @isActive
	AND MSC.isActive = @isActive
	${ params.isIncludeFee == "1" ? " AND SER.isInclude = 1 OR SER.isActive = @isActive" : "AND SER.isActive = @isActive" }



	UNION



SELECT TAT.webRefNo, TAT.visaCategoryId,TAT.visaTypeId,TAT.applicationAlphId,TAT.sequenceNumber, TAT.applicantName AS applicantName, 
	TAP.givenName, TAP.middleName, TAP.surName, TAP.passportNumber,USM.travelAgentId,
	JSON_VALUE(TAT.others,'$.isVisaExpressOrEmergency') as isVisaExpressOrEmergency,
	(select JSON_VALUE(displayname, '$.MultiLingual."' + @cultureCode + '"') AS 'displayName'  from LstVisaCategory where Id in(JSON_VALUE(TAT.others,'$.visaDuration'))) as visaDuration,
	TTI.departureDate,TTI.arrivalDate, TAG.applicantGroupAlphId, MRC.serviceId, MRC.currencyId,
	JSON_VALUE(MSC.displayName, '$.MultiLingual."' + @cultureCode + '"') AS  currencyName,
	MSC.masterCode, SER.masterCode AS serviceCode, 
	JSON_VALUE(SER.displayName, '$.MultiLingual."' + @cultureCode + '"') AS serviceName,
	SER.description AS serviceDescription,  MRC.adultfees, MRC.childfees, MRC.infantfees,
	CASE WHEN TAS.serviceId = MRC.serviceId THEN 1 ELSE 0 END userSelectedService,  MRC.isMandatory,
	RCT.taxId, JSON_VALUE(TAX.displayName, '$.MultiLingual."' + @cultureCode + '"') AS taxName,
	ISNULL(RCT.taxAmount,0) as taxAmount, RCT.taxPercentage, USM.email, SER.isPriority AS serviceIsPriority, TAT.isPriority AS appIsPriority,
	JSON_VALUE(CAT.displayName, '$.MultiLingual."' + @cultureCode + '"') visaCategoryName,
	JSON_VALUE(TYP.displayName, '$.MultiLingual."' + @cultureCode + '"') visaTypeName, isPrimary
	FROM UserMaster USM WITH(NOLOCK)
	INNER JOIN TrnApplicantGroup TAG WITH(NOLOCK) ON USM.userId = TAG.userId AND TAG.applicantGroupAlphId = @applicantGroupAlphId
	INNER JOIN TrnApplicationTrack TAT ON TAG.applicantGroupNumId = TAT.applicantGroupNumId
	INNER JOIN TrnApplicantPassport TAP ON TAP.passportId=TAT.passportId
	INNER JOIN TrnTravelInformation TTI ON TTI.travelInformationId=TAT.travelInformationId
	RIGHT JOIN LstRouteConfig MRC WITH(NOLOCK) ON   MRC.ServiceId in (select id from Lstservice where mastercode='EXPRESS_FEE')
	LEFT JOIN TrnApplicationServices TAS ON TAS.applicationNumId=TAT.applicationNumId AND MRC.serviceId = TAS.serviceId
	INNER JOIN LstService SER WITH(NOLOCK) ON SER.id = MRC.serviceId
	INNER JOIN MstCurrency MSC WITH(NOLOCK) ON MSC.id = MRC.currencyId
	LEFT JOIN LstRouteConfigTax RCT WITH(NOLOCK) ON MRC.id = RCT.routeConfigId
	LEFT JOIN LstTax TAX WITH(NOLOCK) ON TAX.id = RCT.taxId
	INNER JOIN LstVisaCategory CAT ON CAT.id = TAT.visaCategoryId
	INNER JOIN LstVisaType TYP ON TYP.id = TAT.visaTypeId
	WHERE  TAT.multitenancyId = @multitenancyId
	AND TAG.userId = @userId
	AND TAT.isActive = @isActive
	AND MSC.isActive = @isActive
	AND JSON_VALUE(TAT.Others,'$.isVisaExpressOrEmergency') = 1
	)Q ORDER BY isPrimary desc, sequenceNumber
`;

	const values = [
		{ key: "applicantGroupAlphId", value: params.applicantGroupAlphId },
		{ key: "multitenancyId", value: params.multitenancyId },
		{ key: "userId", value: params.userId },
		{ key: "cultureCode", value: params.cultureCode },
		{ key: "isActive", value: 1 },

	];
	const dbResult = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(dbResult);
};


payment.getPostPayment = async (params, client) => {
	const query = `SELECT PAY.pGBankTransactionId AS transactionId, PAY.amount, TAT.webRefNo, 
					JSON_VALUE(CUR.displayName, '$.MultiLingual."' + @cultureCode + '"')  AS currencyCode
					FROM TrnPayment PAY
					INNER JOIN TrnApplicantGroup TAG ON PAY.applicantGroupNumId = TAG.applicantGroupNumId
					INNER JOIN TrnApplicationTrack TAT ON TAT.applicantGroupNumId = TAG.applicantGroupNumId AND TAT.isPrimary = @isPrimary
					INNER JOIN MstCurrency CUR ON CUR.id = PAY.currencyId
					WHERE TAG.applicantGroupAlphId = @applicantGroupAlphId
					AND TAT.multitenancyId = @multitenancyId
					AND TAG.UserId = @userId
					AND PAY.IsPaid = @isPaid`;

	const values = [
		{ key: "applicantGroupAlphId", value: params.applicantGroupAlphId },
		{ key: "multitenancyId", value: params.multitenancyId },
		{ key: "userId", value: params.userId },
		{ key: "cultureCode", value: params.cultureCode },
		{ key: "isPaid", value: 1 },
		{ key: "isPrimary", value: 1 },

	];
	const dbResult = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractSingleDataFromQueryOutput(dbResult);
};


payment.getPaymentByCondition = async (params, client) => {

	let strBuilder = new stringBuilder();

	strBuilder.append(`SELECT PAY.orderId, PAY.isPaid, TAG.applicantGroupAlphId, PAY.transactionDate, PAY.amount, PAY.pGBankTransactionId, TAT.webRefNo, TAG.userId
					FROM TrnPayment PAY
					INNER JOIN TrnApplicantGroup TAG ON TAG.applicantGroupNumId = PAY.applicantGroupNumId
					INNER JOIN TrnApplicationTrack TAT ON TAT.applicantGroupNumId = PAY.applicantGroupNumId
					WHERE TAG.multitenancyId = @multitenancyId
					AND TAT.isPrimary = @isPrimary`);

	const values = [
		{ key: "multitenancyId", value: params.multitenancyId },
		{ key: "isPrimary", value: 1 },
	];

	if (params.applicantGroupAlphId) {
		strBuilder.append(" AND TAG.applicantGroupAlphId = @applicantGroupAlphId");
		values.push({ key: "applicantGroupAlphId", value: params.applicantGroupAlphId });
	}
	if (params.userId) {
		strBuilder.append(" AND TAG.userId = @userId");
		values.push({ key: "userId", value: params.userId });
	}
	if (params.webRefNo) {
		strBuilder.append(" AND TAT.webRefNo = @webRefNo");
		values.push({ key: "webRefNo", value: params.webRefNo });
	}

	if (params.orderId) {
		strBuilder.append(" AND PAY.orderId = @orderId");
		values.push({ key: "orderId", value: params.orderId });
	}
	const dbResult = await sqlProcess.executeQuery(strBuilder.toString(), values, client);

	return commonUtility.extractDataFromQueryOutput(dbResult);
};

payment.getApplicationsAlphIds = async (params, client) => {

	const query = `SELECT  TAT.applicationAlphId, TAT.webRefNo
					FROM TrnApplicationTrack TAT WITH (NOLOCK)
					INNER JOIN TrnApplicantGroup TAG WITH (NOLOCK) ON TAG.applicantGroupNumId = TAT.applicantGroupNumId
					WHERE TAG.applicantGroupAlphId = @applicantGroupAlphId
					AND TAG.userId = @userId
					AND TAT.multitenancyId = @multitenancyId`;

	const values = [
		{ key: "applicantGroupAlphId", value: params.applicantGroupAlphId },
		{ key: "multitenancyId", value: params.multitenancyId },
		{ key: "userId", value: params.userId },
	];
	const dbResult = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(dbResult);
};


payment.insertUpdatePayment = async (params) => {
	let values = [
		{ key: "multitenancyId", value: params.multitenancyId },
		{ key: "userId", value: params.userId },
		{ key: "applicantGroupAlphId", value: params.applicantGroupAlphId },
		{ key: "orderId", value: params.orderId },
		{ key: "paymentGatewayId", value: params.paymentGatewayId },
		{ key: "transactionDate", value: params.transactionDate },
		{ key: "transactionAmount", value: params.transactionAmount },
		{ key: "currencyId", value: params.currencyId },
		{ key: "modeOfPayment", value: params.modeOfPayment },
		{ key: "jsonData", value: JSON.stringify(params.jsonData) },
		{ key: "paymentRequest", value: JSON.stringify(params.paymentRequest) },
		{ key: "isPrivacyAccepted", value: params.isPrivacyAccepted },
		{ key: "cultureCode", value: params.cultureCode }
	];
	if (params.paymentRefNumber) {
		values.push({ key: "paymentRefNumber", value: params.paymentRefNumber });
	}
	const dbResult = await sqlProcess.executeStoredProcedure(
		"PROC_Online_PaymentInitiate",
		values,
		params.client
	);

	return commonUtility.extractSingleDataFromQueryOutput(dbResult);
};

payment.insertTrnPaymentLog = async (params) => {

	const query = `INSERT INTO TrnPaymentLog(orderId,request,response,createdBy,createdDateTime) 
    VALUES ( @orderId, @request, @response, @createdBy,@createdDateTime ) `;

	const values = [
		{ key: "orderId", value: params.orderId },
		{ key: "request", value: params.request },
		{ key: "response", value: params.response },
		{ key: "createdBy", value: params.createdBy },
		{ key: "createdDateTime", value: params.createdDateTime },
	];
	const dbResult = await sqlProcess.executeQuery(query, values, params.client);

	return commonUtility.extractDataFromQueryOutput(dbResult);
};

payment.saveServerToServerCall = async (params) => {
	const values = [
		{ key: "multitenancyId", value: params.multitenancyId },
		{ key: "userId", value: params.userId },
		{ key: "applicantGroupAlphId", value: params.applicantGroupAlphId },
		{ key: "applicationAlphIds", value: params.applicationAlphIds },
		{ key: "orderId", value: params.orderId },
		{ key: "pgBankTransactionId", value: params.pgBankTransactionId },
		{ key: "transactionDate", value: params.transactionDate },
		{ key: "bankResult", value: params.bankResult }
	];

	const dbResult = await sqlProcess.executeStoredProcedure(
		"PROC_Online_PaymentSuccessUPD",
		values,
		params.client
	);
	return commonUtility.extractSingleDataFromQueryOutput(dbResult);
};

payment.getEmailData = async (params, client) => {

	let query="";
	if(client=="qat"){
		query =`SELECT TAT.applicationAlphId, CUR.masterCode AS currencyCode, TAT.applicantName, TAT.InwardNo, USM.email,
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
	}else{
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
		INNER JOIN MstNationality NAT3 ON NAT3.id = RTE.travellingTo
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


payment.updateAddress = async (params, client) => {
	const query = `BEGIN
				   DECLARE @AddressId INT
				   SELECT @AddressId = PAY.addressId
				   FROM TrnApplicantGroup TAG INNER JOIN TrnPayment PAY
				   ON TAG.applicantGroupNumId = PAY.applicantGroupNumId
				   WHERE TAG.multitenancyId = @multitenancyId AND TAG.applicantGroupAlphId = @applicantGroupAlphId AND TAG.userId = @userId
				   UPDATE TrnAddress
				   SET countryName = @countryName,
					  stateName = @stateName,
					  cityName = @cityName,
					  districtName = @districtName,
					  subDistrictName = @subDistrictName,
					   postalCode = @postalCode,
					  streetAddress = @streetAddress,
					  contactNumber = @contactNumber,
					  email = @email,
					  modifiedBy = @userId,
					  modifiedDateTime = GETDATE()
				   WHERE addressId = @AddressId AND createdBy = @userId
				END`;
	const values = [
		{ key: "countryName", value: params.countryName },
		{ key: "stateName", value: params.stateName },
		{ key: "cityName", value: params.cityName },
		{ key: "districtName", value: params.districtName },
		{ key: "subDistrictName", value: params.subDistrictName },
		{ key: "postalCode", value: params.postalCode },
		{ key: "streetAddress", value: params.streetAddress },
		{ key: "contactNumber", value: params.contactNumber },
		{ key: "email", value: params.email },
		{ key: "applicantGroupAlphId", value: params.applicantGroupAlphId },
		{ key: "userId", value: params.userId },
		{ key: "multitenancyId", value: params.multitenancyId },
	];
	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};


payment.validation = async (params, client) => {
	const values = [
		{ key: "multitenancyId", value: params.multitenancyId },
		{ key: "userId", value: params.userId },
		{ key: "applicantGroupAlphId", value: params.applicantGroupAlphId },
	];
	const dbResult = await sqlProcess.executeStoredProcedure(
		"PROC_Online_PrePaymentChecks",
		values,
		client
	);
	return commonUtility.extractDataFromQueryOutput(dbResult);
};

payment.getRouteFees = async (params, client) => {
	const query = `SELECT JSON_VALUE(SER.displayName,'$.MultiLingual."' + @cultureCode + '"') AS serviceName,
					LRC.adultFees AS serviceFee,
					JSON_VALUE(TAX.displayName,'$.MultiLingual."' + @cultureCode + '"') AS taxName,
					RCT.taxAmount, RCT.taxPercentage,
					JSON_VALUE(CUR.displayName,'$.MultiLingual."' + @cultureCode + '"') AS currencyName
					FROM LstRoute RTE
					INNER JOIN LstRouteConfig LRC ON RTE.id = LRC.routeId
					LEFT JOIN LstRouteConfigTax RCT ON LRC.id = RCT.routeConfigId
					INNER JOIN LstService SER ON SER.id = LRC.serviceId
					LEFT JOIN LstTax TAX ON TAX.id = RCT.taxId
					INNER JOIN MstCurrency CUR ON LRC.currencyId = CUR.id
					WHERE routeId = @routeId AND visaCategoryId = @visaCategoryId 
					AND visaTypeId = @visaTypeId AND RTE.multitenancyId = @multitenancyId  AND LRC.isMandatory=@isMandatory`;

	const values = [
		{ key: "multitenancyId", value: params.multitenancyId },
		{ key: "visaCategoryId", value: params.visaCategoryId },
		{ key: "visaTypeId", value: params.visaTypeId },
		{ key: "isMandatory", value: 1 },
		{ key: "cultureCode", value: params.cultureCode },
		{ key: "routeId", value: params.routeId },
	];
	const dbResult = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(dbResult);
};

payment.getOpsEmail = async (params, client) => {
	const query = `SELECT EMP.Email
	FROM EmpMaster EMP
	INNER JOIN EmpRole EMR ON EMR.id=EMP.roleId AND EMR.masterCode=@masterCode
	INNER JOIN EmpRouteMap ERM ON ERM.empId=EMP.empId
	where ERM.routeId=@routeId AND EMP.multitenancyId = @multitenancyId`;
	const values = [{ key: "multitenancyId", value: params.multitenancyId },
		{ key: "routeId", value: params.routeId },
		{ key: "masterCode", value: "OCSupervisor" }];
	const dbResult = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(dbResult);
};
