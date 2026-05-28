/**
 * @module ApplicationWorker
 * @description Application worker
 * @author KenySushant
 */
const moment = require("moment");
const handlebar = require("handlebars");
const { applicationRepository, commonRepository, emailRepository, authenticationRepository } = require("./../../repositories");
const { encryption, authentication, commonUtility, response, statusCode } = require("./../../utility");
const { configurationFactory } = require("../../factories");
const configuration = configurationFactory().app_config;
const Enum = require("enum");
const sqlProcess = require("../../database_adapters/mssql/index");
const { cli } = require("winston/lib/winston/config");
const appConfig = configurationFactory().app_config;
const piSalt = appConfig.PI_SALT;

/**
 * This function is used to send the email
 * @param {any} ctx: This is the context object
 * @return {Promise<void>} Returns null
 */
let sendEmail = async (ctx) => {

	const {
		applicantGroupIds,
		appraiseeId,
		applicationAlphIds,
	} = ctx.params;

	const { employeeId, multitenancyId, client } = ctx.meta.details.employee;

	let [employeeDetails, OCDetails] = await Promise.all(
		[await authenticationRepository.getEmployees({ client, multitenancyId, employeeId: appraiseeId }),
			await authenticationRepository.getEmployees({ client, multitenancyId, employeeId })
		]);


	if (!(employeeDetails && employeeDetails[0] && OCDetails && OCDetails[0])) {
		return;
	}

	let employeeObj = employeeDetails[0];
	let OCSupervisorObj = OCDetails[0];

	if (commonUtility.isEmptyArray(applicantGroupIds) && client == "ner" && employeeObj.roleId !==5) {
		for (let index = 0; index < applicantGroupIds.length; index++) {

			let applicantsArr = await applicationRepository.getApplicationInfo({
				multitenancyId,
				client,
				applicantGroupAlphId: applicantGroupIds[index]
			});
			for (let index2 = 0; index2 < applicantsArr.length; index2++) {
				let applicantObj = applicantsArr[index2];
				await emailCall("BackOffice_Email_Application_Assigned", applicantObj, employeeObj, OCSupervisorObj.employeeName, multitenancyId, client, ctx);
			}
		}
	} else if (commonUtility.isEmptyArray(applicantGroupIds) && client !== "ner") {
		for (let index = 0; index < applicantGroupIds.length; index++) {

			let applicantsArr = await applicationRepository.getApplicationInfo({
				multitenancyId,
				client,
				applicantGroupAlphId: applicantGroupIds[index]
			});
			for (let index2 = 0; index2 < applicantsArr.length; index2++) {
				let applicantObj = applicantsArr[index2];
				await emailCall("BackOffice_Email_Application_Assigned", applicantObj, employeeObj, OCSupervisorObj.employeeName, multitenancyId, client, ctx);
			}
		}
	}

	if (commonUtility.isEmptyArray(applicationAlphIds) && client == "ner" && employeeObj.roleId !==5) {
		for (let index = 0; index < applicationAlphIds.length; index++) {
			let applicantObj = await applicationRepository.getApplicationInfo({
				multitenancyId,
				client,
				applicationAlphId: applicationAlphIds[index]
			});
			await emailCall("BackOffice_Email_Application_Assigned", applicantObj, employeeObj, OCSupervisorObj.employeeName, multitenancyId, client, ctx);
		}
	} else if (commonUtility.isEmptyArray(applicationAlphIds) && client !== "ner") {
		for (let index = 0; index < applicationAlphIds.length; index++) {
			let applicantObj = await applicationRepository.getApplicationInfo({
				multitenancyId,
				client,
				applicationAlphId: applicationAlphIds[index]
			});
			await emailCall("BackOffice_Email_Application_Assigned", applicantObj, employeeObj, OCSupervisorObj.employeeName, multitenancyId, client, ctx);
		}
	}
};

/**
 * This function is used to call the email service

 * @param {string} template: The template to be used
 * @param {object} applicantObj: This contains the applicant details
 * @param {object} employeeObj: This contains the employee details
 * @param {string} OCSupervisorName: This the supervisor name who has assigned the application
 * @param {string} multitenancyId: The multitenancy id.
 * @param {string} client: The client name.
 * @param {any} ctx: This is the context object
 * @return {Promise<void>} Returns null
 */
let emailCall = async (template, applicantObj, employeeObj, OCSupervisorName, multitenancyId, client, ctx) => {

	const emailConfiguration = {
		template,
		addOns: { to: employeeObj.email, mission: applicantObj.mission, },
		addOnsTemplateBindingData: {
			appraiser: employeeObj.employeeName,
			OCSupervisorName,
			webRefNo: applicantObj.webRefNo,
			mission: applicantObj.mission,
			countryOfApplication: applicantObj.countryOfApplication
		},
		client,
		multitenancyId,
		cultureCode: applicantObj.cultureCode
	};
	await ctx.call("notification.sendEmail", emailConfiguration);
};
module.exports.assignApplicationsToAppraisee = async function (ctx) {
	// TODO Remove applicationGroupIds from required test suite
	// TODO Add operation in test suite
	const {
		applicantGroupIds,
		appraiseeId,
		applicationAlphIds,
		operation,
	} = ctx.params;

	const { employeeId, multitenancyId, client, cultureCode } = ctx.meta.details.employee;

	const assignData = await applicationRepository.assignApplicationGroupIdToAppraisee({
		applicantGroupAlphId: (operation === "assign") ? `${applicantGroupIds.toString()}` : null,
		applicationAlphId: (operation === "re-assign") ? `${applicationAlphIds.toString()}` : null,
		appraiseeId,
		appraiserId: employeeId,
		multitenancyId,
		client,
		cultureCode,
		operation
	});
	sendEmail(ctx);
	if (assignData && commonUtility.strictCompare(assignData, "405")) {
		throw new response.error.APIError(statusCode.HttpStatus[405].METHOD_NOT_ALLOWED);
	}

	if (assignData) {
		return response.success.send(ctx, { data: assignData });
	}

	throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);
};

