/* eslint-disable no-undef */
/**
 * @module (EligibilityWorker}
 * @description Eligibility worker
 * @author Yogesh Nishad
 */
const { commonUtility, statusCode, response } = require("../../utility");
const { applicationRepository, commonRepository } = require("../../repositories");

const { configurationFactory } = require("./../../factories");
const { encryption } = require("./../../utility");
const appConfig = configurationFactory().app_config;
const piSalt = configurationFactory().app_config.encryption.pii_salt;
const moment = require("moment");
const handlebar = require("handlebars");
const fixedColumnArr = ["applicationAlphId", "applicantGroupAlphId", "residencyId", "routeId", "visaCategoryId", "visaTypeId", "vacName",
	"posLocation", "documentIdentifierId", "stage", "isDraft", "nationalityId", "email", "mobileNumber", "countryCode", "groupMFAKey"
];

module.exports.submitEligibility = async function (ctx) {

	let requestBody = ctx.params;
	let userConext = ctx.meta.details.user;
	let dbResult = await insertUpdateApplication(requestBody, userConext);
	return response.success.send(ctx, {
		data: dbResult, responseStatus: statusCode.HttpStatus[200].ADDED
	});

};

/**
 * This function is used to insert/update the db of group and application
 * @param {Object} requestBody The data received as a request
 * @param {Object} userContext This is the data holding the specific data set
 * @return {any} Return the data to be passed in the response
 */
let insertUpdateApplication = async (requestBody, userContext) => {
	const applicationAlphId = requestBody.applicationAlphId ? requestBody.applicationAlphId : commonUtility.getUniqueID();
	const applicantGroupAlphId = requestBody.applicantGroupAlphId ? requestBody.applicantGroupAlphId : commonUtility.getUniqueID();
	const { client, userId, multitenancyId, cultureCode } = userContext;
	//for qatar
	if(client=="qat"){
		let passportNum=requestBody.passportNo;
		if(requestBody.passportNo){
			requestBody.passportNo= encryption.encrypt(requestBody.passportNo, piSalt);
		}
		let idNumber="";
		if((requestBody.talentVisaTypeId && requestBody.enterprenuerVisaTypeId==null) || ((requestBody.talentVisaTypeId || requestBody.enterprenuerVisaTypeId==null) && (requestBody.talentVisaTypeId == requestBody.visaTypeId) || requestBody.visaTypeId==null)){
			requestBody.visaTypeId = requestBody.talentVisaTypeId;
			idNumber = requestBody.idNumberTalent;
			requestBody.enterprenuerVisaTypeId = null;
			requestBody.idNumberEnterprenuer = null;
		}else if(requestBody.enterprenuerVisaTypeId){
			requestBody.visaTypeId = requestBody.enterprenuerVisaTypeId;
			idNumber= requestBody.idNumberEnterprenuer;
			requestBody.talentVisaTypeId = null;
			requestBody.idNumberTalent = null;
		}
		//integrate endorsement transfer from vfs to josour -qatar
		if(idNumber==""){
			throw new response.error.APIError(statusCode.HttpStatus[400].INVALID_ENDORSEMENT_CODE);
		}
		if(idNumber && passportNum){
			let visaCategory= requestBody.talentVisaTypeId ? "Talent" : "Entrepreneur";
			let endorsementRes = await commonUtility.externalAPICall({
				method: "POST",
				strictSSL: false,
				json: true,
				uri: appConfig.validateEndorsement_url + "api/v1/endorsement-code",
				body: {
					endorsement_code: idNumber,
					passport_number: passportNum,
					visa_request_type: visaCategory
				},
				headers: {
					"content-type": "application/json"
				}
			});
			if(endorsementRes[1].code=="ENOTFOUND"){
				throw new response.error.APIError(statusCode.HttpStatus[503].ENDORSEMENT_SERVICE_UNAVAILABLE);
			}
			userContext.endorsement_code=idNumber;
			userContext.passport_number=passportNum;
			userContext.visa_request_type=visaCategory;
			if(endorsementRes[1].success){
				applicationRepository.EndorsementEligibility(userContext,client,"Valid");
			}
			if(!endorsementRes[1].success){
				applicationRepository.EndorsementEligibility(userContext, client,"Invalid");
				throw new response.error.APIError(statusCode.HttpStatus[400].INVALID_ENDORSEMENT_CODE);
			}
		}
	}
	const formattedRequestObj = commonUtility.formatRequest(requestBody, fixedColumnArr);
	requestBody = formattedRequestObj.obj;
	//for Brazil
	if(requestBody.applicantnationalityId){
		requestBody.nationalityId = requestBody.applicantnationalityId;
	}
	const applicationObj = {
		applicationAlphId,
		applicantGroupAlphId,
		visaTypeId: requestBody.visaTypeId,
		visaCategoryId: requestBody.visaCategoryId,
		residencyId: requestBody.residencyId,
		routeId: requestBody.routeId,
		nationalityId: requestBody.nationalityId,
		posLocation: requestBody.posLocation,
		documentIdentifierId: requestBody.documentIdentifierId,
		email: requestBody.email,
		mobileNumber: requestBody.mobileNumber.toString(),
		countryCode: requestBody.countryCode,
		groupMFAKey: requestBody.groupMFAKey,
		applicationMFAKey: requestBody.applicationMFAKey,
		stage: requestBody.stage,
		isDraft: requestBody.isDraft,
		others: formattedRequestObj.others,
		userId,
		multitenancyId,
		cultureCode,
		vacName: requestBody.vacName
	};

	if (requestBody.isAirwayCustomer) {
		const { keyName } = requestBody.isAirwayCustomer;
		const toCheckEkCustomer = commonRepository.getProductConfig({ multitenancyId, keyName }, client);
		if (toCheckEkCustomer) {
			(applicationObj.isAirwayCustomer = requestBody.isAirwayCustomer);
		}
	}

	let dbResult = await applicationRepository.eligibility(applicationObj, client);
	if (commonUtility.strictCompare(commonUtility.extractSqlOutputFromObject(dbResult), "successfully added")) {
		return {
			applicationAlphId,
			applicantGroupAlphId,
			routeId: requestBody.routeId,
			route: requestBody.route
		};
	} else if (commonUtility.strictCompare(commonUtility.extractSqlOutputFromObject(dbResult), "NA")) {
		throw new response.error.APIError(statusCode.HttpStatus[424].NOT_ALLOWED);
	} else {
		throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);
	}
};

