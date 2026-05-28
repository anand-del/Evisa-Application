const moment = require("moment");
const { commonUtility  } = require("../../utility");
const { paymentRepository } = require("./../../repositories");
const { configurationFactory } = require("./../../factories");
const paymentWorker = require("./payment.worker");
const appConfig = configurationFactory().app_config;

module.exports = {
	/**
	 * This function will initiate the payment
	 * @param {Object} obj input object
	 * @param {Object} paymentGateWayConfig config object
	 * @param {Object} applicantObj applicant object
	 * @returns {Promise<void>}: Retun null
	 */
	initiatePayment: async function (obj, paymentGateWayConfig, applicantObj){
		let paymentRes = await commonUtility.externalAPICall({
			method: "POST",
			uri: appConfig.PGComponent.domain + appConfig.PGComponent.initiatepayment,
			body: {
				"ClientId": paymentGateWayConfig.accessCode,
				"MerchantId": paymentGateWayConfig.merchantId,
				"MerchantRefNo": applicantObj.applicants[0].webRefNo,
				"timeStamp": moment().format("YYYY-MM-DD"),
				"amount": obj.grandTotal
			},
			strictSSL: false,
			headers: {
				"content-type": "application/json"
			},
			json: true
		});
		if(!paymentRes[0]){
			return  null;
		}
		return paymentRes[1];
	},
	/**
	 * This function is used to send SMS
	 *
	 * @param {Object} obj Data to be sent in the SMS
	 * @returns {Promise<void>}: Retun null
	 */
	trackPaymentStatus: async function (obj) {
		let paymentStatus = await commonUtility.externalAPICall({
			method: "GET",
			uri: appConfig.PGComponent.domain + appConfig.PGComponent.trackstatus + "?RequestRefNo=" + obj.RequestRefNo,
			strictSSL: false,
			json: true
		});
		if (!paymentStatus[0]) {
			return  null;
		}
		return paymentStatus[1];
	},
	/**
	 * Function to update submit payment response
	 * @param { Object } ctx Input Object
	 * @returns {Promise<void>}: Return null
	 */
	notification: async function (ctx) {
		let requestBody = ctx.params;
		let header = ctx.meta.headers;
		const { applicantGroupAlphId, pgStatus } = requestBody;
		const { multitenancyId, client, cultureCode } = (ctx.meta.details) ? (ctx.meta.details.user) : ctx.params;
		let paymentDBResult = await paymentRepository.getPaymentByCondition( {
			applicantGroupAlphId,
			multitenancyId
		}, client );

		let paymentDBResultObj = paymentDBResult[ 0 ];
		paymentWorker.paymentLog( Object.assign( { multitenancyId, client, userId: paymentDBResultObj.userId },{ orderId: paymentDBResultObj.orderId } ),null,JSON.stringify(Object.assign({},{ requestBody: JSON.stringify( requestBody ), header })) );

		return [
			true,
			paymentDBResultObj, {
				multitenancyId: multitenancyId,
				client: client,
				cultureCode: cultureCode,
				transactionId: pgStatus.TransactionId,
				transactionDate: pgStatus.TransactionDate,
				transactionResult: "PAID"
			}];
	}

};
