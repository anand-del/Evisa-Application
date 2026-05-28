/**
 * @module PaymentdWorker
 * @description Payment Worker for Payment Service
 * @author Kanchan
 */
const moment = require("moment");
const handlebar = require("handlebars");
const numberToWords = require("number-to-words");
const adyenWorker = require("./adyen.worker");
const checkoutWorker = require("./checkout.worker");
const pgWorker = require("./pg.worker");
const crypto = require("crypto");

const { paymentRepository, commonRepository, masterRepository, applicationRepository } = require("./../../repositories");
const { encryption, commonUtility, statusCode, response } = require("./../../utility");
const { configurationFactory } = require("./../../factories");
const validationWorker = require("./../validation");
const appConfig = configurationFactory().app_config;
const hmacConfig = appConfig.hmac;
const piSalt = appConfig.encryption.pii_salt;
const AWS = require("aws-sdk");
const configuration = configurationFactory().aws_config;

// Decrypt - AWS SES ACCESS_KEY and SECRET_KEY
appConfig.AWS_FILESTORAGE.accessKey = encryption.decrypt(appConfig.AWS_FILESTORAGE.accessKey);
appConfig.AWS_FILESTORAGE.secretKey = encryption.decrypt(appConfig.AWS_FILESTORAGE.secretKey);

/**
 *
 * @param {Object} data object which is to be formatted
 * @returns {Array} Return formatted array
 */
let formatData = (data) => {
	let formattedData = [],
		mstServiceArr = [],
		totalAmount = 0.0;

	for (let index = 0; index < data.length; index++) {
		let localObj = data[index];
		let localMstServiceObj = mstServiceArr.filter(e => e.serviceId === localObj.serviceId && e.visaTypeId === localObj.visaTypeId && e.visaCategoryId === localObj.visaCategoryId)[0];
		if (commonUtility.strictCompare(typeof localMstServiceObj, "undefined")) {
			mstServiceArr.push({
				serviceId: localObj.serviceId,
				visaTypeId: localObj.visaTypeId,
				visaCategoryId: localObj.visaCategoryId,
				name: localObj.name,
				adultfees: commonUtility.setDecimal(localObj.adultfees),
				childfees: commonUtility.setDecimal(localObj.childfees),
				isMandatory: localObj.isMandatory,
				isPriority: localObj.serviceIsPriority,
				serviceDesc: localObj.serviceDescription,
				serviceName: localObj.serviceName,
				serviceCode: localObj.serviceCode,
				taxArr: localObj.taxId ? [formatTaxObj(localObj)] : [],
			});
		} else {
			let localMstTaxObj = localMstServiceObj.taxArr.filter(e => e.taxId === localObj.taxId)[0];
			if (commonUtility.strictCompare(typeof localMstTaxObj, "undefined")) {
				localMstServiceObj.taxArr.push(formatTaxObj(localObj));
			}
		}
		let taxAmtCalc = commonUtility.setDecimal(+ calculateTax(localObj.adultfees, localObj.taxPercentage, localObj.taxAmount));
		let applicantObj = {
			applicationAlphId: localObj.applicationAlphId,
			givenName: localObj.givenName ? encryption.decrypt(localObj.givenName, piSalt) : null,
			middleName: localObj.middleName ? encryption.decrypt(localObj.middleName, piSalt) : null,
			applicantName: localObj.applicantName ? (encryption.decrypt(localObj.applicantName, piSalt)).trim() : null,
			surName: localObj.surName ? encryption.decrypt(localObj.surName, piSalt) : null,
			passportNo: localObj.passportNumber ? encryption.decrypt(localObj.passportNumber, piSalt) : null,
			departureDate: localObj.departureDate ? commonUtility.formatDate(localObj.departureDate, "YYYY-MM-DD") : null,
			arrivalDate: localObj.arrivalDate ? commonUtility.formatDate(localObj.arrivalDate, "YYYY-MM-DD") : null,
			taxAmtCalc: + taxAmtCalc,
			visaCategoryName: localObj.visaCategoryName,
			visaTypeName: localObj.visaTypeName,
			isVisaExpressOrEmergency: localObj.isVisaExpressOrEmergency == "1" ? "YES" : "NO",
			visaDuration: localObj.visaDuration,
			visaCategoryId: localObj.visaCategoryId,
			visaTypeId: localObj.visaTypeId,
			serviceTotal: commonUtility.setDecimal(localObj.adultfees),
			serviceArr: [formatServiceObj(localObj)]
		};
		let obj = formattedData.filter(e => e.applicationAlphId === localObj.applicationAlphId)[0];

		if (!commonUtility.strictCompare(typeof obj, "undefined")) {
			let serviceObj = obj.serviceArr.filter(e => e.serviceId === localObj.serviceId)[0];
			if (!commonUtility.strictCompare(typeof serviceObj, "undefined")) {

				let taxObj = serviceObj.taxArr.filter(e => e.taxId === localObj.taxId)[0];

				if (commonUtility.strictCompare(typeof taxObj, "undefined")) {
					obj.taxAmtCalc = commonUtility.setDecimal(+ obj.taxAmtCalc + + taxAmtCalc);
					totalAmount = commonUtility.setDecimal(+ totalAmount + + taxAmtCalc);
					serviceObj.taxArr.push(formatTaxObj(localObj));
				}

			} else if (localObj.userSelectedService || localObj.isMandatory || (localObj.serviceIsPriority && localObj.appIsPriority)) {
				obj.taxAmtCalc = commonUtility.setDecimal(+ obj.taxAmtCalc + + taxAmtCalc);
				totalAmount = + totalAmount + + localObj.adultfees + + taxAmtCalc;
				obj.serviceTotal = + obj.serviceTotal + + localObj.adultfees;
				obj.serviceTotal = commonUtility.setDecimal(obj.serviceTotal);
				obj.serviceArr.push(formatServiceObj(localObj));
			}
		} else {
			totalAmount = commonUtility.setDecimal(+ totalAmount + + applicantObj.serviceTotal + + applicantObj.taxAmtCalc);

			formattedData.push(applicantObj);
		}
	}
	return {
		applicants: formattedData,
		mstServiceArr: mstServiceArr,
		currencyCode: data[0].currencyName,
		totalAmount: commonUtility.setDecimal(totalAmount)
	};
};


/**
 *
 * @param {Object} localObj Tax data object which is to be formatted
 * @returns {Object} Return formatted tax object
 */
let formatTaxObj = (localObj) => {

	return {
		taxId: localObj.taxId,
		taxName: localObj.taxName,
		taxPercent: localObj.taxPercentage,
		taxAmount: commonUtility.setDecimal(localObj.taxAmount)
	};

};

/**
 * This function formats the Service data
 *
 * @param {Object} localObj Service data object which is to be formatted
 * @returns {Object} Return formatted service object
 */
let formatServiceObj = (localObj) => {

	return {
		serviceId: localObj.serviceId,
		visaTypeId: localObj.visaTypeId,
		visaCategoryId: localObj.visaCategoryId,
		serviceName: localObj.serviceName,
		serviceCode: localObj.serviceCode,
		serviceDesc: localObj.serviceDescription,
		serviceFee: commonUtility.setDecimal(localObj.adultfees),
		isMandatory: localObj.isMandatory,
		isPriority: localObj.appIsPriority,
		userSelectedService: localObj.userSelectedService,
		taxArr: localObj.taxId ? [formatTaxObj(localObj)] : []
	};

};


/**
 * This function format data to be sent to SP
 *
 * @param {Object} data The data to be formatted
 * @param {Array} requestApplicantArr: The request bod applicant array.
 *@param {string} userContext: The request bod applicant array.
 * @returns {Object} {{totalAmount: string, applicants: Array, currencyId: *, currencyCode: *}} This function return totalamount, applicants array, currencyId and currencyCode required t insert in the DB
 */