module.exports.getEligibility = async function (ctx) {
	const {
		applicationAlphId,
		applicantGroupAlphId
	} = ctx.params;

	const { userId, client, multitenancyId, cultureCode } = ctx.meta.details.user;

	const query = {
		userId,
		cultureCode,
		multitenancyId,
		applicantGroupAlphId,
		applicationAlphId,
	};

	const eligibilityDetails = await applicationRepository.getApplicationDetails(query, client);


	if (!eligibilityDetails) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}
	if(client=="qat"){
		eligibilityDetails.others=JSON.parse(eligibilityDetails.others);
		eligibilityDetails.others.passportNo = eligibilityDetails.others.passportNo?(encryption.decrypt(eligibilityDetails.others.passportNo, piSalt)).trim():null;
		eligibilityDetails.others=JSON.stringify(eligibilityDetails.others);
	}
	return response.success.send(ctx, {
		data: commonUtility.formatResponse(eligibilityDetails),
		responseStatus: statusCode.HttpStatus[200].OK
	});
};


module.exports.getSlots = async function (inputObj) {

	const client = inputObj.params.client;
	const applicantAplhaId = inputObj.params.applicantAplhaId;

	const query = { applicantAplhaId };
	const applicationTrack = await applicationRepository.getApplicationTrackInfo(query, client);
	const applicantGroupNumId = applicationTrack.applicantGroupNumId;
	if (applicationTrack.webRefNo === "" || applicationTrack.webRefNo === null) {
		const prefix = await commonRepository.getProductConfig({
			keyName: "Webref_prefix"
		}, client);

		let webRefNumber = generateWebRefNo(prefix ? prefix.keyValue : null);
		const queryData = { applicantAplhaId, webRefNumber };
		await applicationRepository.updateApplicationTrack(queryData, client);
	}


	const availableSlots = await commonUtility.externalAPICall({
		method: "GET",
		uri: `${appConfig.bookAppointment_url}api/v1.0/appointment/slot/${parseInt(applicantGroupNumId)}/${parseInt(inputObj.params.visaCategoryId)}/${parseInt(inputObj.params.visaTypeId)}/${parseInt(inputObj.params.count)}/${inputObj.params.fromDate}/${inputObj.params.toDate}`,
		strictSSL: false,
		json: true
	});
	console.log(availableSlots); //disable-eslint-line
	if (!availableSlots) {
		return response.success.send({ responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}
	return { availableSlots };
};


module.exports.bookAppointment = async function (ctx) {

	const { applicationAlphaId, date, time, isDraft, stage } = ctx.params;
	const { client, userId, cultureCode, multitenancyId } = ctx.meta.details.user;

	const query = { applicationAlphaId, date, time, isDraft, stage, cultureCode, userId, multitenancyId };

	const appointmentDetails = await applicationRepository.bookAppointment(query, client);

	if (!appointmentDetails) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	return response.success.send(ctx, {
		data: commonUtility.formatResponse(appointmentDetails),
		responseStatus: statusCode.HttpStatus[200].OK
	});
};

module.exports.scheduleAppointment = async function (data) {
	let response = await commonUtility.externalAPICall({
		method: "POST",
		strictSSL: false,
		json: true,
		uri: appConfig.bookAppointment_url + "api/v1.0/appointment/schedule",
		body: {
			applicantGroupId: data.params.applicantGroupId,
			allocationId: parseInt(data.params.allocationId),
			appointmentDate: data.params.appointmentDate,
			startTime: data.params.startTime,
			endTime: moment(data.params.startTime, "HH:mm:ss").add(15, "minutes").format("HH:mm")
		},
		headers: {
			"content-type": "application/json"
		}
	});
	return response[1];
};

module.exports.rescheduleAppointment = async function (ctx) {
	const { emailId, applicationAlphId, appointmentDate, timeOfAppointment } = ctx.params;
	const { multitenancyId, client, cultureCode, userId } = ctx.meta.details.user;

	const appointmentsDetails = await commonRepository.getRefNoAndAppointmentTimeAndDate(client, applicationAlphId);
	const applicantWebRef = appointmentsDetails[0].webRefNo;
	const Address = appointmentsDetails[0].Address;
	const appointmentOfDate = changeDateFormatTo(appointmentDate);
	const currentYear = new Date().getFullYear();
	const currentDate = moment();
	const getCurrentDate = currentDate.format("DD/MM/YYYY");

	let response = await commonUtility.externalAPICall({
		method: "POST",
		strictSSL: false,
		json: true,
		uri: appConfig.bookAppointment_url + "api/v1.0/appointment/Reschedule",
		body: {
			applicantGroupId: ctx.params.applicantGroupId,
			allocationId: parseInt(ctx.params.allocationId),
			appointmentDate: appointmentDate,
			startTime: timeOfAppointment,
			endTime: moment(timeOfAppointment, "HH:mm:ss").add(10, "minutes").format("HH:mm")
		},
		headers: {
			"content-type": "application/json"
		}
	});

	let nameOfApplicant = (encryption.decrypt(appointmentsDetails[0].applicantName, piSalt)).trim();

	// Attach appointment letter
	let appLetterPDF = null;
	const appLetterTemplate = await commonRepository.getTemplate("Rescheduled_Appointment_Letter", multitenancyId, client);
	if (appLetterTemplate) {
		const hTemplate = handlebar.compile(appLetterTemplate.body[0]);
		const result = hTemplate({ appointmentsDetails, getCurrentDate, nameOfApplicant, applicantWebRef, appointmentOfDate, timeOfAppointment, Address });
		appLetterPDF = await commonUtility.generatePDF(result);
		pdfBuffer = appLetterPDF.toString("base64");
	}

	let attachments = [{
		"filename": "Appointment.pdf",
		"content": pdfBuffer,
		"encoding": "base64"
	}];

	const emailConfiguration = {
		template: "Rescheduled_Application",
		addOns: {
			to: emailId,
			"attachment": attachments
		},
		addOnsTemplateBindingData: {
			applicantWebRef,
			appointmentOfDate,
			timeOfAppointment,
			currentYear,
			Address
		},
		multitenancyId,
		client,
		cultureCode,
		userId
	};

	ctx.call("notification.sendEmail", emailConfiguration);
	return response[1];
};

/**
 * This is for date format(YYYY-MM-DD to DD/MM/YYYY)
 * @param {date} date received as a request
 * @return {any} Return the data to be passed in the response
 */
const changeDateFormatTo = date => {
	const [yy, mm, dd] = date.split(/-/g);
	return `${dd}/${mm}/${yy}`;
};

module.exports.confirmAppointment = async function (data) {
	let response = await commonUtility.externalAPICall({
		method: "POST",
		strictSSL: false,
		json: true,
		uri: appConfig.bookAppointment_url + "api/v1.0/appointment/confirm",
		body: {
			applicantGroupId: data.params.applicantGroupNumId
		},
		headers: {
			"content-type": "application/json"
		}
	});
	return response[1];

};


module.exports.getApprovedStatus = async function (req) {
	req.params.passportNumber = req.params.passportNumber ? encryption.encrypt(req.params.passportNumber, piSalt) : null;
	const approvedStatusList = await applicationRepository.getApprovedStatus(req, "mt");
	if (approvedStatusList) {
		return approvedStatusList;
	} else {
		throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);
	}
};

module.exports.deleteApplication = async function (ctx) {

	const {
		applicantGroupAlphId,
		applicationAlphId
	} = ctx.params;
	const { client, userId, cultureCode, multitenancyId } = ctx.meta.details.user;

	const query = {
		cultureCode,
		userId,
		multitenancyId,
		applicantGroupAlphId,
		applicationAlphId,
	};

	const deleteApplicationDetails = await applicationRepository.deleteApplication(query, client);

	if (deleteApplicationDetails && commonUtility.strictCompare(deleteApplicationDetails.SqlOutput, "Application Deleted Successfully")) {
		return response.success.send(ctx, {
			data: { message: commonUtility.extractSqlOutputFromObject(deleteApplicationDetails) },
		}); // TODO implementing error message for  database response
	}

	throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);
};

