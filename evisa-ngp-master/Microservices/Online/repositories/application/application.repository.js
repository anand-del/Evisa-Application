/**
 * @module ApplicationRepository
 * @description Respository for User Application
 * @author KenySushant
 */
const stringBuilder = require("string-builder");

const sqlProcess = require("../../database_adapters/mssql/index");
const { commonUtility } = require("./../../utility");

/**
 * Submit eligibility
 * @param {object} queryData queryData object
 * @param {String} client Client name
 * @returns {Object} Submit eligibility Details
 */
module.exports.eligibility = async (queryData, client) => {
	try{
		const values = [
			{ key: "applicantGroupAlphId", value: queryData.applicantGroupAlphId },
			{ key: "applicationAlphId", value: queryData.applicationAlphId },
			{ key: "multitenancyId", value: queryData.multitenancyId },
			{ key: "userId", value: queryData.userId },
			{ key: "residencyId", value: queryData.residencyId },
			{ key: "routeId", value: queryData.routeId },
			{ key: "visaCategoryId", value: queryData.visaCategoryId },
			{ key: "visaTypeId", value: queryData.visaTypeId },
			{ key: "cultureCode", value: queryData.cultureCode },
			{ key: "isDraftFlag", value: queryData.isDraft },
			{ key: "nextStatusName", value: queryData.stage },
			{ key: "nationalityId", value: queryData.nationalityId },
			{ key: "posLocation", value: queryData.posLocation },
			{ key: "email", value: queryData.email },
			{ key: "mobileNumber", value: queryData.mobileNumber },
			{ key: "nationalityISDcode", value: queryData.countryCode },
			{ key: "documentIdentifierId", value: queryData.documentIdentifierId },
			{ key: "groupMFAKey", value: queryData.groupMFAKey },
			{ key: "applicationMFAKey", value: queryData.applicationMFAKey },
			{ key: "vacName", value: queryData.vacName ? queryData.vacName : null },
			{ key: "others", value: JSON.stringify(queryData.others) },
			{ key: "isAirwayCustomer", value: queryData.isAirwayCustomer ? queryData.isAirwayCustomer : "false" },

		];

		const data = await sqlProcess.executeStoredProcedure(
			"PROC_Online_IsEligible",
			values,
			client
		);
		return commonUtility.extractSingleDataFromQueryOutput(data);
	}
	catch(err){
		console.log("err",err);
		return;
	}
};
module.exports.EndorsementEligibility = async (queryData, client,status) => {
	const values = [
		{ key: "endorsementCode", value: queryData.endorsement_code },
		{ key: "passportNumber", value: queryData.passport_number },
		{ key: "visaRequestType", value: queryData.visa_request_type? queryData.visa_request_type:"" },
		{ key: "userId", value: queryData.userId },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "visaCategoryId", value: queryData.visaCategoryId? queryData.visaCategoryId:"" },
		{ key: "visaTypeId", value: queryData.visaTypeId? queryData.visaTypeId:"" },
		{ key: "cultureCode", value: queryData.cultureCode },
		{ key: "nationalityId", value: queryData.nationalityId? queryData.nationalityId:"" },
		{ key: "email", value: queryData.email? queryData.email:"" },
		{ key: "mobileNumber", value: queryData.mobileNumber? queryData.mobileNumber:"" },
		{ key: "status", value: status },
	];

	const data = await sqlProcess.executeStoredProcedure(
		"PROC_Online_EndorsementEligibilityAdd",
		values,
		client
	);
	return commonUtility.extractSingleDataFromQueryOutput(data);
};
/**
 * Get application details
 * @param {object} queryData queryData object
 * @param {String} client Client name
 * @returns {Object} Submit group Details
 */