module.exports.getAppraisers = async function (ctx) {
	const { multitenancyId, client } = ctx.meta.details.employee;
	const { masterCode } = ctx.params;

	const appraisers = await applicationRepository.getAppraisers({
		multitenancyId,
		client,
		masterCode
	});
	return response.success.send(ctx, { data: appraisers });
};

module.exports.getEventsHistory = async function (ctx) {
	const { applicationAlphId } = ctx.params;
	const { multitenancyId, cultureCode, employeeId, client } = ctx.meta.details.employee;
	let outDeserializeEventHistory = [];
	const deserializeEventHistory = await applicationRepository.getEventsHistory({
		employeeId,
		multitenancyId,
		client,
		applicationAlphId,
		cultureCode,
	});
	let rVal = [];
	let map = new Map();
	deserializeEventHistory.map((e) => {
		let grpId = e.historyId;
		let mapVal = map.get(grpId);
		if (! mapVal) {
			map.set(grpId,
				{
					status: e.status,
					screenName: e.screenName,
					comments: e.comments,
					reviewedBy: e.reviewedBy,
					createdDateTime: e.createdDateTime,
					checkList: e.checkList ? [e.checkList] : null,
					historyId: e.historyId
				}
			);
		}
		else {
			mapVal.checkList.push(e.checkList);
		}
		for (let rowVal of map.values()) {
			rVal = rowVal;
		}
		if(!outDeserializeEventHistory.includes(rVal)){
			outDeserializeEventHistory.push(rVal);
		}
		return outDeserializeEventHistory;
	});

	const eventHistory = {
		header: cultureCode == configuration.languageCodes.English ? configuration.eventhistoryHeader : configuration.eventhistoryHeaderES,
		data: outDeserializeEventHistory
	};
	return response.success.send(ctx, { data: eventHistory });
};

module.exports.getApplicationStatusAndDate = async function (ctx) {
	const { applicationAlphId } = ctx.params;
	const { multitenancyId, cultureCode, client } = ctx.meta.details.employee;

	const applicationStatusAndDate = await applicationRepository.getApplicationStatusAndDate({
		multitenancyId,
		client,
		applicationAlphId,
		cultureCode,
	});

	return response.success.send(ctx, { data: applicationStatusAndDate });
};

