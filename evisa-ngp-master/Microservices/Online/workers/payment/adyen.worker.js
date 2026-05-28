/**
 * Created by KanchanA on 01-06-2020
 */

const querystring = require("querystring");
const moment = require("moment");
const crypto = require("crypto");
const Request = require("request-promise");
let stringBuilder = require("string-builder");

const { Client, Config, CheckoutAPI } = require("@adyen/api-library");
const config = new Config();

const paymentWorker = require("./payment.worker");
const { paymentRepository, masterRepository, commonRepository } = require("./../../repositories");
const { commonUtility } = require("./../../utility");

const { configurationFactory } = require("./../../factories");
const hmacConfig = configurationFactory().app_config.hmac;

let checkout;

/**
 *  This function is use to generate the merchant signature for Adyen HPP
 *
 * @param {Object} data: The data to be used for generation
 * @returns {any} Returns the signature
 */
let generateMerchantSign = (data) => {

	let shipBeforeDate = moment.utc();
	let sessionValidity = moment(shipBeforeDate).add(2, "days").format();
	shipBeforeDate = shipBeforeDate.format();
	const queryParams = {
		"currencyCode": data.currencyCode,
		"merchantAccount": data.paymentGateWayDetails.merchantId,
		"merchantReference": data.orderId,
		"paymentAmount": data.amount,
		"sessionValidity": sessionValidity,
		"shipBeforeDate": shipBeforeDate,
		"shopperEmail": data.userEmail,
		"skinCode": data.paymentGateWayDetails.accessCode,
		"metadata.multitenancyId": data.metaData.multitenancyId,
		"metadata.client": data.metaData.client,
		"metadata.webRefNo": data.metaData.webRefNo,
		"metadata.cultureCode": data.metaData.cultureCode,
		"resURL": data.resUrl
	};

	const sortedQueryParams = {};
	Object.keys(queryParams).sort().forEach((v)=> {
		sortedQueryParams[v] = queryParams[v];
	});
	let keyStrBuilder = new stringBuilder();
	let valueStrBuilder = new stringBuilder();

	sortedQueryParams.forEach((value, key)=> {
		keyStrBuilder.append(key);
		keyStrBuilder.append(":");

		if (commonUtility.strictCompare( typeof value , "string") && (value.indexOf(":") != - 1 || value.indexOf("\\") != - 1)) {

			value = value.replace(/\\/g, "\\\\");
			value = value.replace(/:/g, "\\:");
		}
		valueStrBuilder.append(value);
		valueStrBuilder.append(":");

	});

	let signingString = keyStrBuilder.toString() + valueStrBuilder.toString();
	signingString = signingString.substring(0, signingString.length - 1);
	sortedQueryParams.merchantSig = crypto.createHmac(hmacConfig.alogrithm, new Buffer(data.paymentGateWayDetails.sharedSecretKey, hmacConfig.buffer_encoding)).update(signingString).digest(hmacConfig.encoding);

	let paymentUrl = data.paymentGateWayDetails.url + "?" + querystring.stringify(sortedQueryParams);
	return [paymentUrl, sortedQueryParams];

};

/**
 * This function is used to create the instance of adyen
 *
 * @param {Object} paymentGatewayObj: Config data required for instance creation
 * @returns {any} Returns the instance og PG
 */
let createAdyenInstance = (paymentGatewayObj) => {

	if (commonUtility.isEmptyObject(config)) {

		config.apiKey = paymentGatewayObj.apiKey;
		config.merchantAccount = paymentGatewayObj.merchantId;
		const client = new Client({ config });
		client.setEnvironment(paymentGatewayObj.env.toUpperCase());
		checkout = new CheckoutAPI(client);
	}
};