module.exports.getApplicationDetails = async (queryData, client) => {
	const query = `SELECT TAT.applicationAlphId,TAT.routeId,TAT.applicationMFAKey,TAT.visaCategoryId,TAT.visaTypeId, TAT.residencyId, TAT.nationalityId, TAT.posLocation, TDL.email, TDL.nationalityISDCode, TDL.mobileNumber, TAG.groupMFAKey, RTE.travellingTo as destinationId, TAT.others 
				   FROM TrnApplicationTrack TAT
				   INNER JOIN TrnApplicantGroup TAG ON TAG.applicantGroupNumId = TAT.applicantGroupNumId
				   INNER JOIN TrnApplicationTrackDetails TDL ON TDL.applicationNumId = TAT.applicationNumId
				   INNER JOIN LstRoute RTE ON RTE.id = TAT.routeId
				   WHERE TAT.multitenancyId = @multitenancyId
				   AND TAT.applicationAlphId = @applicationAlphId
				   AND TAG.applicantGroupAlphId = @applicantGroupAlphId
				   AND TAG.userId = @userId`;

	const values = [
		{ key: "applicantGroupAlphId", value: queryData.applicantGroupAlphId },
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "userId", value: queryData.userId },
	];

	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractSingleDataFromQueryOutput(data);
};

module.exports.bookAppointment = async (queryData, client) => {
	const values = [
		{ key: "applicationAlphaId", value: queryData.applicationAlphaId },
		{ key: "allocatedDate", value: queryData.date },
		{ key: "allocatedTime", value: queryData.time },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "userId", value: queryData.userId },
		{ key: "nextStatusName", value: queryData.stage },
		{ key: "isDraftFlag", value: queryData.isDraft }
	];

	const data = await sqlProcess.executeStoredProcedure(
		"PROC_Online_BookAppointment", values, client
	);
	return commonUtility.extractSingleDataFromQueryOutput(data);
};
/**
 * Get Approved Status
 * @param {object} queryData queryData object
 * @param {String} client Client name
 * @returns {Object}  Delete Application details
 * */
module.exports.getApprovedStatus = async (queryData, client) => {
	const values = [
		{ key: "referenceNumber", value: queryData.params.referenceNumber },
		{ key: "passportNumber", value: queryData.params.passportNumber }
	];

	const data = await sqlProcess.executeStoredProcedure(
		"SP_GetApprovedStatus",
		values,
		client
	);

	return commonUtility.extractSingleDataFromQueryOutput(data);
};
/**
 * Delete Application
 * @param {object} queryData queryData object
 * @param {String} client Client name
 * @returns {Object}  Delete Application details
 * */
module.exports.deleteApplication = async (queryData, client) => {
	const values = [
		{ key: "applicantGroupAlphId", value: queryData.applicantGroupAlphId },
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "userId", value: queryData.userId },
	];

	const data = await sqlProcess.executeStoredProcedure(
		"PROC_Online_DeleteApplication",
		values,
		client
	);

	return commonUtility.extractSingleDataFromQueryOutput(data);
};

/**
 * Get applicants List details
 * @param {object} queryData queryData object
 * @param {String} client Client name
 * @returns {Object} Applicants List Details
 */