module.exports.addComments = async function (ctx) {
	const { applicationAlphId, statusId, checklistMapIds, comments, visaIssueDate, visaExpiryId } = ctx.params;
	let { visaExpiry, visaValidFrom, numberEntries, dateOfDispatch, postalTrackingReferenceNo } = ctx.params;
	const { multitenancyId, employeeId, cultureCode, client } = ctx.meta.details.employee;

	const visaxpiryId = visaExpiryId ? visaExpiryId: null;
	const sChecklistMapIds = checklistMapIds.toString();
	const res = await applicationRepository.addComments({
		checklistMapIds: sChecklistMapIds,
		applicationAlphId,
		statusId,
		multitenancyId,
		employeeId,
		comments,
		client,
	});

	console.log("result ---", res); //eslint-disable-line

	if (res && commonUtility.strictCompare(res, "401")) {
		throw new response.error.APIError(statusCode.HttpStatus[401].UNAUTHORIZED);
	}

	if (res && commonUtility.strictCompare(res, "405")) {
		throw new response.error.APIError(statusCode.HttpStatus[405].METHOD_NOT_ALLOWED);
	}

	const getStatusName = await applicationRepository.getApplicationStatusAndDate({
		multitenancyId,
		applicationAlphId,
		cultureCode,
		client
	});
	if (getStatusName && commonUtility.strictCompare(getStatusName.masterCode, "MOIApproved") && client == "qat") {
		let getFile= await applicationRepository.getFile({ "applicationAlphId": applicationAlphId,"masterCode": getStatusName.masterCode,"client": client });
		if(!getFile[0]){
			await applicationRepository.revertStatusIdIfNotFileUpl({ "applicationAlphId": applicationAlphId,"masterCode": getStatusName.masterCode,"client": client });
			throw new response.error.APIError(statusCode.HttpStatus[400].INVALID_DOCUMENT);
		}
	}
	try {
		const [getDetails, getCheckListData, getHoldDeadLimeTime, getVisaType, applicantCultureCode, visaNumberPrefix] = await Promise.all([
			applicationRepository.getApplicationInfo({ applicationAlphId, multitenancyId, client }),
			checklistMapIds.length > 0 ? applicationRepository.getCheckListData(checklistMapIds, multitenancyId, cultureCode, client) : null,
			commonRepository.getProductConfig(multitenancyId, "vfsHold_deadLine_time", client),
			applicationRepository.getVisaType({ applicationAlphId, multitenancyId }, client),
			applicationRepository.getApplicantCultureCode({ applicationAlphId, multitenancyId }, client),
			commonRepository.getProductConfig(multitenancyId, "visa_number_prefix", client)
		]);
		const emailConfiguration = {
			addOns: { to: getDetails.email, cc: getDetails.primaryEmail },
			addOnsTemplateBindingData: {
				Reason: comments,
				checkListItems: getCheckListData ? getCheckListData.map(o => o.description) : null,
				WebRefNo: getDetails.webRefNo,
				ApplicantName: getDetails.applicantName ? encryption.decrypt(getDetails.applicantName, configuration.PI_SALT) : null
			},
			client,
			multitenancyId,
			cultureCode
		};
		if (getStatusName && commonUtility.strictCompare(getStatusName.masterCode, "VFSHold")) {
			// Generate Token
			const token = await authentication.generateTokenForOnline({
				userId: getDetails.userId,
				client: client,
				cultureCode,
				multitenancyId,
				applicationAlphId,
				applicantGroupAlphId: getDetails.applicantGroupAlphId,
				isTravelAgent: getDetails.travelAgentId
			});

			emailConfiguration.template = "BackOffice_Email_Hold_Status";
			emailConfiguration.addOnsTemplateBindingData.link = configuration.angular.rootUrl + `${client}/${applicantCultureCode.languageCode}/user/additional-document?key=${token}`;
			//add deadlineTime
			const deadLineTime = getHoldDeadLimeTime ? JSON.parse(getHoldDeadLimeTime.keyValue).filter(e => e.type === getVisaType[0].masterCode) : null;
			emailConfiguration.addOnsTemplateBindingData.Days = deadLineTime && deadLineTime[0] ? deadLineTime[0]["deadline_time"]["vfshold"] : null;
		}

		if (getStatusName && commonUtility.strictCompare(getStatusName.masterCode, "AdditionalDocuments")) {
			// Generate Token
			const token = await authentication.generateTokenForOnline({
				userId: getDetails.userId,
				client: client,
				cultureCode,
				multitenancyId,
				applicationAlphId,
				applicantGroupAlphId: getDetails.applicantGroupAlphId,
				isTravelAgent: getDetails.travelAgentId
			});

			emailConfiguration.template = "BackOffice_Email_Additional_Documents";
			emailConfiguration.addOnsTemplateBindingData.link = configuration.angular.rootUrl + `${client}/${applicantCultureCode.languageCode}/user/additional-document?key=${token}`;
		}
		//qat
		if (getStatusName && commonUtility.strictCompare(getStatusName.masterCode, "MissingDocuments") &&  client == "qat") {
			// Generate Token
			const token = await authentication.generateTokenForOnline({
				userId: getDetails.userId,
				client: client,
				cultureCode,
				multitenancyId,
				applicationAlphId,
				applicantGroupAlphId: getDetails.applicantGroupAlphId,
				isTravelAgent: getDetails.travelAgentId
			});
			emailConfiguration.template = "BackOffice_Email_Hold_Status";
			emailConfiguration.addOnsTemplateBindingData.link = configuration.angular.rootUrl + `${client}/${applicantCultureCode.languageCode}/user/additional-document?key=${token}`;
		}
		if (getStatusName && commonUtility.strictCompare(getStatusName.masterCode, "Recommended") && client=="qat") {
			generateEVOA({ multitenancyId, applicationAlphId, cultureCode: applicantCultureCode.masterCode, client, employeeId });
		}
		if (getStatusName && commonUtility.strictCompare(getStatusName.masterCode, "Recommended") && client!="qat") {
			emailConfiguration.template = "BackOffice_Email_Recommended";
			if (client == "ner") {
				if (getDetails && emailConfiguration.template) ctx.call("notification.sendEmail", emailConfiguration);
			} else {
				let employeeObj = await applicationRepository.getAppraisers({
					applicationNumId: getDetails.applicationNumId,
					multitenancyId, client, masterCode: ""
				});
				emailCall("BackOffice_Email_Recommended", getDetails, employeeObj[0], null, multitenancyId, client, ctx);
			}
		}

		const getToMailCC = await applicationRepository.getToMailAndCC({
			multitenancyId,
			cultureCode,
			client
		});

		const getToMailCCAndBCC = await applicationRepository.getToMailAndCCVisaExpress({
			multitenancyId,
			cultureCode,
			client
		});

		if (getStatusName && commonUtility.strictCompare(getStatusName.masterCode, "Recommended") && commonUtility.strictCompare(getStatusName.ProcessingCategory, "Normal") && client == "ner") {
			emailConfiguration.template = "VFS_Verification_Passed";
			emailConfiguration.addOns = { to: getToMailCC[0].toMail, cc: getToMailCC[0].cc };
			emailConfiguration.addOnsTemplateBindingData = {
				WebRefNo: getDetails.webRefNo,
				ApplicantName: getDetails.applicantName ? encryption.decrypt(getDetails.applicantName, configuration.PI_SALT) : null,
				PassportNumber: getDetails.passportNumber ? encryption.decrypt(getDetails.passportNumber, configuration.PI_SALT) : null,
			};
		}

		if (getStatusName && commonUtility.strictCompare(getStatusName.masterCode, "Recommended") && commonUtility.strictCompare(getStatusName.ProcessingCategory, "Express") && client == "ner") {
			emailConfiguration.template = "Express_Fee_Applicants";
			emailConfiguration.addOns = { to: getToMailCCAndBCC[0].toMail, cc: getToMailCCAndBCC[0].cc, bcc: getToMailCCAndBCC[0].bcc };
			emailConfiguration.addOnsTemplateBindingData = {
				WebRefNo: getDetails.webRefNo,
				ApplicantName: getDetails.applicantName ? encryption.decrypt(getDetails.applicantName, configuration.PI_SALT) : null,
				PassportNumber: getDetails.passportNumber ? encryption.decrypt(getDetails.passportNumber, configuration.PI_SALT) : null,
			};
		}

		if (getStatusName && commonUtility.strictCompare(getStatusName.masterCode, "Rejected")) {
			emailConfiguration.addOnsTemplateBindingData = {
				WebRefNo: getDetails.webRefNo
			};
			emailConfiguration.template = "BackOffice_Email_Rejected";
		}
		if (getStatusName && commonUtility.strictCompare(getStatusName.masterCode, "Rejected") && client == "qat") {
			await applicationRepository.updateVisaDetails({
				multitenancyId,
				applicationAlphId,
				visaNumber: null,
				comments,
				visaIssueDate: "",
				visaValidFrom: "",
				visaExpiry: "",
				numberEntries: "",
				stayDuration: "",
				employeeId,
				visaxpiryId: "",
				client
			});
			emailConfiguration.addOnsTemplateBindingData = {
				WebRefNo: getDetails.webRefNo,
				ApplicantName: getDetails.applicantName ? encryption.decrypt(getDetails.applicantName, configuration.PI_SALT) : null,
				CurrentDate: moment(commonUtility.getCurrentDate()).format("YYYY-MM-DD"),
			};
			emailConfiguration.template = "BackOffice_Email_Rejected";
			let getCallsArr = [
				commonRepository.getApplicationEvisa({
					applicationAlphId: applicationAlphId,
					cultureCode,
					multitenancyId,
				}, client),
				emailRepository.getEmailTemplateByName(
					"BackOffice_Email_Rejected",
					multitenancyId,
					client,
					cultureCode)
			];
			let getCallsArrResult = await Promise.all(getCallsArr);
			let applicantsArr = getCallsArrResult[0];
			if (applicantsArr.length <= 0) {
				throw new response.error.APIError(statusCode.HttpStatus[404].RECEIPT_DATA_NOT_FOUND);
			}
			let primaryApplicant = applicantsArr[0];
			let emailTempalteObj = getCallsArrResult[1];
			if (applicantsArr && applicantsArr.length && !Object.prototype.hasOwnProperty.call(applicantsArr, "SqlOutput")) {
				let applicationData = applicantsArr[0];
				primaryApplicant.PPNumber = (applicationData.PPNumber ? encryption.decrypt(applicationData.PPNumber, configuration.PI_SALT) : "");
				primaryApplicant.Date=applicationData.TransactionDate;
				primaryApplicant.TransactionTime=applicationData.TransactionDate + " (UTC+3:00)";
				primaryApplicant.DueDate=applicationData.DueDate;
				primaryApplicant.ApplicantName = encryption.decrypt(primaryApplicant.FullName, piSalt);
				primaryApplicant.BalAmount = applicationData.Amount-applicationData.DeductAmount;
			}
			if (emailTempalteObj.attachmentPath) {
				try{
					let pdfBuffer = null;
					let pdfBufferContent = null;
					Object.assign(primaryApplicant, { client, languageCode: emailTempalteObj.languageCode });
					let template = handlebar.compile(emailTempalteObj.attachmentPath);
					handlebar.registerHelper("inc", function (value) {
						return parseInt(value) + 1;
					});
					const result = template(primaryApplicant);
					this.logger.error("before pdfBufferContent===>",result);
					pdfBufferContent = await commonUtility.generatePDF(result);
					this.logger.error("after pdfBufferContent===>",result);
					pdfBuffer = pdfBufferContent.toString("base64");
					emailConfiguration.addOns.attachment = [{ "filename": "receipt.pdf", "content": pdfBuffer, "encoding": "base64" }];
				}
				catch(error){
					this.logger.error(error.stack);
					throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);
				}
			}
		}
		//Login VACOFFICER Approved - Passport dispatched & Rejected - Passport dispatched
		if (getStatusName && commonUtility.strictCompare(getStatusName.masterCode, "MOIRejected") && client == "qat") {
			await applicationRepository.updateVisaDetails({
				multitenancyId,
				applicationAlphId,
				visaNumber: null,
				comments,
				visaIssueDate: "",
				visaValidFrom: "",
				visaExpiry: "",
				numberEntries: "",
				stayDuration: "",
				employeeId,
				visaxpiryId: "",
				client
			});
			emailConfiguration.addOnsTemplateBindingData = {
				WebRefNo: getDetails.webRefNo,
				ApplicantName: getDetails.applicantName ? encryption.decrypt(getDetails.applicantName, configuration.PI_SALT) : null,
				CurrentDate: moment(commonUtility.getCurrentDate()).format("YYYY-MM-DD"),
			};
			emailConfiguration.template = "BackOffice_Email_Rejected";
			let getCallsArr = [
				commonRepository.getApplicationEvisa({
					applicationAlphId: applicationAlphId,
					cultureCode,
					multitenancyId,
				}, client),
				emailRepository.getEmailTemplateByName(
					"BackOffice_Email_Rejected",
					multitenancyId,
					client,
					cultureCode)
			];
			let getCallsArrResult = await Promise.all(getCallsArr);
			let applicantsArr = getCallsArrResult[0];
			if (applicantsArr.length <= 0) {
				throw new response.error.APIError(statusCode.HttpStatus[404].RECEIPT_DATA_NOT_FOUND);
			}
			let primaryApplicant = applicantsArr[0];
			let emailTempalteObj = getCallsArrResult[1];
			if (applicantsArr && applicantsArr.length && !Object.prototype.hasOwnProperty.call(applicantsArr, "SqlOutput")) {
				let applicationData = applicantsArr[0];
				primaryApplicant.PPNumber = (applicationData.PPNumber ? encryption.decrypt(applicationData.PPNumber, configuration.PI_SALT) : "");
				primaryApplicant.Date=applicationData.TransactionDate;
				primaryApplicant.TransactionTime=applicationData.TransactionTime + " (UTC+3:00)";
				primaryApplicant.DueDate=applicationData.DueDate;
				primaryApplicant.ApplicantName = encryption.decrypt(primaryApplicant.FullName, piSalt);
				primaryApplicant.BalAmount = applicationData.Amount-applicationData.DeductAmount;
			}
			if (emailTempalteObj.attachmentPath) {
				try{
					let pdfBuffer = null;
					let pdfBufferContent = null;
					Object.assign(primaryApplicant, { client, languageCode: emailTempalteObj.languageCode });
					let template = handlebar.compile(emailTempalteObj.attachmentPath);
					handlebar.registerHelper("inc", function (value) {
						return parseInt(value) + 1;
					});
					const result = template(primaryApplicant);
					pdfBufferContent = await commonUtility.generatePDF(result);
					pdfBuffer = pdfBufferContent.toString("base64");
					emailConfiguration.addOns.attachment = [{ "filename": "receipt.pdf", "content": pdfBuffer, "encoding": "base64" }];
				}
				catch(error){
					this.logger.error(error.stack);
					throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);
				}
			}
		}
		if (getStatusName && commonUtility.strictCompare(getStatusName.masterCode, "VerificationPassed")  && client == "ner") {
			const changeDispatchDateFormate =  moment(dateOfDispatch).format("YYYY-MM-DD");
			const postalTrackingNo = postalTrackingReferenceNo ? postalTrackingReferenceNo: null;
			await applicationRepository.updateVisaPassprtDispatchDetails({
				multitenancyId,
				applicationAlphId,
				comments,
				changeDispatchDateFormate,
				postalTrackingNo,
				client
			});

			emailConfiguration.template = "Passoprt_Dispatched";
			emailConfiguration.addOnsTemplateBindingData = {
				WebRefNo: getDetails.webRefNo,
				ApplicantName: getDetails.applicantName ? encryption.decrypt(getDetails.applicantName, configuration.PI_SALT) : null,
				dispatchDate: changeDispatchDateFormate,
				trackingnumber: postalTrackingNo,
				PostalAddress: getDetails.PostalAddress
			};

		}
		if (getStatusName && commonUtility.strictCompare(getStatusName.masterCode, "VerificationComplete") && client == "qat") {
			let visaNumber = "";
			visaNumber = String(getDetails.applicationNumId).padStart(5, 0);
			visaNumber = (visaNumberPrefix && visaNumberPrefix.keyValue) ? visaNumberPrefix.keyValue + visaNumber : visaNumber;
			visaValidFrom = visaValidFrom ? commonUtility.convertJSONInDate(visaValidFrom) : "";
			visaExpiry = visaExpiry ? commonUtility.convertJSONInDate(visaExpiry) : "";
			const stayDuration = (visaValidFrom && visaExpiry) ? moment(visaExpiry).diff(moment(visaValidFrom), "days") : "";
			await applicationRepository.updateVisaDetails({
				multitenancyId,
				applicationAlphId,
				visaNumber,
				comments,
				visaIssueDate,
				visaValidFrom,
				visaExpiry,
				numberEntries,
				stayDuration,
				employeeId,
				visaxpiryId,
				client
			});
			//upload evoa
			let VisaCategoryName="";
			const dataInput= { applicationAlphId: applicationAlphId,multitenancyId: multitenancyId, cultureCode: cultureCode };
			const ApplicationInfo = await commonRepository.getApplicationEvisa(dataInput, client);
			if (ApplicationInfo && ApplicationInfo.length && !Object.prototype.hasOwnProperty.call(ApplicationInfo[0], "SqlOutput")) {
				const applicationData = ApplicationInfo[0];
				applicationData.PPNumber = (applicationData.PPNumber ? encryption.decrypt(applicationData.PPNumber, configuration.PI_SALT) : "");
				let getVisaCategory=await applicationRepository.getVisaCategoryName({ applicationAlphId, multitenancyId }, client);
				if(getVisaCategory[0].masterCode=="TOURIST"){
					VisaCategoryName="Talent";
				}else{
					VisaCategoryName="Entrepreuner";
				}
				// generateEVOA({ multitenancyId, applicationAlphId, cultureCode: applicantCultureCode.masterCode, client, employeeId });
			}
			// emailConfiguration.template = "Approval_And_Issuance_of_Visa_Application";
			// emailConfiguration.addOnsTemplateBindingData = {
			// 	WebRefNo: getDetails.webRefNo,
			// 	ApplicantName: getDetails.applicantName ? encryption.decrypt(getDetails.applicantName, configuration.PI_SALT) : null,
			// 	PostalAddress: getDetails.PostalAddress,
			// 	CurrentDate: moment(commonUtility.getCurrentDate()).format("YYYY-MM-DD"),
			// 	VisaCategoryName: VisaCategoryName?VisaCategoryName:null,
			// };
		}
		if (getStatusName && commonUtility.strictCompare(getStatusName.masterCode, "MOIApproved") && client == "qat") {
			let getFile= await applicationRepository.getFile({ "applicationAlphId": applicationAlphId,"masterCode": getStatusName.masterCode,"client": client });
			let fileBuffer,fileName,bufferContent;
			if(getFile && getFile[0]){
				fileBuffer= getFile[0].file;
				fileName= getFile[0].fileName;
				bufferContent= fileBuffer.toString("base64");
			}
			let visaNumber=ctx.params.visaNumber ? ctx.params.visaNumber : "VISA123";
			let commentsVisaNumber=comments + ". Visa number/ sponsorship change approval: " + visaNumber;
			await applicationRepository.updateComments({ multitenancyId,applicationAlphId,commentsVisaNumber,client });
			await applicationRepository.updateVisaDetails({
				multitenancyId,
				applicationAlphId,
				visaNumber,
				comments,
				visaIssueDate: "",
				visaValidFrom: "",
				visaExpiry: "",
				numberEntries,
				stayDuration: "",
				employeeId,
				visaxpiryId: "",
				client
			});
			//upload evoa
			let VisaCategoryName="";
			const dataInput= { applicationAlphId: applicationAlphId,multitenancyId: multitenancyId, cultureCode: cultureCode };
			const ApplicationInfo = await commonRepository.getApplicationEvisa(dataInput, client);
			if (ApplicationInfo && ApplicationInfo.length && !Object.prototype.hasOwnProperty.call(ApplicationInfo[0], "SqlOutput")) {
				const applicationData = ApplicationInfo[0];
				applicationData.PPNumber = (applicationData.PPNumber ? encryption.decrypt(applicationData.PPNumber, configuration.PI_SALT) : "");
				let getVisaCategory=await applicationRepository.getVisaCategoryName({ applicationAlphId, multitenancyId }, client);
				if(getVisaCategory[0].masterCode=="TOURIST"){
					VisaCategoryName="Talent";
				}else{
					VisaCategoryName="Entrepreuner";
				}
				//send mail
				emailConfiguration.addOnsTemplateBindingData = {
					WebRefNo: getDetails.webRefNo,
					ApplicantName: getDetails.applicantName ? encryption.decrypt(getDetails.applicantName, configuration.PI_SALT) : null,
					CurrentDate: moment(commonUtility.getCurrentDate()).format("YYYY-MM-DD"),
				};
				const getSubject=await authenticationRepository.getSubjectToMailAndCC({ masterCode: "Approval_And_Issuance_of_Visa_Application", multitenancyId, client });
				emailConfiguration.addOns= { to: getDetails.email, cc: getDetails.primaryEmail, subject: getSubject[0].subject + " (" + visaNumber + ")", attachment: [{ "filename": fileName, "content": bufferContent, "encoding": "base64" }] };
			}
			emailConfiguration.template = "Approval_And_Issuance_of_Visa_Application";
			emailConfiguration.addOnsTemplateBindingData = {
				WebRefNo: getDetails.webRefNo,
				ApplicantName: getDetails.applicantName ? encryption.decrypt(getDetails.applicantName, configuration.PI_SALT) : null,
				PostalAddress: getDetails.PostalAddress,
				CurrentDate: moment(commonUtility.getCurrentDate()).format("YYYY-MM-DD"),
				VisaCategoryName: VisaCategoryName?VisaCategoryName:null
			};
		}
		if (getStatusName && commonUtility.strictCompare(getStatusName.masterCode, "EVOAApproved")) {
			let visaNumber = "";
			if (client == "zaf") {
				let prefix = (visaNumberPrefix && visaNumberPrefix.keyValue) ? visaNumberPrefix.keyValue : "VL";
				visaNumber = await sqlProcess.executeStoredProcedure(
					"PROC_Backoffice_visanumber_generate",
					[{ key: "visaNumberPrefix", value: prefix }],
					client
				);
				visaNumber = prefix + visaNumber.recordset[0].visaNumber;
			} else {
				visaNumber = String(getDetails.applicationNumId).padStart(5, 0);
				visaNumber = (visaNumberPrefix && visaNumberPrefix.keyValue) ? visaNumberPrefix.keyValue + visaNumber : visaNumber;
			}
			visaValidFrom = visaValidFrom ? commonUtility.convertJSONInDate(visaValidFrom) : "";
			visaExpiry = visaExpiry ? commonUtility.convertJSONInDate(visaExpiry) : "";
			const stayDuration = (visaValidFrom && visaExpiry) ? moment(visaExpiry).diff(moment(visaValidFrom), "days") : "";
			await applicationRepository.updateVisaDetails({
				multitenancyId,
				applicationAlphId,
				visaNumber,
				comments,
				visaIssueDate,
				visaValidFrom,
				visaExpiry,
				numberEntries,
				stayDuration,
				employeeId,
				visaxpiryId,
				client
			});

			//upload evoa
			generateEVOA({ multitenancyId, applicationAlphId, cultureCode: applicantCultureCode.masterCode, client, employeeId });
		}
		emailConfiguration.cultureCode = (client == "gnq") ? cultureCode : applicantCultureCode.masterCode;
		if (getStatusName && commonUtility.strictCompare(getStatusName.masterCode, "MOIApproved") && client == "qat") {
			if (getDetails && emailConfiguration.template) ctx.call("notification.sendEmailSub", emailConfiguration);
		}else{
			if (getDetails && emailConfiguration.template) ctx.call("notification.sendEmail", emailConfiguration);
		}

		return response.success.send(ctx, {
			data: {
				data: statusCode.HttpStatus[200].UPDATE,
				visaNumber: ctx.params.visaNumber ? ctx.params.visaNumber : null,
				processCompleted: getStatusName.processCompleted,
				backOfficeProcessCompleted: getStatusName.processCompleted
			}
		});
	} catch (error) {
		this.logger.error(error.stack);
		throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);
	}

};