let formatDataForSP = async (data, requestApplicantArr, userContext) => {
	let formattedData = [],
		totalAmount = 0.0;

	let arrLength = data.length;
	for (let index = 0; index < arrLength; index++) {
		let localObj = data[index];

		let app = requestApplicantArr.filter(e => e.applicationId === localObj.applicationAlphId)[0];

		let service = app.serviceArr.indexOf(localObj.serviceId);
		localObj.userSelectedService = (commonUtility.strictCompare(service, - 1) ? 0 : 1);
		let taxAmtCalc = calculateTax(localObj.adultfees, localObj.taxPercentage, localObj.taxAmount);
		if (localObj.taxAmount <= 0) {
			localObj.taxAmount = taxAmtCalc;
		}
		let prefix="";
		if(userContext.client=="qat"){
			if(localObj.visaCategoryName=="Entreprenuer"){
				prefix = await commonRepository.getProductConfig({
					keyName: "Webref_prefix_er"
				}, userContext.client);
			}else{
				prefix = await commonRepository.getProductConfig({
					keyName: "Webref_prefix_tl"
				}, userContext.client);
			}
		}else
		{
			prefix = await commonRepository.getProductConfig({
				keyName: "Webref_prefix"
			}, userContext.client);
		}
		let applicantObj = {
			applicationAlphId: localObj.applicationAlphId,
			taxAmtCalc: + taxAmtCalc,
			serviceTotal: commonUtility.setDecimal(localObj.adultfees),
			webRefNo: (localObj.webRefNo ? localObj.webRefNo : generateWebRefNo(prefix ? prefix.keyValue : null)),
			totalApplicationFees: 0.00,
			email: localObj.email,
			serviceArr: [{
				serviceId: localObj.serviceId,
				serviceFeesWithoutTax: localObj.adultfees,
				serviceFeesWithTax: + localObj.adultfees + + taxAmtCalc,
				taxArr: localObj.taxId ? [formatTaxObj(localObj)] : []
			}]
		};
		let obj = formattedData.filter(e => e.applicationAlphId === localObj.applicationAlphId)[0];

		if (!commonUtility.strictCompare(typeof obj, "undefined")) {

			let serviceObj = obj.serviceArr.filter(e => e.serviceId === localObj.serviceId)[0];

			if (!commonUtility.strictCompare(typeof serviceObj, "undefined")) {

				let taxObj = serviceObj.taxArr.filter(e => e.taxId === localObj.taxId)[0];

				if (commonUtility.strictCompare(typeof taxObj, "undefined")) {
					obj.taxAmtCalc = + obj.taxAmtCalc + + taxAmtCalc;
					obj.totalApplicationFees += obj.taxAmtCalc;
					totalAmount = commonUtility.setDecimal(+ totalAmount + + taxAmtCalc);
					serviceObj.taxArr.push(formatTaxObj(localObj));
				}

			} else if (localObj.userSelectedService || localObj.isMandatory) {
				obj.taxAmtCalc = + obj.taxAmtCalc + + taxAmtCalc;
				totalAmount = + totalAmount + + localObj.adultfees + + taxAmtCalc;
				obj.serviceTotal = + obj.serviceTotal + + localObj.adultfees;
				obj.serviceTotal = commonUtility.setDecimal(obj.serviceTotal);
				obj.totalApplicationFees += + localObj.adultfees + + taxAmtCalc;
				obj.serviceArr.push({
					serviceId: localObj.serviceId,
					serviceFeesWithoutTax: localObj.adultfees,
					serviceFeesWithTax: + localObj.adultfees + + taxAmtCalc,
					taxArr: localObj.taxId ? [formatTaxObj(localObj)] : []
				});
			}
		} else {
			totalAmount = commonUtility.setDecimal(+ totalAmount + + applicantObj.serviceTotal + + applicantObj.taxAmtCalc);
			applicantObj.totalApplicationFees += + localObj.adultfees + + applicantObj.taxAmtCalc;
			formattedData.push(applicantObj);
		}
	}
	return {
		applicants: formattedData,
		currencyCode: data[0].masterCode,
		currencyId: data[0].currencyId,
		totalAmount: commonUtility.setDecimal(totalAmount)
	};
};

/**
 * This function is used to send SMS
 *
 * @param {Object} data Data to be sent in the SMS
 * @param {String} client The client to be connected
 * @param {String} multitenancyId The multitenancyId to be called
 * @param {Object} ctx The context object
 * @returns {Promise<void>}: Retun null
 */
let sendSMS = async (data, client, multitenancyId) => {
	await commonRepository.getProductConfig({ keyName: "sms", multitenancyId }, client);
	//check for SMS enabled and service provider
	// todo feature implementation
	return null;
};

/**
 * This function is used to sendEmail
 *
 * @param {Object} paymentDBResultObj This object contains data to be binded in the tempalte
 * @param {String} cultureCode The language to be passed
 * @param {String} client The client to be passed
 * @param {String} multitenancyId The multitenancyId to be passed
 * @param {Object} ctx The context object to call for notification
 * @returns {Promise<void>}  Returns null
 */
let sendEmail = async (paymentDBResultObj, cultureCode, client, multitenancyId, ctx) => {
	let applicantCultureCode = await applicationRepository.getApplicantCultureCode({ applicantGroupAlphId: paymentDBResultObj.applicantGroupAlphId, multitenancyId }, client);
	const isS3UploadEnable = await commonRepository.getProductConfig({
		keyName: "s3_upload_enable", multitenancyId
	}, client);
	const fileUploadBucket = appConfig.FILE_UPLOAD_BUCKET[client];

	let getCallsArr = [
		paymentRepository.getEmailData({
			applicantGroupAlphId: paymentDBResultObj.applicantGroupAlphId,
			cultureCode,// to be taken form metadata
			multitenancyId,
			userId: paymentDBResultObj.userId
		}, client),
		masterRepository.getEmailTemplate({
			templateName: "Online_Email_Payment_Success",
			multitenancyId,
			cultureCode: applicantCultureCode.masterCode
		}, client)
	];

	let getCallsArrResult = await Promise.all(getCallsArr);
	let applicantsArr = getCallsArrResult[0];
	console.log("applicantsArr==> 1.",applicantsArr);
	if (applicantsArr.length <= 0) {
		throw new response.error.APIError(statusCode.HttpStatus[404].RECEIPT_DATA_NOT_FOUND);
	}
	let dataForEmailContent = formatDataForEmail(applicantsArr);
	console.log("dataForEmailContent==> 1.",dataForEmailContent);

	let primaryApplicant = applicantsArr[0];
	let emailTempalteObj = getCallsArrResult[1][0];
	let pdfBuffer = null;
	let pdfBufferContent = null;
	dataForEmailContent.Track = commonUtility.frontendURLByMission(client, appConfig.angular.track_status, emailTempalteObj.languageCode);
	dataForEmailContent.applicantName = encryption.decrypt(primaryApplicant.applicantName, piSalt);
	const emailConfiguration = {
		template: "Online_Email_Payment_Success",
		addOnsTemplateBindingData: dataForEmailContent,
		client,
		cultureCode,
		userId: paymentDBResultObj.userId,
		multitenancyId,
		applicationAlphId: primaryApplicant.applicationAlphId,
		addOns: {
			to: primaryApplicant.email
		},
	};
	if (emailTempalteObj.attachmentPath) {

		let dataForEmailAttachment = formatDataForReceipt(applicantsArr);
		Object.assign(dataForEmailAttachment, { client, languageCode: emailTempalteObj.languageCode });
		let template = handlebar.compile(emailTempalteObj.attachmentPath);
		handlebar.registerHelper("inc", function (value) {
			return parseInt(value) + 1;
		});


		//for japan only

		if(client == "jpn"){
			let applicantAddress = await applicationRepository.getApplicantAddressFromVAFOther({ applicationAlphId: primaryApplicant.applicationAlphId, multitenancyId,
				userId: paymentDBResultObj.userId }, client);
			primaryApplicant.NerPermanentAddress = applicantAddress[0].NerPermanentAddress;
		}

		let data = pdfDataBinding(primaryApplicant, dataForEmailAttachment);
		console.log("pdfDataBinding return", data);
		let html = template(data.dataBinding);
		pdfBufferContent = await commonUtility.generatePDF(html);
		pdfBuffer = pdfBufferContent.toString("base64");

		if (isS3UploadEnable) {
			await s3Upload(applicantsArr[0].webRefNo, pdfBufferContent, fileUploadBucket);
		}

		emailConfiguration.addOns.attachment = [{ "filename": "receipt.pdf", "content": pdfBuffer, "encoding": "base64" }];
	}
	emailConfiguration.cultureCode = applicantCultureCode.masterCode;
	ctx.call("notification.sendEmail", emailConfiguration);

	let OCEmailIds = await paymentRepository.getOpsEmail({ routeId: primaryApplicant.routeId, multitenancyId }, client);
	const emailConfigurationOps = {
		template: "BackOffice_Email_Payment_Success_Notification",
		addOnsTemplateBindingData: primaryApplicant,
		client,
		cultureCode,
		userId: paymentDBResultObj.userId,
		multitenancyId,
		applicationAlphId: primaryApplicant.applicationAlphId,
		addOns: {
			to: "",
			mission: ""
		},
	};
	for (let index = 0; index < applicantsArr.length; index++) {
		let appObj = applicantsArr[index];
		for (let index2 = 0; index2 < OCEmailIds.length; index2++) {
			emailConfigurationOps.addOns.to = OCEmailIds[index2].Email;
			emailConfigurationOps.addOns.mission = appObj.mission;
			emailConfigurationOps.addOnsTemplateBindingData.webRefNo = appObj.webRefNo;
			emailConfigurationOps.addOnsTemplateBindingData.countryOfApplication = appObj.countryOfApplication;
			await ctx.call("notification.sendEmail", emailConfigurationOps);

		}
	}
};