module.exports.getApplicantsList = async function (ctx) {

	const {
		applicantGroupAlphId,
	} = ctx.params;
	const { client, userId, cultureCode, multitenancyId } = ctx.meta.details.user;

	const query = {
		cultureCode,
		userId,
		multitenancyId,
		applicantGroupAlphId,
	};

	const applicantsListDetails = await applicationRepository.getApplicantsList(query, client);

	if (applicantsListDetails && applicantsListDetails.length) {

		let length = applicantsListDetails.length;
		for (let index = 0; index < length; index++) {
			let applicantObj = applicantsListDetails[index];
			if (applicantObj.applicantName) {
				applicantObj.applicantName = (encryption.decrypt(applicantObj.applicantName, piSalt)).trim();
			}
		}
		return response.success.send(ctx, { data: applicantsListDetails });
	}

	throw new response.error.APIError();
};

module.exports.getSchema = async (ctx) => {
	const { multitenancyId, client } = ctx.meta.details.user;
	const { residencyId, destinationId } = ctx.params;
	console.log("params ---", ctx.params); //disable-eslint-line
	console.log("params ---", ctx.meta.details.user); //disable-eslint-line
	const schemaDetails = await commonRepository.getRouteSchema({ multitenancyId, residencyId, destinationId, keyName: "PostLoginSchema_Json" }, client);
	if (schemaDetails) {
		return response.success.send(ctx, { data: JSON.parse(schemaDetails["keyValue"]) });
	}

	throw new response.error.APIError(statusCode.HttpStatus[404].DATA_NOT_FOUND);
};