module.exports.payment = async (data, paymentGatewayObj, applicantsArr, userContext, logger) => {

	let enableHPP = await commonRepository.getProductConfig({
		keyName: "Enable_HPP", multitenancyId: userContext.multitenancyId
	}, userContext.client);
	enableHPP = !commonUtility.strictCompare(enableHPP.keyValue,  "0");
	logger.info("/ payment function getting called ");
	logger.info("/ payment enableHPP: " + enableHPP);
	if (enableHPP) {
		let generatedMerchantSignResult = generateMerchantSign({
			orderId: data.orderId,
			amount: Math.round((data.grandTotal) * 100),
			currencyCode: applicantsArr.currencyCode,
			userEmail: applicantsArr.applicants[0].email,
			paymentGateWayDetails: paymentGatewayObj,
			resUrl: data.resUrl,
			metaData: {
				multitenancyId: userContext.multitenancyId,
				client: userContext.client,
				webRefNo: applicantsArr.applicants[0].webRefNo,
				cultureCode: userContext.cultureCode
			}
		});
		logger.info("/ payment generatedMerchantSignResult: " + JSON.stringify(generatedMerchantSignResult));
		return [generatedMerchantSignResult[1], { url: generatedMerchantSignResult[0], enableHPP }];
	} else {

		createAdyenInstance(paymentGatewayObj);
		let paymentData = {
			amount: {
				currency: applicantsArr.currencyCode,
				value: Math.round((data.grandTotal) * 100)
			},
			channel: "Web",
			merchantAccount: config.merchantAccount
		};
		logger.info("/ payment paymentData: " + JSON.stringify(paymentData));
		return await checkout.paymentMethods(paymentData).then((result) => {
			result.originKey = paymentGatewayObj.originKey;
			result.locale = paymentGatewayObj.locale;
			result.enableHPP = enableHPP;

			return [paymentData, result];
		}).catch((err) => {
			return err.message;
		});

	}
};

module.exports.submit = async (requestBody, paymentDBResult, dataObj, paymentGatewayObj, userContext, logger) => {

	createAdyenInstance(paymentGatewayObj);

	let dataToSend = {
		amount: { currency: requestBody.currencyCode, value: Math.round((paymentDBResult.amount) * 100) },
		paymentMethod: requestBody.paymentMethod, // Data object passed from onSubmit event of the front end
		browserInfo: requestBody.browserInfo,
		billingAddress: requestBody.billingAddress,
		channel: "web",
		shopperIP: requestBody.ipAddress,
		origin: dataObj.origin,
		reference: paymentDBResult.orderId,
		merchantAccount: paymentGatewayObj.merchantId,
		returnUrl: dataObj.returnUrl,
		metadata: {
			multitenancyId: userContext.multitenancyId,
			client: userContext.client,
			webRefNo: paymentDBResult.webRefNo,
			cultureCode: userContext.cultureCode
		}
	};

	paymentWorker.paymentLog({
		multitenancyId: userContext.multitenancyId,
		client: userContext.client,
		userId: userContext.userId,
		orderId: paymentDBResult.orderId
	}, JSON.stringify(dataToSend), null);

	logger.info("/ submit API data to send: " + JSON.stringify(dataToSend));
	return await checkout.payments(dataToSend).catch((err) => {
		logger.error("/ submit API err: " + JSON.stringify(err));

		throw err;

	});
};

// Note: This API is used only one time to create the origin key
module.exports.getOriginKeys = async (domains) => {

	return await Request.post({
		"headers": {
			"content-type": "application/json",
			"x-API-key": "AQEuhmfxKYnIYxBFw0m/n3Q5qf3Vfq1+Kp9FWmRalCr+RixgbrZvxf7HEnPzsCDStBDBXVsNvuR83LVYjEgiTGAH-WpOHdcKZA8Nc8rNXpR1RVSPZuc+1KpXxs9ACJeiDwp0=-Wa{8fPqg]Xn4)a3a"
		},
		"url": "https://checkout-test.adyen.com/v1/originKeys",
		"body": JSON.stringify({
			"originDomains": domains
		})
	}, (error, response, body) => {
		if (error) {
			return error;
		}
		return body;
	});

};