/**
 * This function is used to sendEmail
 *
 * @param {String} webRefNo This object contains data to be binded in the tempalte
 * @param {String} buffer The language to be passed
 * @param {String} bucketName The language to be passed
 * @returns {Object} location
 */
let s3Upload = async (webRefNo, buffer, bucketName) => {
	const s3 = new AWS.S3({
		accessKeyId: appConfig.AWS_FILESTORAGE.accessKey,
		secretAccessKey: appConfig.AWS_FILESTORAGE.secretKey,
		region: appConfig.AWS_FILESTORAGE.region
	});
	const param = {
		Bucket: bucketName,
		Key: `${webRefNo}/VFSReceipt_${webRefNo}.pdf`,
		Body: buffer
	};
	await s3.putObject(param).promise()
		.then(data => { return data; })
		.catch(err => { return err; });
};

/**
 * This method return the tax calculation.
 * If both percent and taxamount is present the percent is on priority
 *
 * @param {number} amount: The amount on which tax need to be calculated
 * @param {string} taxPercent: The percent of tax to be calculated
 * @param {string} taxAmount: The amount of tax
 * @returns {number} Returns the tax calculated
 */
let calculateTax = (amount, taxPercent, taxAmount) => {
	try {
		if (taxAmount || taxPercent) {
			return commonUtility.setDecimal((taxPercent && taxPercent > 0) ? (amount / 100) * taxPercent : taxAmount);
		} else {
			return 0.00;
		}
	} catch (error) {
		throw RangeError(error.message);
	}
};

/**
 * This function inserts data in TrnPaymentLog
 * @param {Object} params This contains object of data to be inserted
 * @param {Object} request The request param which is sent to payment gateway
 * @param {Object} response The response param which is received from payment gateway
 * @returns {string} Returns void
 */
module.exports.paymentLog = (params, request, response) => {
	paymentRepository.insertTrnPaymentLog({
		multitenancyId: params.multitenancyId,
		client: params.client,
		orderId: params.orderId,
		request,
		response,
		createdBy: params.userId,
		createdDateTime: commonUtility.getCurrentDate(null),
	});
};


/**
 * This method validate the request body with the db result
 *
 * @param {Object} requestBody: This is request body
 * @param {Object} dbResult: This is db result
 * @param {Object} userContext: This is the object related with user context
 * @returns {*} Return the validate request flag with the reason
 */
let validatePaymentRequest = async (requestBody, dbResult, userContext) => {
	const result = await paymentRepository.validation({
		userId: userContext.userId, multitenancyId: userContext.multitenancyId,
		applicantGroupAlphId: requestBody.applicantGroupAlphId
	}, userContext.client);
	if (result && result.length <= 0) {
		return { isRequestAccurate: false, msg: "Pre Payment data not found" };

	}
	let applicantLengh = result.length;
	let formattedApplicants = [];
	let isValidationFailed = 0;
	for (let index = 0; index < applicantLengh; index++) {
		let applicantObj = result[index];
		if (!commonUtility.strictCompare(applicantObj.SqlOutput, "SUCCESS")) {
			isValidationFailed += 1;
			applicantObj.applicationAlphId = applicantObj.applicationId;
			applicantObj.message = applicantObj.SqlOutput;
			delete applicantObj.SqlOutput;
			delete applicantObj.applicationId;
			formattedApplicants.push(applicantObj);

		}
	}
	if (isValidationFailed > 0) {
		return { isRequestAccurate: false, msg: "Pre payment validation issue" };
	}

	let requestBodyApplicantionIdsArr = [...new Set(requestBody.applicants.map(e => e.applicationId))];
	requestBodyApplicantionIdsArr = requestBodyApplicantionIdsArr.sort((a, b) => (a.applicationId > b.applicationId) ? 1 : -1);

	let dbResultApplicantionIdsArr = [...new Set(dbResult.map(e => e.applicationAlphId))];
	dbResultApplicantionIdsArr = dbResultApplicantionIdsArr.sort((a, b) => (a.applicationAlphId > b.applicationAlphId) ? 1 : -1);
	// Application Ids check
	if (commonUtility.strictCompare(JSON.stringify(requestBodyApplicantionIdsArr), JSON.stringify(dbResultApplicantionIdsArr))) {
		let formattedData = await formatDataForSP(dbResult, requestBody.applicants, userContext);
		if (commonUtility.strictCompare(commonUtility.setDecimal(requestBody.total), formattedData.totalAmount)) {//formattedData.totalAmount
			return {
				isRequestAccurate: true,
				grandTotal: formattedData.totalAmount,
				formattedData: formattedData
			};
		} else {
			return { isRequestAccurate: false, msg: "Request Body Total Mismatch" };
		}
	} else {
		return { isRequestAccurate: false, msg: "Request Body ApplicationIds Mismatch" };
	}

};

/**
 * This functions formats the date required for generating the receipt
 *
 * @param {Object} data Data object using which the receipt is to be formatted
 * @returns {{NetTotal : number, taxArr : Array, GrandTotal : number, serviceArr : Array}} This functions returns
 * the Netotal, taxarrar, grandtotal and servicearr
 */
let formatDataForReceipt = (data) => {
	let NetTotal = 0.00,
		totalTax = 0.00,
		selectedServiceArr = [],
		taxArr = [];

	let serviceIdArr = [...new Set(data.map(e => e.serviceId))];
	let serviceIdArrLength = serviceIdArr.length;

	for (let index = 0; index < serviceIdArrLength; index++) {

		let serviceArr = data.filter(e => e.serviceId === serviceIdArr[index]);
		let applicantArr = [...new Set(serviceArr.map(e => e.applicationAlphId))];

		let singleServiceTotal = commonUtility.setDecimal(serviceArr[0].serviceFeesWithoutTax * applicantArr.length);

		selectedServiceArr.push({
			serviceId: serviceIdArr[index],
			ServiceDesc: serviceArr[0].serviceName,
			NoOfApp: applicantArr.length,
			SingleServiceTotal: singleServiceTotal
		});
		NetTotal = + NetTotal + + singleServiceTotal;
		NetTotal = commonUtility.setDecimal(NetTotal);

		let serviceArrLength = serviceArr.length;
		// Tax Arr Generation
		for (let index2 = 0; index2 < serviceArrLength; index2++) {
			let serviceObj = serviceArr[index2];
			let taxObj = taxArr.filter(e => e.taxId === serviceObj.taxId)[0];

			totalTax = + totalTax + + serviceObj.taxAmount;
			totalTax = commonUtility.setDecimal(totalTax);
			if (commonUtility.strictCompare(typeof taxObj, "undefined")) {
				if (serviceObj.taxId) {
					taxArr.push({
						taxId: serviceObj.taxId,
						TaxName: serviceObj.taxName,
						SingleTaxTotal: commonUtility.setDecimal(serviceObj.taxAmount)
					});
				}


			} else {
				taxObj.SingleTaxTotal = + taxObj.SingleTaxTotal + + serviceObj.taxAmount;
				taxObj.SingleTaxTotal = commonUtility.setDecimal(taxObj.SingleTaxTotal);
			}
		}
	}

	return {
		serviceArr: selectedServiceArr,
		taxArr: taxArr,
		NetTotal: commonUtility.setDecimal(NetTotal),
		GrandTotal: commonUtility.setDecimal(+ NetTotal + + totalTax)
	};
};


/**
 * This function is used to format data require for email content
 * @param {Object} data The data from which the content to be formatted
 * @returns {Object}  This function returns key pair required for data binding
 */