module.exports.getStatusByTenant = async function (ctx) {
	const { multitenancyId, cultureCode, employeeId, client } = ctx.meta.details.employee;
	const { statusMasterCode } = ctx.params;
	const status = await applicationRepository.getStatusByTenant({
		multitenancyId,
		cultureCode,
		client,
		employeeId,
		statusMasterCode
	});
	return response.success.send(ctx, { data: status });
};

module.exports.getVerificationList = async function (ctx) {
	const { client, employeeId } = ctx.meta.details.employee;
	const { applicationAlphId } = ctx.params;

	let verificationList = await applicationRepository.getVerification({
		applicationAlphId,
		client
	});
	let nonVerifiedList = verificationList.filter((v) => {
		let filter = false;
		if (!v.verification) {
			filter = true;
		} else {
			v.verification = JSON.parse(v.verification);
			filter = (v.verification && v.verification[employeeId] && v.verification[employeeId].verified) ? false : true;
		}

		return filter;
	});
	return response.success.send(ctx, { data: (nonVerifiedList.length > 0) ? false : true });
};

module.exports.searchApplications = async function (ctx) {
	const {
		webRefNo,
		passportNumber,
		inwardNumber,
		firstName,
		lastName,
		mobileNumber,
		emailId,
		pageNumber,
		pageCount
	} = ctx.params;

	const { multitenancyId, client, employeeId, cultureCode } = ctx.meta.details.employee;

	if (!(webRefNo || passportNumber || inwardNumber || firstName || lastName || mobileNumber || emailId)) {
		throw new response.error.APIError(statusCode.HttpStatus[400].ALL_PARAMS_EMPTY);
	}

	const rowIndex = (pageCount * (pageNumber - 1)) + 1 || 1;
	const noOfRecords = pageCount || 10;

	const applications = await applicationRepository.searchApplications({
		client,
		multitenancyId,
		webRefNo,
		passportNumber: (passportNumber) ? encryption.encrypt(passportNumber, configuration.PI_SALT) : null,
		inwardNumber,
		firstName: (firstName) ? encryption.encrypt(firstName, configuration.PI_SALT) : null,
		lastName: (lastName) ? encryption.encrypt(lastName, configuration.PI_SALT) : null,
		mobileNumber,
		emailId,
		rowIndex,
		noOfRecords,
		employeeId,
		cultureCode
	});
	const header = applications.length > 0 && applications[0][0] ? applications[0][0]["workspaceHeader"] : [];
	const data = {
		header: JSON.parse(header)["advanceSearchTableHeader"],
		applicationSummary: applications.length > 0 && applications[1] ? applications[1] : []
	};
	try {
		data.applicationSummary.map(data => {
			data["Applicant Name"] = data["Applicant Name"] ? encryption.decrypt(data["Applicant Name"], configuration.PI_SALT) : null;
			data[configuration.spanishTranslation.ApplicantName] = data[configuration.spanishTranslation.ApplicantName]
				? encryption.decrypt(data[configuration.spanishTranslation.ApplicantName], configuration.PI_SALT)
				: null;
			data["Passport Number"] = data["Passport Number"] ? encryption.decrypt(data["Passport Number"], configuration.PI_SALT) : null;
		});
		return response.success.send(ctx, { data });
	} catch (error) {
		return response.success.send(ctx, { data });
	}
};