module.exports.notification = async function (ctx, logger) {

	let requestBody = ctx.params;
	let header = ctx.meta.headers;

	if (header) {
		let notificationRequestItem = requestBody.notificationItems[0].NotificationRequestItem;
		let additionalData = notificationRequestItem.additionalData;
		additionalData = JSON.stringify(additionalData);
		additionalData = JSON.parse(additionalData);
		let client = additionalData["metadata.client"],// from metadata
			multitenancyId = additionalData["metadata.multitenancyId"],// from metadata
			webRefNo = additionalData["metadata.webRefNo"], // from metadata
			cultureCode = additionalData["metadata.cultureCode"]; // from metadata

		let orderId = notificationRequestItem.merchantReference;

		let paymentGatewayDBResult = await masterRepository.getPaymentGateway({
			multitenancyId
		}, client);

		paymentGatewayDBResult = paymentGatewayDBResult[0];

		if (!commonUtility.isEmptyObject(paymentGatewayDBResult)) {
			let tmp = header.authorization.split(" ");
			let decoded = new Buffer(tmp[1], "base64").toString("ascii");
			let headersValues = decoded.split(":");
			let headers = {
				username: headersValues[0],
				password: headersValues[1]
			};

			if (commonUtility.strictCompare(headers.username, paymentGatewayDBResult.accountUserName)
				&& commonUtility.strictCompare(headers.password, paymentGatewayDBResult.accountPassword)) {

				let paymentDBResult = await paymentRepository.getPaymentByCondition({
					webRefNo,
					multitenancyId,// from metadata
					orderId
				}, client);

				let paymentDBResultObj = paymentDBResult[0];
				if (commonUtility.strictCompare(typeof paymentDBResultObj, "undefined")) {
					logger.error("/notification API Data not found paymentDBResultObj  :" + JSON.stringify(paymentDBResultObj) + " => orderId" + orderId + " multitenancyId: " + multitenancyId + " clinet: " + client);
					return [false];
				}
				if (paymentDBResultObj.isPaid) {
					logger.error("/notification API Payment already done paymentDBResult :" + JSON.stringify(paymentDBResult) + " => orderId" + orderId + " multitenancyId: " + multitenancyId + " clinet: " + client);
					return [false];
				}
				if (!commonUtility.strictCompare(Math.round((paymentDBResultObj.amount) * 100), notificationRequestItem.amount.value)) {
					logger.error("/notification API amount mismatch from DB and API request body, Math.round( ( paymentDBResultObj.amount ) * 100 ):" + Math.round((paymentDBResultObj.amount) * 100) + " notificationRequestItem.amount.value " + notificationRequestItem.amount.value + " => orderId" + orderId + " multitenancyId: " + multitenancyId + " clinet: " + client);
					return [false];
				}
				// INSERT  TrnPaymentLog
				paymentWorker.paymentLog(Object.assign({}, paymentDBResultObj, {
					multitenancyId,
					client
				}), null, JSON.stringify({
					headers: header,
					body: ctx.params
				}));

				if (commonUtility.strictCompare(notificationRequestItem.eventCode, "AUTHORISATION")
					&& commonUtility.strictCompare(notificationRequestItem.success, "true")) {

					return [true, paymentDBResultObj, {
						multitenancyId, client, cultureCode,
						transactionId: notificationRequestItem.pspReference,
						transactionDate: notificationRequestItem.eventDate,
						transactionResult: notificationRequestItem.eventCode
					}];

				} else {
					logger.error("/notification API PG Payment Failed notificationRequestItem:" + JSON.stringify(notificationRequestItem) + " => orderId" + orderId + " multitenancyId: " + multitenancyId + " client: " + client);
					return [false];
				}
			} else {
				logger.error("/notification API Invalid Authorisation header:" + JSON.stringify(headers) + " => orderId" + orderId + " multitenancyId: " + multitenancyId + " client: " + client);
				return [false];
			}
		} else {
			logger.error("/notification API Payment Gateway DB data not found: => orderId" + orderId + " multitenancyId: " + multitenancyId + " client: " + client);
			return [false];
		}
	} else {
		return [false];
	}

};