module.exports.preTrackStatus = async ctx => {
	const { client, webRefNo, cultureCode, passportNo, dateOfBirth } = ctx.params;
	const trackStatusData = await applicationRepository.getTrackData(
		{
			webRefNo,
			passportNo: passportNo ? encryption.encrypt(passportNo, piSalt) : null,
			dateOfBirth,
			cultureCode
		},
		client
	);
	if (trackStatusData) {
		trackStatusData.ApplicantName = (encryption.decrypt(trackStatusData.ApplicantName, piSalt)).trim();
		trackStatusData.passportNumber = (encryption.decrypt(trackStatusData.passportNumber, piSalt)).trim();
		trackStatusData.issueDate = commonUtility.formatDate(new Date(trackStatusData["issueDate"]), "DD/MM/YYYY");
		return response.success.send(ctx, { data: trackStatusData });
	}
	throw new response.error.APIError(statusCode.HttpStatus[404].TRACK_APPLICATION_DATA_NOT_FOUND);

};

module.exports.trackStatus = async ctx => {

	ctx.params = Object.assign({}, ctx.params, ctx.meta.details.user);
	return this.preTrackStatus(ctx);
};

module.exports.trackStatusEG = async ctx => {
	const { client, visaNumber, cultureCode, passportNo, dateOfBirth } = ctx.params;
	const trackStatusData = await applicationRepository.getTrackDataEG(
		{
			visaNumber,
			passportNo: passportNo ? encryption.encrypt(passportNo, piSalt) : null,
			dateOfBirth,
			cultureCode
		},
		client
	);
	if (trackStatusData) {
		trackStatusData.ApplicantName = (encryption.decrypt(trackStatusData.ApplicantName, piSalt)).trim();
		trackStatusData.passportNumber = (encryption.decrypt(trackStatusData.passportNumber, piSalt)).trim();
		trackStatusData.issueDate = commonUtility.formatDate(new Date(trackStatusData["issueDate"]), "DD/MM/YYYY");
		return response.success.send(ctx, { data: trackStatusData });
	}
	throw new response.error.APIError(statusCode.HttpStatus[404].TRACK_APPLICATION_DATA_NOT_FOUND_EG);
};