module.exports.getSchema = async (ctx) => {
	const { multitenancyId, client } = ctx.meta.details.employee;
	const { residencyId, destinationId } = ctx.params;
	const schemaDetails = await commonRepository.getRouteSchema({ residencyId, destinationId, multitenancyId, keyName: "PostLoginSchema_Json" }, client);
	if (schemaDetails) {
		return response.success.send(ctx, { data: JSON.parse(schemaDetails["keyValue"]) });
	}
	return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
};

/**
 * This function upload evoa generated or uploaded
 * @param {object} data The object passed
 * @returns {any}  Returns buffer
 */
const generateEVOA = async (data) => {
	//generate evoa or upload depding on flag
	//get flag
	const isGenerationEnabled = await commonRepository.getProductConfig(data.multitenancyId, "EVOAGenerationEnabled", data.client);
	if (isGenerationEnabled && commonUtility.strictCompare(isGenerationEnabled["keyValue"], 1)) {
		//generate EVOA
		//get applicant data
		const ApplicationInfo = await commonRepository.getApplicationEvisa(data, data.client);
		if (ApplicationInfo && ApplicationInfo.length && !Object.prototype.hasOwnProperty.call(ApplicationInfo[0], "SqlOutput")) {
			let applicationData = ApplicationInfo[0];
			applicationData.PPNumber = (applicationData.PPNumber ? encryption.decrypt(applicationData.PPNumber, configuration.PI_SALT) : "");
			let template="";
			if(data.client == "qat"){
				applicationData.FullName= applicationData.FullName ? encryption.decrypt(applicationData.FullName, configuration.PI_SALT) : null;
				applicationData.Date=moment(applicationData.Date).format("YYYY-MM-DD");
				applicationData.DOB=moment(applicationData.DOB).format("YYYY-MM-DD");
				applicationData.PPDOI=moment(applicationData.PPDOI).format("YYYY-MM-DD");
				applicationData.PPDOE=moment(applicationData.PPDOE).format("YYYY-MM-DD");
				applicationData.DateOfApproval=moment(applicationData.DateOfApproval).format("YYYY-MM-DD");
				applicationData.TransactionDate=moment(applicationData.TransactionDate).format("YYYY-MM-DD");
				applicationData.isQatarResident=applicationData.isQatarResident == 1 ? true : false ;
				let getVisaCategory=await applicationRepository.getVisaCategoryName({ applicationAlphId: data.applicationAlphId, multitenancyId: data.multitenancyId }, data.client);
				const documentsData=await commonRepository.getDocuments({ applicationAlphId: data.applicationAlphId, multitenancyId: data.multitenancyId, cultureCode: data.cultureCode }, data.client);
				applicationData.checkListItems=[];
				for(let i=0;i<documentsData.length;i++){
					applicationData.checkListItems.push(documentsData[i].documents);
				}
				if(getVisaCategory[0].masterCode=="TOURIST"){
					template = await emailRepository.getEmailTemplateByName("Online_PDF_EVOATemplate_Regular_Tlt", data.multitenancyId, data.client, data.cultureCode);
				}else{
					template = await emailRepository.getEmailTemplateByName("Online_PDF_EVOATemplate_Regular_Ent", data.multitenancyId, data.client, data.cultureCode);
				}
			}else{
				template = await emailRepository.getEmailTemplateByName("Online_PDF_EVOATemplate_Regular", data.multitenancyId, data.client, data.cultureCode);
			}
			if (template) {
				const hTemplate = handlebar.compile(template.body[0]);
				const result = hTemplate(applicationData);
				const pdfBuffer = await commonUtility.generatePDF(result);
				data.fileContent = pdfBuffer;
				data.filename = data.applicationAlphId + "_evoa.pdf";
				data.mimetype = "application/pdf";
				data.extension = ".pdf";
				commonRepository.uploadEVOA(data);
			}
		}
	}
};
// eslint-disable-next-line require-jsdoc
/**
 * check document is valid or not
 * @param {Object} fileBuffer buffer of a file
 * @param {string} originalFileName filename of document
 * @param {string} mimeType mimeType of document
 * @returns {boolean} document valid is or not
 **/