module.exports.getApplicantsList = async (queryData, client) => {
	const query = `SELECT TAT.applicationAlphId, TAT.sequenceNumber, TAT.applicantName AS applicantName,TAT.isPrimary,TAT.nationalityId, 
					JSON_VALUE(TAT.others,'$.expiryDate') AS [expiryDate],
					TAG.applicantGroupAlphId, TAT.visaCategoryId, TAT.routeId, TAT.visaTypeId, LST.masterCode AS statusName, TDL.email,
					TDL.nationalityISDCode AS countryCode, TDL.mobileNumber, TAG.groupMFAKey, TAT.residencyId, RTE.travellingTo AS destinationId, TAT.applicantGroupNumId,
					COALESCE(CAST(JSON_VALUE(TAT.others, '$.isQatarResident') as int),0) as isQatarResident
					From TrnApplicationTrack TAT (NOLOCK)
					INNER JOIN LstStatus LST WITH (NOLOCK) ON LST.id = TAT.statusId
					INNER JOIN TrnApplicantGroup TAG WITH (NOLOCK) ON TAG.applicantGroupNumId = TAT.applicantGroupNumId
					INNER JOIN TrnApplicationTrackDetails TDL (NOLOCK) ON TDL.applicationNumId = TAT.applicationNumId
					INNER JOIN LstRoute RTE ON RTE.id = TAT.routeId
					AND TAG.applicantGroupAlphId = @applicantGroupAlphId
					AND TAT.multitenancyId=@multitenancyId
					AND TAG.userId = @userId
					AND TAT.isActive = @isActive
					ORDER BY TAT.isPrimary desc, TAT.sequenceNumber`;

	const values = [
		{ key: "applicantGroupAlphId", value: queryData.applicantGroupAlphId },
		{ key: "userId", value: queryData.userId },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "isActive", value: 1 },
	];

	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.getTrackData = async (params, client) => {
	let strBuilder = new stringBuilder();

	strBuilder.append(`SELECT  TAT.applicationAlphId, TAT.webRefNo, JSON_VALUE(MST.displayName, '$.Online."' + @cultureCode + '"') AS 'statusName',
	TAT.ApplicantName, TAP.passportNumber, TAP.issueDate, LSM.masterCode,
						JSON_VALUE(MVC.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'visaCategory',
						JSON_VALUE(MVT.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'visaType',
						PAY.orderId
						FROM TrnApplicationTrack TAT
						INNER JOIN LstMultitenancy LSM  ON TAT.multitenancyId = LSM.id
						INNER JOIN LstStatus MST WITH (NOLOCK) ON MST.id = TAT.statusId
						INNER JOIN LstVisaCategory MVC WITH (NOLOCK) ON MVC.id = TAT.visaCategoryId
						INNER JOIN  LstVisaType MVT WITH (NOLOCK) ON MVT.id = TAT.visaTypeId
						INNER JOIN TrnApplicantPassport TAP ON TAP.passportId = TAT.passportId
						INNER JOIN TrnPayment PAY ON PAY.applicantGroupNumId = TAT.applicantGroupNumId
						WHERE webRefNo = @webRefNo AND TAT.multitenancyId = LSM.id AND PAY.isPaid = @isPaid
						AND TAT.isActive =  @isActive AND LSM.masterCode = @client`);

	const values = [
		{ key: "cultureCode", value: params.cultureCode },
		{ key: "client", value: client },
		{ key: "webRefNo", value: params.webRefNo },
		{ key: "isActive", value: 1 },
		{ key: "isPaid", value: 1 },
	];

	// if (params.passportNo) {
	// 	strBuilder.append(" AND TAP.passportNumber = @passportNumber");
	// 	values.push({ key: "passportNumber", value: params.passportNo });
	// }
	// if (params.dateOfBirth) {
	// 	strBuilder.append(" AND TAP.dateOfBirth = @dateOfBirth");
	// 	values.push({
	// 		key: "dateOfBirth",
	// 		value: commonUtility.convertJSONInDate(params.dateOfBirth),
	// 	});
	// }
	const dbResult = await sqlProcess.executeQuery(
		strBuilder.toString(),
		values,
		client
	);
	return commonUtility.extractSingleDataFromQueryOutput(dbResult);
};


module.exports.getTrackDataEG = async (params, client) => {

	const values = [
		{ key: "cultureCode", value: params.cultureCode },
		{ key: "client", value: client },
		{ key: "visaNumber", value: params.visaNumber },
		{ key: "isActive", value: 1 },
		{ key: "isPaid", value: 1 },
	];

	if (params.passportNo) {
		values.push({ key: "passportNumber", value: params.passportNo });
	}
	if (params.dateOfBirth) {
		values.push({
			key: "dateOfBirth",
			value: commonUtility.convertJSONInDate(params.dateOfBirth),
		});
	}


	const data = await sqlProcess.executeStoredProcedure(
		"PROC_Online_Airline_Tracking",
		values,
		client
	);

	return commonUtility.extractSingleDataFromQueryOutput(data);
};

/**
 * Visa Expected Date
 * @param {object} queryData queryData object
 * @param {String} client Client name
 * @returns {Object}  Delete Application details
 * */