/**
 * This function calls other services
 * @param {Array} getCallsArr: This assray stores the services getting called
 * @param {Object} obj : This object content data to be passed to the service
 * @param {Object} ctx :  This is the context object
 * @param {String} service :  This is the name of the service to be called
 * @returns {void} This function returns nothing
 */
let callService = (getCallsArr, obj, ctx, service) => {
	obj.applicationAlphId = ctx.params.applicationAlphId;
	obj.applicantGroupAlphId = ctx.params.applicantGroupAlphId;
	obj.isDraft = true;
	getCallsArr.push(ctx.call(service, obj));
};
module.exports.saveDraft = async ctx => {
	let serviceCallArr = [];
	let applicantInformation = ctx.params.applicantInformation;
	let travelInformation = ctx.params.travelInformation;
	let accommodationInformation = ctx.params.accommodationInformation;
	let passportInformation = ctx.params.passportInformation;
	let vafInformation = ctx.params.vafInformation;

	if (!commonUtility.isEmptyObject(applicantInformation)) {
		callService(serviceCallArr, applicantInformation, ctx, "v1.application.submitApplicantDetailsDraft");
	}
	if (!commonUtility.isEmptyObject(travelInformation)) {
		callService(serviceCallArr, travelInformation, ctx, "v1.application.upsertTravelDraft");
	}
	if (!commonUtility.isEmptyObject(accommodationInformation)) {
		callService(serviceCallArr, accommodationInformation, ctx, "v1.application.submitAccommodationDraft");
	}
	if (!commonUtility.isEmptyObject(passportInformation)) {
		callService(serviceCallArr, passportInformation, ctx, "v1.application.upsertPassportDraft");
	}
	if (!commonUtility.isEmptyObject(vafInformation)) {
		callService(serviceCallArr, vafInformation, ctx, "v1.application.submitAdditionalDetailsDraft");
	}
	let serviceCallArrResult = await Promise.all(serviceCallArr);
	let failureCount = 0;
	serviceCallArrResult.map((obj) => {
		if (!obj.applicationAlphId && commonUtility.strictCompare(obj.message.toLowerCase().indexOf("success"), -1)) {
			failureCount += 1;
		}
	});
	if (failureCount > 0) {
		throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);
	}
	return response.success.send(ctx);
};