const documentValid = (fileBuffer, originalFileName, mimeType) => {
	let MAGIC_NUMBERS = new Enum(configuration.magic_numbers);

	const includedExtensions = new Enum({
		EXTENSION: configuration.document_include_extensions
	});

	const excludedExtensions = new Enum({
		EXTENSION: configuration.document_exclude_extensions
	});

	const includedMimeTypes = new Enum({
		EXTENSION: configuration.included_mime_types
	});

	const extensionArray = commonUtility.getfileExtenion(originalFileName);
	let magic = fileBuffer.toString("hex", 0, 4);
	return ((includedMimeTypes.EXTENSION.value.indexOf((mimeType.split("/")[1]).toLowerCase()) > -1) && (includedExtensions.EXTENSION.value.indexOf((extensionArray[extensionArray.length - 1]).toLowerCase()) > -1) &&
		(!extensionArray.some(r => excludedExtensions.EXTENSION.value.includes(r))
			&& (magic === MAGIC_NUMBERS.JPG.value || magic === MAGIC_NUMBERS.PDF.value || magic === MAGIC_NUMBERS.DOC.value || magic === MAGIC_NUMBERS.DOCX.value || magic === MAGIC_NUMBERS.PNG.value)));
};

module.exports.uploadEvoa = async (ctx) => {
	const { applicationAlphId } = ctx.meta.$multipart;
	const { multitenancyId, employeeId, client } = ctx.meta.details.employee;
	const { filename, mimetype } = ctx.meta;
	//upload EVOA
	const fileContent = await commonUtility.getBufferData(ctx.params);
	const extension = filename.substring(filename.lastIndexOf("."));

	if (!documentValid(fileContent, filename, mimetype)) {
		throw new response.error.APIError(statusCode.HttpStatus[400].INVALID_DOCUMENT);
	}
	const res = await commonRepository.uploadEVOA({
		applicationAlphId,
		multitenancyId,
		employeeId,
		fileContent,
		filename,
		extension,
		mimetype,
		client,
	});

	if (res && commonUtility.strictCompare(res, "405")) {
		throw new response.error.APIError(statusCode.HttpStatus[405].METHOD_NOT_ALLOWED);
	}
	return response.success.send(ctx, {
		data: statusCode.HttpStatus[200].UPLOAD
	});
};