module.exports.visaExpectedDate = async (queryData, client) => {
	const values = [
		{ key: "visaTypeId", value: queryData.visaTypeId },
		{ key: "cultureCode", value: queryData.cultureCode },
		{ key: "multitenancyId", value: queryData.multitenancyId },
	];

	const data = await sqlProcess.executeStoredProcedure(
		"PROC_Online_GetExpectedDate",
		values,
		client
	);
	return commonUtility.extractDataFromQueryOutput(data);
};

/**
 * Get Validation Values
 * @param {object} queryData queryData object
 * @param {String} client Client name
 * @returns {Object}  Get Validation Values
 * */
module.exports.getValidationValues = async (queryData, client) => {
	const query = `SELECT TAP.expiryDate, CAT.noofDays, TAT.visaTypeId, COALESCE(CAST(JSON_VALUE(TAT.others, '$.isQatarResident') as int),0) as isQatarResident
					FROM TrnApplicationTrack TAT
					INNER JOIN TrnApplicantPassport TAP ON TAT.passportId = TAP.passportId
					INNER JOIN LstVisaCategory CAT ON TAT.visaCategoryId = CAT.id
					WHERE TAT.multitenancyId = @multitenancyId AND TAT.applicationAlphId = @ApplicationAlphId AND TAT.createdBy = @userId`;

	const values = [
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "userId", value: queryData.userId },
		{ key: "multitenancyId", value: queryData.multitenancyId },
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractSingleDataFromQueryOutput(data);
};

module.exports.updateApplicantDetails = async (queryData, client) => {
	const query = `UPDATE TrnApplicationTrackDetails
				   SET email = @email, mobileNumber = @mobileNumber, nationalityISDCode=@nationalityISDCode
				   WHERE applicationAlphId = @applicationAlphId AND createdBy = @userId AND multitenancyId = @multitenancyId`;

	const values = [
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "userId", value: queryData.userId },
		{ key: "email", value: queryData.email },
		{ key: "nationalityISDCode", value: queryData.nationalityISDCode },
		{ key: "mobileNumber", value: queryData.mobileNumber },
		{ key: "multitenancyId", value: queryData.multitenancyId },
	];
	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractRowsAffectedFromQueryOutput(data);
};


/**
 * Get application details
 * @param {object} queryData queryData object
 * @param {String} client Client name
 * @returns {Object} Submit group Details
 */
module.exports.getGroupByURNs = async (queryData, client) => {
	let query = `SELECT TAG.groupMFAKey
	             FROM TrnApplicantGroup TAG
				 WHERE  TAG.multitenancyId = @multitenancyId AND TAG.groupMFAKey in ('${queryData.urnList.join("','")}')
				 AND TAG.isActive = @isActive`;

	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "isActive", value: 1 }
	];
	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.getApplicantAddressFromVAFOther = async (params, client) => {


	const query = `SELECT JSON_VALUE(VAF.others, '$.addressOfApplicant') AS 'NerPermanentAddress'
					FROM TrnApplicationTrack TAT INNER JOIN TrnVAF VAF
					ON TAT.vafId = VAF.vafId
					WHERE TAT.multitenancyId = @multitenancyId AND TAT.applicationAlphId = @applicationAlphId AND TAT.createdBy = @userId`;

	const values = [
		{ key: "multitenancyId", value: params.multitenancyId },
		{ key: "applicationAlphId", value: params.applicationAlphId },
		{ key: "userId", value: params.userId },
	];
	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(data);

};

module.exports.saveForm = async (queryData, client) => {
	const query = `INSERT INTO AppointmentForm (multitenancyId, uud, [from], [to], formData, isActive, createdBy, createdDateTime, modifiedBy, modifiedDateTime) 
		VALUES(@multitenancyId, @UUID, @from, @to, @formData, 1, 'SYSTEM', GETDATE(),'SYSTEM', GETDATE())`;

	const values = [
		{ key: "UUID", value: queryData.UUID },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "from", value: queryData.from },
		{ key: "to", value: queryData.to },
		{ key: "formData", value: JSON.stringify(queryData.formData) }
	];

	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(data);
};