module.exports.visaExpectedDate = async ctx => {

	const { multitenancyId, client, cultureCode } = ctx.meta.details.user;

	let dbResult = await applicationRepository.visaExpectedDate({
		visaTypeId: ctx.params.visaTypeId,
		cultureCode,
		multitenancyId
	}, client);
	if (dbResult) {
		dbResult = commonUtility.extractDataFromArr(dbResult);
		if (!commonUtility.dateRegexCompare(dbResult.ExpectedDate)) {
			return response.success.send(ctx, { data: dbResult });
		}
		dbResult.ExpectedDate = commonUtility.getDateInJSON(dbResult.ExpectedDate);
		return response.success.send(ctx, { data: dbResult });
	}
	throw new response.error.APIError(statusCode.HttpStatus[220].DATA_NOT_FOUND);

};

module.exports.getValidationValues = async ctx => {
	const { multitenancyId, client, userId } = ctx.meta.details.user;

	let validationValues = await applicationRepository.getValidationValues({
		applicationAlphId: ctx.params.applicationAlphId,
		multitenancyId,
		userId
	}, client);

	if (validationValues) {
		let expectedVisaDate = await applicationRepository.visaExpectedDate({
			visaTypeId: validationValues.visaTypeId,
			multitenancyId
		}, client);
		expectedVisaDate = commonUtility.extractDataFromArr(expectedVisaDate);
		if (expectedVisaDate) {

			validationValues.expiryDate = validationValues.expiryDate ? commonUtility.getDateInJSON(validationValues.expiryDate) : null;
			if (!commonUtility.dateRegexCompare(expectedVisaDate.ExpectedDate)) {
				return response.success.send(ctx, { data: Object.assign({}, validationValues, expectedVisaDate) });
			}
			expectedVisaDate.ExpectedDate = commonUtility.getDateInJSON(expectedVisaDate.ExpectedDate);
			return response.success.send(ctx, { data: Object.assign({}, validationValues, expectedVisaDate) });
		} else {
			return response.success.send(ctx, { data: Object.assign({}, validationValues) });
		}
	}
	throw new response.error.APIError(statusCode.HttpStatus[220].DATA_NOT_FOUND);

};

module.exports.updateApplicantDetails = async (ctx) => {

	const { multitenancyId, client, userId } = ctx.meta.details.user;
	const { applicationAlphId, email, mobileNumber, nationalityISDCode } = ctx.params;
	let dbResult = await applicationRepository.updateApplicantDetails({
		applicationAlphId,
		email,
		mobileNumber,
		nationalityISDCode,
		userId,
		multitenancyId
	}, client);

	if (dbResult >= 1) {
		return response.success.send(ctx, {
			data: [], responseStatus: statusCode.HttpStatus[200].UPDATE
		});
	}
	throw new response.error.APIError(statusCode.HttpStatus[424].UPDATE_FAILED);
};

/**
 * Get Features
 * @param {any} ctx service Context
 * @returns {any} formatted response
 */
module.exports.getFeatures = async function (ctx) {
	const { multitenancyId, client } = ctx.meta.details.user;
	const { keyName } = ctx.params;

	const features = await commonRepository.getProductConfig({ multitenancyId, keyName }, client);
	return response.success.send(ctx, { data: features });
};