let formatDataForEmail = (data) => {
	console.log("data===>",data);
	let formattedData = [];
	let serviceIdArr = [...new Set(data.map(e => e.serviceId))];

	let applicationAlphIdArr = [...new Set(data.map(e => e.applicationAlphId))];

	let arrLength = applicationAlphIdArr.length;
	for (let index = 0; index < arrLength; index++) {

		let serviceIdArrLength = serviceIdArr.length;
		for (let index2 = 0; index2 < serviceIdArrLength; index2++) {

			let localObj = data.filter(e => e.applicationAlphId === applicationAlphIdArr[index]
				&& e.serviceId === serviceIdArr[index2])[0];
			// If application not found for the condition then skip the loop
			if (!localObj) {
				continue;
			}
			let serviceFeesRow = "";
			let medicalFeesRow = "";
			if (localObj.mission == "Qatar") {
				serviceFeesRow = data.find(e => e.serviceName === "Visa Administrative Cost");
				medicalFeesRow = data.find(e => e.serviceName === "Medical Insurance");
			} else {
				serviceFeesRow = data.find(e => e.serviceName === "Service Fee");
			}
			console.log("serviceFeesRow==>",serviceFeesRow);
			let applicantObj = {
				FullName: encryption.decrypt(localObj.applicantName, piSalt),
				VisaCategoryName: localObj.visaCategoryName,
				VisaTypeName: localObj.visaTypeName,
				visaDuration: localObj.visaDuration,
				stampingAddress: localObj.stampingAddress,
				stampingLocation: localObj.stampingLocation,
				isVisaExpressOrEmergency: localObj.isVisaExpressOrEmergency,
				mission: localObj.mission,
				countryOfApplication: localObj.countryOfApplication,
				WebRefNo: localObj.webRefNo,
				serviceId: localObj.serviceId,
				applicationAlphId: localObj.applicationAlphId,
				Tax: localObj.taxAmount,
				TotalApplicationFees: commonUtility.setDecimal(localObj.totalApplicationFees),
				ServiceFeesWithTax: serviceFeesRow ? commonUtility.setDecimal(serviceFeesRow.serviceFeesWithTax) : 0,
				MedicalFees: medicalFeesRow ? commonUtility.setDecimal(medicalFeesRow.serviceFeesWithTax) : 0,//medicalFeesRow.medicalFees
			};
			let existingObj = formattedData.filter(e => e.applicationAlphId === applicationAlphIdArr[index])[0];

			if (commonUtility.strictCompare(typeof existingObj, "undefined")) {
				if (localObj.serviceName && (localObj.serviceName.toLowerCase().indexOf("visa") > -1)) {
					applicantObj.VisaFee = commonUtility.setDecimal(localObj.serviceFeesWithTax);
				} else if (localObj.serviceName && (localObj.serviceName.toLowerCase().indexOf("courier") > -1)) {
					applicantObj.courierFee = commonUtility.setDecimal(localObj.serviceFeesWithTax);
				} else if (localObj.serviceName && (localObj.serviceName.toLowerCase().indexOf("express") > -1)) {
					applicantObj.expressFee = commonUtility.setDecimal(localObj.serviceFeesWithTax);
				} else if (localObj.serviceName && (localObj.serviceName.toLowerCase().indexOf("visa administrative cost") > -1)) {
					applicantObj.ServiceFeesWithTax = commonUtility.setDecimal(localObj.serviceFeesWithTax);
				} else if (localObj.serviceName && (localObj.serviceName.toLowerCase().indexOf("medical insurance") > -1)) {
					applicantObj.MedicalFees = commonUtility.setDecimal(localObj.serviceFeesWithTax);
				} else if (localObj.serviceName && (localObj.serviceName.toLowerCase().indexOf("express") === -1)) {
					applicantObj.expressFee = commonUtility.setDecimal(0);
				} else if (localObj.serviceName && (localObj.serviceName.toLowerCase().indexOf("visa fee") === -1)) {
					applicantObj.ServiceFeesWithTax = commonUtility.setDecimal(localObj.serviceFeesWithTax);
				} else if (localObj.serviceName && (localObj.serviceName.toLowerCase().indexOf("service fee") === -1)) {
					applicantObj.ServiceFeesWithTax = commonUtility.setDecimal(localObj.serviceFeesWithTax);
				}else if (localObj.serviceName && (localObj.serviceName.toLowerCase().indexOf("visa administrative cost") === -1)) {
					applicantObj.ServiceFeesWithTax = commonUtility.setDecimal(localObj.serviceFeesWithTax);
				}else if (localObj.serviceName && (localObj.serviceName.toLowerCase().indexOf("medical insurance") === -1)) {
					applicantObj.MedicalFees = commonUtility.setDecimal(localObj.serviceFeesWithTax);
				}
				if (localObj.serviceCode) {
					applicantObj[localObj.serviceCode + "_VALUE"] = commonUtility.setDecimal(localObj.serviceFeesWithTax);
				}
				formattedData.push(applicantObj);
			} else {
				if (localObj.serviceName && (localObj.serviceName.toLowerCase().indexOf("visa") > -1)) {
					existingObj.VisaFee = commonUtility.setDecimal(localObj.serviceFeesWithTax);
				} else if (localObj.serviceName && (localObj.serviceName.toLowerCase().indexOf("courier") > -1)) {
					existingObj.courierFee = commonUtility.setDecimal(localObj.serviceFeesWithTax);
				} else if (localObj.serviceName && (localObj.serviceName.toLowerCase().indexOf("express") > -1)) {
					existingObj.expressFee = commonUtility.setDecimal(localObj.serviceFeesWithTax);
				} else if (localObj.serviceName && (localObj.serviceName.toLowerCase().indexOf("visa administrative cost") > -1)) {
					existingObj.ServiceFeesWithTax = commonUtility.setDecimal(localObj.serviceFeesWithTax);
				} else if (localObj.serviceName && (localObj.serviceName.toLowerCase().indexOf("medical insurance") > -1)) {
					existingObj.ServiceFeesWithTax = commonUtility.setDecimal(localObj.serviceFeesWithTax);
				} else if (localObj.serviceName && (localObj.serviceName.toLowerCase().indexOf("express") === -1)) {
					existingObj.expressFee = commonUtility.setDecimal(0);
				} else if (localObj.serviceName && (localObj.serviceName.toLowerCase().indexOf("visa fee") === -1)) {
					existingObj.ServiceFeesWithTax = commonUtility.setDecimal(localObj.serviceFeesWithTax);
				} else if (localObj.serviceName && (localObj.serviceName.toLowerCase().indexOf("service fee") === -1)) {
					existingObj.ServiceFeesWithTax = commonUtility.setDecimal(localObj.serviceFeesWithTax);
				} else if (localObj.serviceName && (localObj.serviceName.toLowerCase().indexOf("visa administrative cost") === -1)) {
					existingObj.ServiceFeesWithTax = commonUtility.setDecimal(localObj.serviceFeesWithTax);
				} else if (localObj.serviceName && (localObj.serviceName.toLowerCase().indexOf("medical insurance") === -1)) {
					existingObj.ServiceFeesWithTax = commonUtility.setDecimal(localObj.serviceFeesWithTax);
				}
				if (localObj.serviceCode) {
					existingObj[localObj.serviceCode + "_VALUE"] = commonUtility.setDecimal(localObj.serviceFeesWithTax);
				}
				existingObj.Tax += + commonUtility.setDecimal(localObj.taxAmount);
			}
		}
	}
	return {
		Applicants: formattedData,
		PaymentTransactionNumber: data[0].webRefNo,
		TotalAmount: commonUtility.setDecimal(data[0].amount),
		CurrencyName: data[0].currencyName
	};
};


/**
 * This function pdf the data required for PDF generation *
 * @param {Object} params1 The data binding from primary applicant
 * @param {Object} params2 The data binding from formatted data
 * @returns {Object} Return the object required for pdf generation after binding
 */