module.exports.getEvoa = async (ctx) => {
	const { applicationAlphId } = ctx.params;
	const { multitenancyId, client } = ctx.meta.details.employee;

	const evoaRes = await applicationRepository.getEVOA({ applicationAlphId, multitenancyId }, client);
	if (evoaRes) {
		return response.success.send(ctx, { data: evoaRes[0] });
	} else {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}
};

module.exports.getValidationValues = async ctx => {
	const { multitenancyId, client } = ctx.meta.details.employee;

	let validationValues = await applicationRepository.getValidationValues({
		applicationAlphId: ctx.params.applicationAlphId,
		multitenancyId
	}, client);

	if (validationValues) {
		validationValues = validationValues[0];
		let expectedVisaDate = await applicationRepository.visaExpectedDate({
			visaTypeId: validationValues.visaTypeId,
			multitenancyId
		}, client);
		expectedVisaDate = expectedVisaDate && Array.isArray(expectedVisaDate) && expectedVisaDate[0];
		if (expectedVisaDate) {

			validationValues.expiryDate = validationValues.expiryDate ? commonUtility.getDateInJSON(validationValues.expiryDate) : null;
			validationValues.arrivalDate = validationValues.arrivalDate ? commonUtility.getDateInJSON(validationValues.arrivalDate) : null;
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

module.exports.getFieldsHistory = async function (ctx) {
	const { applicationAlphId } = ctx.params;
	const { multitenancyId, cultureCode, client } = ctx.meta.details.employee;

	const fieldsHistory = await applicationRepository.getFieldsHistory({
		multitenancyId,
		cultureCode,
		client,
		applicationAlphId,
	});

	const eventHistory = {
		header: cultureCode == configuration.languageCodes.English ? configuration.fieldsHistoryHeader : configuration.fieldsHistoryHeaderES,
		data: fieldsHistory
	};
	return response.success.send(ctx, { data: eventHistory });
};

module.exports.allocateSlot = async function (ctx) {
	const { fromDate, toDate, refDate, visaGroup, allocationCategory, timeBands, seatCount } = ctx.params;
	const { multitenancyId, cultureCode, client } = ctx.meta.details.employee;

	const data = await applicationRepository.allocateSlot({
		fromDate, toDate, refDate, visaGroup, allocationCategory, timeBands, seatCount,
		multitenancyId,
		cultureCode,
		client
	});
	return response.success.send(ctx, { data: data });
};

module.exports.getSlotTable = async function (ctx) {
	const { tableName } = ctx.params;
	const { multitenancyId, cultureCode, client } = ctx.meta.details.employee;

	const timeBandList = await applicationRepository.getSlotTable({
		tableName,
		multitenancyId,
		cultureCode,
		client
	});
	return response.success.send(ctx, { data: timeBandList });
};