module.exports.saveFrom = async function (ctx) {
	console.log("params ---", ctx.params); //eslint-disable-line
	const { client, formData, from, to } = ctx.params;
	const multitenancyId = await commonRepository.getMultitenancyId(client);
	const UUID = commonUtility.getUniqueID();
	await applicationRepository.saveForm({ multitenancyId, UUID, formData, from, to }, client);
	//send email
	const emailConfiguration = {
		template: "Appointment_Email",
		addOns: { to: formData.EmailID },
		addOnsTemplateBindingData: {
			State: formData.State,
			StayDuration: formData.StayDuration,
			PreviousState: formData.PreviousState,
			Category: formData.Category,
			VisaCategory: formData.VisaCategory,
			PassportNumber: formData.PassportNumber,
			DateOfBirth: (("0" + formData.DateOfBirth.day).slice(-2) + "/" + ("0" + formData.DateOfBirth.month).slice(-2) + "/" + formData.DateOfBirth.year),
			PassportExpiryDate: (("0" + formData.PassportExpiryDate.day).slice(-2) + "/" + ("0" + formData.PassportExpiryDate.month).slice(-2) + "/" + formData.PassportExpiryDate.year),
			SelectNationality: formData.Nationality,
			FirstName: formData.FirstName,
			LastName: formData.LastName,
			Gender: formData.Gender,
			Mobile: formData.MobileNumber,
			EmailId: formData.EmailID,
			PreferredAppointmentDate: (("0" + formData.PreferredAppointmentdate.day).slice(-2) + "/" + ("0" + formData.PreferredAppointmentdate.month).slice(-2) + "/" + formData.PreferredAppointmentdate.year),
		},
		client,
		userId: UUID,
		cultureCode: "en-US",
		multitenancyId: multitenancyId,
		applicationAlphId: UUID
	};

	console.log("email comfig ---", emailConfiguration); //eslint-disable-line
	ctx.call("notification.sendEmail", emailConfiguration);
	return response.success.send(ctx, { data: "Successfully submitted" });
};

/**
 * Update Applicant Flow sequence to show proper filtered modules
 * @param {any} ctx service Context
 * @returns {any} formatted response
 */
module.exports.updateApplicantFlowSequence = async (ctx) => {

	const { multitenancyId, client, userId } = ctx.meta.details.user;
	const { applicationAlphId, flowSequence } = ctx.params;

	const prevFlowSequence = await applicationRepository.getApplicantFlowSequence({
		applicationAlphId,
		flowSequence,
		userId,
		multitenancyId
	}, client);

	if (prevFlowSequence.flowSequence && !commonUtility.isEqualArray(JSON.parse(prevFlowSequence.flowSequence), flowSequence)) {
		let dbResult = await applicationRepository.updateApplicantFlowSequence({
			applicationAlphId,
			flowSequence,
			userId,
			multitenancyId
		}, client);

		if (dbResult >= 1) {
			return response.success.send(ctx, {
				data: [], responseStatus: statusCode.HttpStatus[200].UPDATE
			});
		}
		throw new response.error.APIError(statusCode.HttpStatus[424].UPDATE_FAILED);
	} else {
		return response.success.send(ctx, {
			data: [], responseStatus: statusCode.HttpStatus[200].OK
		});
	}
};

/**
 * Get Visa Duration
 * @param {any} ctx service Context
 * @returns {any} formatted response
 */
module.exports.visaDuration = async function (ctx) {
	const visa_duration = await applicationRepository.visaDuration(ctx.meta.details.user.client);
	if (!visa_duration) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	return response.success.send(ctx, { data: visa_duration });
};

/**
 * This function generates the webrefno
 *
 * @returns {string} Return the weRefNo
 * @param {string} prefix: This is the prefix
 */
let generateWebRefNo = (prefix) => {
	return (prefix) ? prefix + (Number(moment().format("YY")) + 43) + moment(Date.parse(commonUtility.getCurrentDate(null))).format("hhmmssSSS") + (Math.floor(Math.random() * 90000) + 10000) :
		"W" + moment(Date.parse(commonUtility.getCurrentDate(null))).format("hhmmssSSS") + (Math.floor(Math.random() * 90000) + 10000);
};