let pdfDataBinding = (params1, params2) => {
	console.log("params1====>",params1);
	console.log("params2====>",params2);
	let visaTax = params2.serviceArr.find(d => d.ServiceDesc == "Visa Fee");
	let visaAdminCost = params2.serviceArr.find(d => d.ServiceDesc == "Visa Administrative Cost");
	let serviceTax = params2.serviceArr.find(d => d.ServiceDesc == "Service Fee");
	let courierTax = params2.serviceArr.find(d => d.ServiceDesc == "Value Added Service Fee");
	let medicalFee = params2.serviceArr.find(d => d.ServiceDesc == "Medical Insurance");

	visaTax = visaTax ? visaTax.SingleServiceTotal ? visaTax.SingleServiceTotal : 0 : 0;
	visaAdminCost = visaAdminCost ? visaAdminCost.SingleServiceTotal ? visaAdminCost.SingleServiceTotal : 0 : 0;
	serviceTax = serviceTax ? serviceTax.SingleServiceTotal ? serviceTax.SingleServiceTotal : 0 : 0;
	courierTax = courierTax ? courierTax.SingleServiceTotal ? courierTax.SingleServiceTotal : 0 : 0;
	medicalFee = medicalFee ? medicalFee.SingleServiceTotal ? medicalFee.SingleServiceTotal : 0 : 0;

	return {
		dataBinding: {
			ApplicantName: encryption.decrypt(params1.applicantName, piSalt),
			ApplicantAddress: params1.permanentAddress,
			VisaCategoryName: params1.visaCategoryName ? params1.visaCategoryName:"",
			VisaTypeName: params1.visaTypeName ? params1.visaTypeName : "",
			nerApplicantAddress: params1.NerPermanentAddress,
			stampingAddress: params1.stampingAddress,
			stampingLocation: params1.stampingLocation,
			PassportNo: params1.passportNumber ? encryption.decrypt(params1.passportNumber, piSalt) : null,
			TransactionId: params1.webRefNo,
			InwardNo: params1.inwardNo,
			PaymentReceiptRefNumber: params1.paymentReceiptRefNumber ? params1.paymentReceiptRefNumber : null,
			PgBankTransactionId: params1.pgBankTransactionId ? params1.pgBankTransactionId : null,
			Nationality: params1.nationalityName,
			TransactionDate: params1.transactionDate,
			TransactionTime: params1.transactionTime + " (UTC+3:00)",
			TaxArr: params2.taxArr,
			ServicesArr: params2.serviceArr,
			currencyCode: params1.currencyCode,
			NetTotal: params2.NetTotal,
			VisaTax: commonUtility.setDecimal(visaTax),
			VisaAdminCost: commonUtility.setDecimal(visaAdminCost),
			ServiceTax: commonUtility.setDecimal(serviceTax),
			CourierTax: commonUtility.setDecimal(courierTax),
			MedicalFee: commonUtility.setDecimal(medicalFee),
			GrandTotal: params2.GrandTotal,
			GrandTotalInWords: numberToWords.toWords(params2.GrandTotal).toUpperCase() + " " + params1.currencyName + " Only",
			currentDate: commonUtility.formatDate(commonUtility.getCurrentDate("YYYY-MM-DDTHH:mm:ss"), "DD/MM/YYYY"),
			globalAssetURL: commonUtility.assetURLByMission("global"),
			frontendURL: commonUtility.frontendURLByMission(params2.client, "", params2.languageCode),
			currentYear: commonUtility.getCurrentDate("YYYY")
		}
	};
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

/**
 * This function creates a simulation pof Server to Server API
 * @param {Object} data : This object contains data to be passed to API
 * @param {Object} ctx: This is the context object
 * @param {Object} pgProvider: The pg provider to be called
 * @returns {Promise<string>} Return promise
 */
let dummyNotificationCall = async (data, ctx, pgProvider) => {

	if (commonUtility.strictCompare(pgProvider, "adyen")) {

		ctx.params = {
			"live": "false",
			"notificationItems": [
				{
					"NotificationRequestItem": {
						"additionalData": {
							"expiryDate": "03/2030",
							"metadata.client": data.client,
							"authCode": "097947",
							"cardSummary": "1142",
							"paymentMethod": "test",
							"metadata.cultureCode": data.cultureCode,
							"hmacSignature": "attoe2IHMtQV9xWeOIoS9q7eCnfnpq9z1W/lUP75a84=",
							"metadata.orderId": data.orderId,
							"metadata.multitenancyId": data.multitenancyId
						},
						"amount": data.amoutObj,
						"eventCode": data.eventCode,
						"eventDate": commonUtility.getCurrentDate(null),
						"merchantAccountCode": "VFSGlobalCOM971",
						"merchantReference": data.reference,
						"operations": [
							"CANCEL",
							"CAPTURE",
							"REFUND"
						],
						"paymentMethod": "test",
						"pspReference": Math.random(),
						"reason": "097947:1142:03/2030",
						"success": data.success
					}
				}
			]
		};
		ctx.meta = {
			headers: { authorization: "Bearer YWRtaW46QXNkZjEyMyQ=" }
		};
	} else if (commonUtility.strictCompare(pgProvider, "checkout")) {
		let serverBody = {
			id: "evt_mo4dnnu5pjdu3av5dc3wotmc4q",
			type: "payment_approved",
			created_on: "2020-05-28T06:56:06Z",
			data: {
				action_id: "act_xrgrnirpqm6ezop32rd62wyvje",
				payment_type: "REGULAR",
				auth_code: "483073",
				response_code: "10000",
				response_summary: "Approved",
				scheme_id: "840591576099935",
				"3ds": {
					downgraded: false,
					authentication_response: "Y",
					eci: "05",
					cavv: "a467ab40-5733-462b-8b6e-04a3",
					xid: "ed01fbaf-175d-4458-9c28-ae888afff51c"
				},
				source: {
					id: "src_gg2cslxeb55ubgjkrz5a4zruvy",
					type: "card",
					billing_address: {},
					expiry_month: 10,
					expiry_year: 2030,
					scheme: "VISA",
					last_4: "4242",
					fingerprint: "b1ec98f4798763d9ccde89505a1e8a1ad3a1778adc926b1bd747c3c14a8c4bee",
					bin: "424242",
					card_type: "Credit",
					card_category: "Consumer",
					issuer: "JPMORGAN CHASE BANK NA",
					issuer_country: "US",
					product_id: "A",
					product_type: "Visa Traditional",
					avs_check: "S",
					cvv_check: "Y"
				},
				customer: { id: "cus_ybdzymce7yfejjyrfutkvbudtm" },
				processing: {
					acquirer_transaction_id: "7633368737",
					retrieval_reference_number: "234717372564"
				},
				amount: data.amount,
				metadata: data.metadata,
				risk: { flagged: false },
				id: "pay_xrgrnirpqm6ezop32rd62wyvje",
				currency: "USD",
				processed_on: "2020-05-28T06:56:06Z",
				reference: data.reference
			},
			_links: {
				self: {
					href: "https://api.sandbox.checkout.com/events/evt_mo4dnnu5pjdu3av5dc3wotmc4q"
				},
				payment: {
					href: "https://api.sandbox.checkout.com/payments/pay_xrgrnirpqm6ezop32rd62wyvje"
				}
			}
		};
		ctx.params = serverBody;
		ctx.meta = {
			headers: {
				"cko-signature": generateHashValue(serverBody, data.secretKey),
				authorization: "ceaefc3a-a676-48ab-9067-0705431a627d",
				"user-agent": "CKO-Broadcast",
				"content-type": "application/json; charset=utf-8",
				"content-length": "1458",
				host: "5993ee77eea6.ngrok.io",
				"x-forwarded-proto": "https",
				"x-forwarded-for": "52.56.73.133"
			}
		};
	}
	let result = await this.notification(ctx);
	return result;
};

/**
 * This function is used as a decision making to call payment function of PG
 *
 * @param {String} pgProvider The name of the pg provider
 * @param {Object} paymentGatewayObj The paymentgateway object
 * @param {Object} dataObj The data object
 * @param {Object} userContext The context object
 * @param {Object} applicantsObj The applicant object
 * @param {Object} logger The looger object
 * @returns {Promise<*>} Returns the result
 */
let callPGPayment = async (pgProvider, paymentGatewayObj, dataObj, userContext, applicantsObj, logger) => {

	if (commonUtility.strictCompare(pgProvider.toLowerCase(), "adyen")) {

		let data = await adyenWorker.payment({
			grandTotal: dataObj.grandTotal,
			orderId: dataObj.orderId,
			resUrl: commonUtility.frontendURLByMission(userContext.client, appConfig.angular.payment_confirmation, dataObj.languageCode)
		}, paymentGatewayObj, applicantsObj, userContext, logger);
		data[1].pgProvider = pgProvider;
		return data;

	} else if (commonUtility.strictCompare(pgProvider.toLowerCase(), "checkout")) {

		return [{}, { amount: dataObj.grandTotal, publicKey: paymentGatewayObj.sharedSecretKeyOut, pgProvider }];

	} else if (commonUtility.strictCompare(pgProvider.toLowerCase(), "pgcomponent")) {

		let data = await pgWorker.initiatePayment({
			grandTotal: dataObj.grandTotal,
			orderId: dataObj.orderId
		}, paymentGatewayObj, applicantsObj);

		if (data) {
			return [data, { amount: dataObj.grandTotal, publicKey: paymentGatewayObj.sharedSecretKeyOut, pgProvider, url: data.URL + "?RequestRefNo=" + data.RequestRefNo + "&Currency=" + paymentGatewayObj.currencyCode + "&Culture=" + userContext.cultureCode + "&Amount=" + dataObj.grandTotal + "&DigitalSignature=" + data.DigitalSignature }];
		} else {
			return null;
		}
	} else {
		return null;
	}
};

/**
 * This function is used as a decision making to call submit function of PG
 *
 * @param {String} pgProvider The name of the pg provider
 * @param {Object} paymentGatewayObj The paymentgateway object
 * @param {Object} dataObj The data object
 * @param {Object} userContext The context object
 * @param {Object} paymentDBResult The payment object array
 * @param {Object} requestBody The json request
 * @param {Object} logger The logger object
 * @returns {Promise<*>} Returns the result
 */
let callPGSubmit = async (pgProvider, paymentGatewayObj, dataObj, userContext, paymentDBResult, requestBody, logger) => {

	if (commonUtility.strictCompare(pgProvider, "adyen")) {

		return await adyenWorker.submit(requestBody, paymentDBResult, dataObj, paymentGatewayObj, userContext, logger);

	} else if (commonUtility.strictCompare(pgProvider, "checkout")) {

		return checkoutWorker.submit(requestBody, paymentDBResult, dataObj, paymentGatewayObj, userContext, logger);

	} else {
		return null;
	}
};

module.exports.getPrePayment = async (ctx) => {
	const { multitenancyId, client } = ctx.meta.details.user;

	const isServiceAvailable = await commonRepository.getProductConfig({
		keyName: "is_service_available", multitenancyId
	}, client);
	let isIncludeFee = ctx.params.includeFee ? ctx.params.includeFee : "";
	const dbResult = await paymentRepository.getPrePayment(Object.assign(ctx.meta.details.user, { applicantGroupAlphId: ctx.params.applicantGroupAlphId, isIncludeFee: isIncludeFee }), ctx.meta.details.user.client);

	if (dbResult && dbResult.length <= 0) {
		throw new response.error.APIError(statusCode.HttpStatus[404].PRE_PAYMENT_DATA_NOT_FOUND);
	}
	return response.success.send(ctx, {
		data: {
			...(formatData(dbResult)),
			isServiceAvailable: commonUtility.strictCompare(isServiceAvailable.keyValue, "1")
		}
	});
};


module.exports.submitPostPayment = async (ctx) => {
	const requestBody = ctx.params;

	if (requestBody.RequestRefNo) {
		const pgStatus = await pgWorker.trackPaymentStatus(requestBody);
		if (pgStatus && commonUtility.strictCompare(pgStatus.Status, "SUCCESS")) {
			//this.logger.info("/SubmitPGPayment: Track payment status response " + JSON.stringify(pgStatus));
			ctx.params.pgStatus = pgStatus;
			await ctx.call("v1.payment.notification", ctx.params);
		} else {
			throw new response.error.APIError(statusCode.HttpStatus[424].PAYMENT_FAILED);
		}
	} else {
		throw new response.error.APIError(statusCode.HttpStatus[220].DATA_NOT_FOUND);
	}

	return response.success.send(ctx, {
		data: "Success"
	});

};

module.exports.getPostPayment = async (ctx) => {
	const { multitenancyId, client } = ctx.meta.details.user;

	const [isServiceAvailable, dbResult] = await Promise.all([
		commonRepository.getProductConfig({
			keyName: "is_service_available", multitenancyId
		}, client),
		paymentRepository.getPostPayment(
			Object.assign(
				ctx.meta.details.user,
				{ applicantGroupAlphId: ctx.params.applicantGroupAlphId }
			),
			ctx.meta.details.user.client)
	]);

	if (!dbResult) {
		throw new response.error.APIError(statusCode.HttpStatus[220].DATA_NOT_FOUND);
	}

	dbResult.amount = commonUtility.setDecimal(dbResult.amount);

	return response.success.send(ctx, {
		data: {
			...dbResult,
			isServiceAvailable: commonUtility.strictCompare(isServiceAvailable.keyValue, "1")
		}
	});
};

// TODO: Logger is commented for local testing
module.exports.notification = async function (ctx) {
	const accepted = "[accepted]";
	try {
		let requestBody = ctx.params;
		let paymentResultArr;
		if (requestBody.notificationItems) {
			// call adyen
			paymentResultArr = await adyenWorker.notification(ctx, this.logger);

		} else if (requestBody.data) {
			// call checkout
			paymentResultArr = await checkoutWorker.notification(ctx, this.logger);

		} else if (requestBody.disabledPaymentGateway) {
			paymentResultArr = [
				true,
				requestBody.paymentDBResultObj, {
					multitenancyId: ctx.meta.details.user.multitenancyId,
					client: ctx.meta.details.user.client,
					cultureCode: ctx.meta.details.user.cultureCode,
					transactionId: "SYS-" + commonUtility.getUniqueID(),
					transactionDate: commonUtility.getCurrentDate(null),
					transactionResult: "PAID"
				}];
		} else if (requestBody.RequestRefNo) {
			// call pg component
			paymentResultArr = await pgWorker.notification(ctx, this.logger);
		} else {
			this.logger.error("Invalid PG server to server API hit");
		}
		if (paymentResultArr[0]) {
			let paymentDBResultObj = paymentResultArr[1];
			let { client, multitenancyId, transactionId, cultureCode, transactionDate, transactionResult } = paymentResultArr[2];
			// SP call
			let applicationAlphIds = await paymentRepository.getApplicationsAlphIds({
				multitenancyId,
				applicantGroupAlphId: paymentDBResultObj.applicantGroupAlphId,
				userId: paymentDBResultObj.userId
			}, client);
			this.logger.info("/notification API ApplicationAlphId :" + JSON.stringify(applicationAlphIds) + " => orderId" + paymentDBResultObj.orderId + " multitenancyId: " + multitenancyId + " clinet: " + client);

			if (!applicationAlphIds) {
				this.logger.error("/notification API ApplicationAlphId Not Found :" + JSON.stringify(applicationAlphIds) + " => orderId" + paymentDBResultObj.orderId + " multitenancyId: " + multitenancyId + " clinet: " + client);
				return accepted;
			}
			applicationAlphIds = applicationAlphIds.map(e => e.applicationAlphId);

			let SPData = {
				multitenancyId: multitenancyId,
				client: client,
				applicantGroupAlphId: paymentDBResultObj.applicantGroupAlphId,
				userId: paymentDBResultObj.userId,
				applicationAlphIds: applicationAlphIds.toString(),
				orderId: paymentDBResultObj.orderId,
				pgBankTransactionId: transactionId,
				transactionDate: commonUtility.formatDate(transactionDate, undefined),
				bankResult: transactionResult
			};
			this.logger.info("/notification API SPData :" + JSON.stringify(SPData) + " => orderId" + paymentDBResultObj.orderId + " multitenancyId: " + multitenancyId + " clinet: " + client);
			const SPResult = await paymentRepository.saveServerToServerCall(SPData);
			this.logger.info("/notification API SPResult :" + JSON.stringify(SPResult) + " => orderId" + paymentDBResultObj.orderId + " multitenancyId: " + multitenancyId + " clinet: " + client);
			if (commonUtility.strictCompare(
				commonUtility.extractSqlOutputFromObject(SPResult),
				"payment successfully completed")
			) {
				sendEmail(paymentDBResultObj, cultureCode, client, multitenancyId, ctx);
				sendSMS(applicationAlphIds, client, multitenancyId, ctx);
				return requestBody.disabledPaymentGateway ? { pgProvider: null } : accepted;
			} else {
				this.logger.error("/notification API Payment Failed SPResult:" + JSON.stringify(SPResult) + " => orderId" + paymentDBResultObj.orderId + " multitenancyId: " + multitenancyId + " clinet: " + client);
				return accepted;
			}
		} else {
			return accepted;
		}

	} catch (err) {
		this.logger.error("/notification API Call error" + err);
		return accepted;
	}
};


module.exports.payment = async function (ctx) {
	let requestBody = ctx.params;

	const { multitenancyId, userId, cultureCode, client } = ctx.meta.details.user;

	// Get Applications Details By ApplicationGroupId
	let paymentDBResult = await paymentRepository.getPaymentByCondition({
		applicantGroupAlphId: requestBody.applicantGroupAlphId,
		multitenancyId,
		userId,
	}, client);

	this.logger.info("/payment API paymentDBResult " + JSON.stringify(paymentDBResult));
	if (!commonUtility.isEmptyArray(paymentDBResult)) {
		paymentDBResult = paymentDBResult[0];
	}

	const paymentGatewayProvider = await commonRepository.getProductConfig({
		keyName: "payment_gateway_enabled", multitenancyId
	}, client);

	// Already paid
	if (commonUtility.strictCompare(paymentGatewayProvider.keyValue, "0")) {
		if (paymentDBResult && paymentDBResult.isPaid) {
			return response.success.send(ctx, {
				data: {
					pgProvider: null,
				}
			});
		}
		const data = await alreadyPaid(ctx, paymentDBResult, this);
		return data;
	}

	if (paymentDBResult && paymentDBResult.isPaid) {
		throw new response.error.APIError(statusCode.HttpStatus[409].ALREADY_PAID);
	}
	// Get Applications Details By applicantGroupAlphId
	let isIncludeFee = ctx.params.includeFee ? ctx.params.includeFee : "";
	let applicationDetailsResult = await paymentRepository.getPrePayment({
		applicantGroupAlphId: requestBody.applicantGroupAlphId,
		multitenancyId,
		userId,
		cultureCode,
		isIncludeFee
	}, client);
	this.logger.info("/payment API applicationDetailsResult " + JSON.stringify(applicationDetailsResult));

	// Check Applications Details Exist against applicantGroupAlphId
	if (!applicationDetailsResult) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	// Validating the Requested Body details is Accurate
	let validatedResult = await validatePaymentRequest(requestBody, applicationDetailsResult, { multitenancyId, userId, client });

	this.logger.info("/payment API validatedResult " + JSON.stringify(validatedResult));

	let localApplicationDetailsResult = validatedResult.formattedData;
	if (validatedResult.isRequestAccurate) {

		let getCallsArr = [
			masterRepository.getPaymentGateway({
				multitenancyId
			}, client),

			commonRepository.getProductConfig({
				keyName: localApplicationDetailsResult.applicants[0].travelAgentId ?
					"travel_agent_mode_of_payment" : "online_mode_of_payment", multitenancyId
			}, client),

			commonRepository.getProductConfig({
				keyName: "payment_gateway_provider", multitenancyId
			}, client)
		];

		let getCallsArrResult = await Promise.all(getCallsArr);
		let getPaymentGatewayData = getCallsArrResult[0];

		let getModeOfPayment = getCallsArrResult[1];
		let orderId = (paymentDBResult && paymentDBResult.orderId ? paymentDBResult.orderId : commonUtility.getUniqueID());
		let SPData = {
			client,
			multitenancyId,
			userId,
			applicantGroupAlphId: requestBody.applicantGroupAlphId,
			orderId,
			paymentGatewayId: getPaymentGatewayData[0].id,
			transactionDate: commonUtility.getCurrentDate(null),
			transactionAmount: validatedResult.grandTotal,
			currencyId: localApplicationDetailsResult.currencyId,
			modeOfPayment: getModeOfPayment.keyValue,
			jsonData: { "applicants": localApplicationDetailsResult.applicants }
		};

		let returnData = await callPGPayment(getCallsArrResult[2].keyValue, getPaymentGatewayData[0], {
			orderId,
			grandTotal: validatedResult.grandTotal,
			languageCode: requestBody.languageCode
		}, { multitenancyId, client, cultureCode }, localApplicationDetailsResult, this.logger);

		this.logger.info("/payment API returnData  " + JSON.stringify(returnData));

		if (!returnData) {
			return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
		}
		if (returnData[0] && returnData[0].RequestRefNo) {
			SPData.paymentRefNumber = returnData[0].RequestRefNo;
		}
		SPData.paymentRequest = returnData[0];
		SPData.isPrivacyAccepted = ! !requestBody.isPrivacyAccepted;
		SPData.cultureCode = cultureCode;
		this.logger.info("/payment API SPData " + JSON.stringify(SPData));

		const SPResult = await paymentRepository.insertUpdatePayment(SPData);

		this.logger.info("/payment API SPResult " + JSON.stringify(SPResult));

		if (commonUtility.strictCompare(commonUtility.extractSqlOutputFromObject(SPResult), "payment updated successfully")) {

			return response.success.send(ctx, { data: returnData[1] });
		} else {

			return response.success.send(ctx, { data: SPResult });
		}
	} else {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}
};


module.exports.download = async (ctx) => {
	let requestBody = ctx.params;

	const { multitenancyId, userId, client } = ctx.meta.details.user;
	let applicantCultureCode = await applicationRepository.getApplicantCultureCode({ applicantGroupAlphId: requestBody.applicantGroupAlphId, multitenancyId }, client);

	let getCallsArr = [
		paymentRepository.getEmailData({
			applicantGroupAlphId: requestBody.applicantGroupAlphId,
			cultureCode: applicantCultureCode.masterCode,
			multitenancyId,
			userId
		}, client),
		masterRepository.getEmailTemplate({
			templateName: "Online_PDF_Payment_Success",
			multitenancyId,
			cultureCode: applicantCultureCode.masterCode,
		}, client)
	];

	let getCallsArrResult = await Promise.all(getCallsArr);
	let applicantsArr = getCallsArrResult[0];

	if (applicantsArr.length <= 0) {
		throw new response.error.APIError(statusCode.HttpStatus[404].RECEIPT_DATA_NOT_FOUND);
	}
	let formattedData = formatDataForReceipt(applicantsArr);
	let emailTempalteObj = getCallsArrResult[1][0];
	Object.assign(formattedData, { client, languageCode: emailTempalteObj.languageCode });

	let primaryApplicant = applicantsArr[0];
	let template = handlebar.compile(emailTempalteObj.body);

	handlebar.registerHelper("inc", function (value) {
		return parseInt(value) + 1;
	});

	let data = pdfDataBinding(primaryApplicant, formattedData);
	let html = template(data.dataBinding);
	return commonUtility.generatePDF(html);
};


module.exports.getOriginKeys = async (ctx) => {
	return response.success.send(ctx, {
		data: JSON.parse(await adyenWorker.getOriginKeys(ctx.params.domains)),
	});
};

module.exports.submit = async function (ctx) {

	let requestBody = ctx.params;

	let languageCode = requestBody.languageCode;
	const { multitenancyId, userId, cultureCode, client } = ctx.meta.details.user;
	// Get Applications Details By ApplicationGroupId
	let getCallsArr = [
		await paymentRepository.getPaymentByCondition({
			applicantGroupAlphId: requestBody.applicantGroupAlphId,
			multitenancyId,
			userId
		}, client),

		await masterRepository.getPaymentGateway({
			multitenancyId
		}, client),

		await commonRepository.getProductConfig({
			keyName: "payment_gateway_provider", multitenancyId
		}, client)
	];

	let getCallsArrResult = await Promise.all(getCallsArr);

	let paymentDBResult = getCallsArrResult[0];

	this.logger.info("/submit API paymentDBResult " + JSON.stringify(paymentDBResult));

	if (!paymentDBResult) {
		throw new response.error.APIError(statusCode.HttpStatus[404].SUBMIT_PAYMENT_DATA_NOT_FOUND);
	}
	paymentDBResult = paymentDBResult[0];
	if (paymentDBResult && paymentDBResult.isPaid) {
		throw new response.error.APIError(statusCode.HttpStatus[409].ALREADY_PAID);
	}

	// INSERT  TrnPaymentLog
	let result = await callPGSubmit(getCallsArrResult[2].keyValue, getCallsArrResult[1][0],
		{
			originUrl: commonUtility.frontendURLByMission(client, "", languageCode),
			returnUrl: commonUtility.frontendURLByMission(client, appConfig.angular.payment_confirmation, languageCode),
			successUrl: commonUtility.frontendURLByMission(client, appConfig.angular.payment_confirmation, languageCode),
			failureUrl: commonUtility.frontendURLByMission(client, appConfig.angular.payment_confirmation, languageCode),
		}
		, { multitenancyId, client, userId, cultureCode }, paymentDBResult, requestBody, this.logger);

	if (result) {

		paymentRepository.updateAddress(Object.assign(requestBody.address, { multitenancyId, userId, applicantGroupAlphId: requestBody.applicantGroupAlphId }), client);

		let enableDummyNotificationCall = false;
		if (commonUtility.strictCompare(getCallsArrResult[2].keyValue, "adyen")) {

			if (commonUtility.strictCompare(result.resultCode, "RedirectShopper")) {
				return response.success.send(ctx, { data: result.action });
			} else {

				if (enableDummyNotificationCall) {
					let data = {
						success: "false",
						multitenancyId: multitenancyId,
						client: client,
						webRefNo: paymentDBResult.webRefNo,
						cultureCode: cultureCode,
						amoutObj: {
							currency: requestBody.currencyCode,
							value: Math.round((paymentDBResult.amount) * 100)
						},
						reference: paymentDBResult.orderId
					};
					if (commonUtility.strictCompare(result.resultCode, "Authorised")) {
						data.success = "true";
						data.eventCode = "AUTHORISATION";
					}

					let response = await dummyNotificationCall(data, ctx, "adyen");
					if (commonUtility.strictCompare(response, "[accepted]")) {
						return response.success.send(ctx, { data: result });
					}
				} else {
					return response.success.send(ctx, { data: result });
				}

			}
		} else if (commonUtility.strictCompare(getCallsArrResult[2].keyValue, "checkout")) {
			if (enableDummyNotificationCall) {
				let data = {
					amount: paymentDBResult.amount,
					metadata: {
						"Udf1": paymentDBResult.webRefNo,
						"Udf2": client,
						"Udf3": multitenancyId,
						"Udf4": cultureCode
					},
					reference: paymentDBResult.orderId,
					secretKey: getCallsArrResult[1][0].sharedSecretKey
				};
				let result = await dummyNotificationCall(data, ctx, "checkout");
				if (commonUtility.strictCompare(result, "[accepted]")) {

					return response.success.send(ctx, { data: result });
				}
			} else {
				return response.success.send(ctx, { data: result });
			}

		}
	} else {
		throw new response.error.APIError(statusCode.HttpStatus[424].PAYMENT_FAILED);
	}
};

module.exports.validation = async function (ctx) {
	const { client, userId, multitenancyId } = ctx.meta.details.user;
	const dbResult = await paymentRepository.validation({ userId, multitenancyId, applicantGroupAlphId: ctx.params.applicantGroupAlphId }, client);

	if (dbResult && dbResult.length <= 0) {
		throw new response.error.APIError(statusCode.HttpStatus[404].PRE_PAYMENT_DATA_NOT_FOUND);
	}
	let applicantLengh = dbResult.length;
	let formattedApplicants = [];
	let isValidationFailed = 0;
	for (let index = 0; index < applicantLengh; index++) {
		let applicantObj = dbResult[index];
		if (commonUtility.strictCompare(applicantObj.SqlOutput, "ASAN_SESSION_EXPIRED")) {
			let validateInputObj = {
				client,
				userId,
				multitenancyId,
				applicationAlphId: applicantObj.applicationId,
				ipAddress: ctx.meta.ipAddress,
			};
			const validateStatus = await validationWorker.initValidationForApplicant(validateInputObj, this.logger);
			if (validateStatus && validateStatus.message) {
				isValidationFailed += 1;
				applicantObj.applicationAlphId = applicantObj.applicationId;
				applicantObj.message = validateStatus.message.value;
				applicantObj.displayMessage = true;
				delete applicantObj.SqlOutput;
				delete applicantObj.applicationId;
				formattedApplicants.push(applicantObj);
			}
		} else if (!commonUtility.strictCompare(applicantObj.SqlOutput, "SUCCESS")) {
			isValidationFailed += 1;
			applicantObj.applicationAlphId = applicantObj.applicationId;
			applicantObj.message = applicantObj.SqlOutput;
			delete applicantObj.SqlOutput;
			delete applicantObj.applicationId;
			formattedApplicants.push(applicantObj);
		}
	}
	return response.success.send(ctx, { data: { isError: isValidationFailed > 0, applicants: formattedApplicants } });
};

module.exports.routeFees = async (ctx) => {

	const dbResult = await paymentRepository.getRouteFees(Object.assign(ctx.meta.details.user,
		ctx.params), ctx.meta.details.user.client);
	let total = 0.00;
	let dbResLength = dbResult.length;
	for (let index = 0; index < dbResLength; index++) {
		let serviceObj = dbResult[index];
		if (serviceObj.serviceFee) {
			total += serviceObj.serviceFee;
		}
		if (serviceObj.taxPercentage || serviceObj.taxAmount) {
			total += +calculateTax(serviceObj.serviceFee, serviceObj.taxPercentage, serviceObj.taxAmount);
		}
	}
	if (dbResult && dbResult.length <= 0) {
		throw new response.error.APIError(statusCode.HttpStatus[404].DATA_NOT_FOUND);
	}
	return response.success.send(ctx, { data: { total: `${dbResult[0].currencyName} ${commonUtility.setDecimal(total)}` } });
};


/**
 * This function is only for dummy notification
 * @param {Object} requestBody: The data using which hash is to be generated
 * @param  {String} secretKey: The scert key to be used
 * @returns {String} The generated hashdd
 */
let generateHashValue = (requestBody, secretKey) => {

	return (crypto.createHmac(hmacConfig.alogrithm, secretKey).update(JSON.stringify(requestBody)).digest(hmacConfig.buffer_encoding)).toUpperCase();
};

/* eslint-disable */
const alreadyPaid = async (ctx, paymentDBResult, _this) => {
	const { multitenancyId, userId, client, cultureCode } = ctx.meta.details.user;
	const requestBody = ctx.params;

	let orderId = (paymentDBResult && paymentDBResult.orderId ? paymentDBResult.orderId : commonUtility.getUniqueID());

	if (commonUtility.isEmptyArray(paymentDBResult)) {
		paymentDBResult.userId = userId;
		paymentDBResult.applicantGroupAlphId = requestBody.applicantGroupAlphId;
		paymentDBResult.orderId = orderId
	}

	const dbResult = await paymentRepository.getApplicationsAlphIds({
		multitenancyId,
		applicantGroupAlphId: requestBody.applicantGroupAlphId,
		userId
	}, client);

	const applicants = [];
	let prefix="";
	if(client=="qat"){
	let visaCatgName=commonRepository.getVisaCategoryName({applicationAlphId:dbResult[0].applicationAlphId,multitenancyId:multitenancyId}, client);
		if(visaCatgName[0].masterCode=="BUSINESS"){
			prefix = await commonRepository.getProductConfig({
				keyName: "Webref_prefix_er"
			}, userContext.client);
		}else{
			prefix = await commonRepository.getProductConfig({
				keyName: "Webref_prefix_tl"
			}, userContext.client);
		}
	}
	else{
		prefix = await commonRepository.getProductConfig({
			keyName: "Webref_prefix",
		}, client);
	}
	for (let i = 0; i < dbResult.length; i++) {
		applicants.push({
			"applicationAlphId": dbResult[i].applicationAlphId,
			"webRefNo": generateWebRefNo(prefix ? prefix.keyValue : null),
			"serviceArr": [
				{ "serviceId": 1, "serviceFeesWithoutTax": 0.00, "serviceFeesWithTax": 0.00, "taxArr": [] },
			]
		});
	}

	let SPData = {
		client,
		multitenancyId,
		userId,
		applicantGroupAlphId: requestBody.applicantGroupAlphId,
		orderId,
		paymentGatewayId: 1,
		transactionDate: commonUtility.getCurrentDate(null),
		transactionAmount: 0,
		currencyId: 1,
		modeOfPayment: 0,
		jsonData: { applicants }
	};

	SPData.isPrivacyAccepted = !!requestBody.isPrivacyAccepted;
	SPData.cultureCode = cultureCode;

	_this.logger.info("/payment API SPData " + JSON.stringify(SPData));
	const SPResult = await paymentRepository.insertUpdatePayment(SPData);
	_this.logger.info("/payment API SPResult " + JSON.stringify(SPResult));

	if (commonUtility.strictCompare(commonUtility.extractSqlOutputFromObject(SPResult), "payment updated successfully")) {
		ctx.params.paymentDBResultObj = paymentDBResult;
		ctx.params.disabledPaymentGateway = true;
		const paymentNotificationResult = await ctx.call("v1.payment.notification", ctx.params);
		return response.success.send(ctx, { data: paymentNotificationResult });
	} else {
		return response.success.send(ctx, { data: SPResult });
	}
};