module.exports.getApplicantCultureCode = async (params, client) => {
	let query = "";
	let values =
		[
			{ key: "multitenancyId", value: params.multitenancyId }
		];
	if (params.applicationAlphId) {
		query = `SELECT LANG.masterCode 
                   FROM TrnApplicationTrackDetails TTD
                   INNER JOIN MstLanguage LANG ON LANG.id=TTD.languageId 
                   WHERE TTD.multitenancyId = @multitenancyId AND TTD.applicationAlphId=@applicationAlphId`;

		values.push({ key: "applicationAlphId", value: params.applicationAlphId });

	} else {
		query = `SELECT LANG.masterCode 
                   FROM TrnApplicationTrackDetails TTD
                   INNER JOIN TrnApplicationTrack TAT ON TAT.applicationNumId=TTD.applicationNumId
                   INNER JOIN TrnApplicantGroup TAG ON TAG.applicantGroupNumId=TAT.applicantGroupNumId
                   INNER JOIN MstLanguage LANG ON LANG.id=TTD.languageId 
                   WHERE TTD.multitenancyId = @multitenancyId AND TAG.applicantGroupAlphId=@applicantGroupAlphId AND isPrimary=@isPrimary`;

		values.push({ key: "applicantGroupAlphId", value: params.applicantGroupAlphId });
		values.push({ key: "isPrimary", value: 1 });
	}

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractSingleDataFromQueryOutput(data);
};


module.exports.getApplicantFlowSequence = async (queryData, client) => {

	const query = `SELECT JSON_QUERY(others,'$.flowSequence') AS flowSequence from TrnApplicationTrack 
	WHERE applicationAlphId = @applicationAlphId AND createdBy = @userId AND multitenancyId = @multitenancyId`;

	const values = [
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "flowSequence", value: JSON.stringify(queryData.flowSequence) },
		{ key: "userId", value: queryData.userId },
		{ key: "multitenancyId", value: queryData.multitenancyId },
	];
	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractSingleDataFromQueryOutput(data);
};

module.exports.updateApplicantFlowSequence = async (queryData, client) => {

	const query = `UPDATE TrnApplicationTrack 
	SET Others = JSON_MODIFY(Others, '$.flowSequence', JSON_QUERY(@flowSequence))
	WHERE applicationAlphId = @applicationAlphId AND createdBy = @userId AND multitenancyId = @multitenancyId`;

	const values = [
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "flowSequence", value: JSON.stringify(queryData.flowSequence) },
		{ key: "userId", value: queryData.userId },
		{ key: "multitenancyId", value: queryData.multitenancyId },
	];
	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractRowsAffectedFromQueryOutput(data);
};

/**
 * Get Visa Duration
 * @param {String} client  Client name
 * @returns {Array} Visa Duration
 */
module.exports.visaDuration = async (client) => {
	const query = `SELECT id, masterCode, description, JSON_VALUE(displayname, '$.MultiLingual."en-US"') AS 'displayName'
                FROM LstVisaCategory
                WHERE isActive = @isActive`;

	const values = [
		{ key: "isActive", value: 1 }
	];
	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};


module.exports.getApplicationTrackInfo = async (queryData, client) => {
	const query = `SELECT TAT.applicationAlphId,TAT.webRefNo, TAT.applicantGroupNumId
				   FROM TrnApplicationTrack TAT WHERE TAT.applicationAlphId = @applicationAlphId`;
	const values = [
		{ key: "applicationAlphId", value: queryData.applicantAplhaId }
	];

	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractSingleDataFromQueryOutput(data);
};


module.exports.updateApplicationTrack = async (queryData, client) => {
	const query = `UPDATE TrnApplicationTrack 
	SET webRefNo = @webRefNo
	WHERE applicationAlphId = @applicationAlphId`;
	const values = [
		{ key: "applicationAlphId", value: queryData.applicantAplhaId },
		{ key: "webRefNo", value: queryData.webRefNumber },
	];
	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractRowsAffectedFromQueryOutput(data);
};
