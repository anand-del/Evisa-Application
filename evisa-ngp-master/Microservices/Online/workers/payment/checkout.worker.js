/**
 * Created by KanchanA on 01-06-2020
 */


const crypto = require( "crypto" );

const { Checkout } = require( "checkout-sdk-node" );

const paymentWorker = require( "./payment.worker" );
const { paymentRepository,masterRepository } = require( "./../../repositories" );
const { commonUtility } = require( "./../../utility" );

const { configurationFactory } = require( "./../../factories" );
const hmacConfig = configurationFactory().app_config.hmac;

let cko;

/**
 * This function is used to create the instance of Checkout
 *
 * @param {Object} paymentGatewayObj: Config data required for instance creation
 * @returns {any} Returns the instance og PG
 */
let createCheckoutInstance = ( paymentGatewayObj ) => {

	if (commonUtility.isEmptyObject( cko ) ) {

		cko = new Checkout( paymentGatewayObj.sharedSecretKey );
	}
};

module.exports.submit = async ( requestBody,paymentDBResult,dataObj,paymentGatewayObj,userContext, logger ) => {

	createCheckoutInstance( paymentGatewayObj );

	let dataToSendObj = {
		"source": {
			"type": requestBody.type
		},
		"amount": Math.round( ( paymentDBResult.amount ) * 100 ),
		"currency": paymentGatewayObj.currencyCode,
		"reference": paymentDBResult.orderId,
		"metadata": {
			"udf1": paymentDBResult.webRefNo,
			"udf2": userContext.client,
			"udf3": userContext.multitenancyId,
			"udf4": userContext.cultureCode

		},
		"success_url": dataObj.successUrl,
		"failure_url": dataObj.failureUrl
	};
	if ( requestBody.token ) {
		dataToSendObj.source.token = requestBody.token;
	}

	// 3d is enabled for card payment only
	if ( commonUtility.strictCompare(requestBody.type , "token" )) {
		Object.assign( dataToSendObj,{
			"3ds": {
				"enabled": true
			}
		} );
	}
	// for Wallet(paypal)
	if ( commonUtility.strictCompare(requestBody.type , "paypal") ) {
		dataToSendObj.source.invoice_number = requestBody.invoiceNumber;
	}
	// for NetBanking(Ideal)
	if ( commonUtility.strictCompare(requestBody.type , "ideal") ) {
		dataToSendObj.source.bic = requestBody.bic;
		dataToSendObj.source.description = "order referenceNo";
	}

	paymentWorker.paymentLog( Object.assign( userContext,{ orderId: paymentDBResult.orderId } ),JSON.stringify( dataToSendObj ),null );
	logger.info("/ submit API data to send: "+ JSON.stringify(dataToSendObj));

	try {
		return await cko.payments.request( dataToSendObj );
	} catch ( err ) {
		logger.error("/ submit API err: "+ JSON.stringify(err));
		return err.name;
	}


};

module.exports.token = async ( requestBody,applicantsObj,paymentGatewayObj ) => {

	createCheckoutInstance( paymentGatewayObj );


	let dataToSendObj = {};
	if ( commonUtility.strictCompare( requestBody.type , "applepay") ) {
		dataToSendObj = {
			"type": requestBody.type,
			"token_data": {
				"version": "EC_v1",
				"data": requestBody.data,
				"signature": requestBody.signature,
				"header": {
					"ephemeralPublicKey": requestBody.ephemeralPublicKey,
					"publicKeyHash": requestBody.publicKeyHash,
					"transactionId": requestBody.transactionId
				}
			}
		};
	} else if ( commonUtility.strictCompare(requestBody.type , "googlepay") ) {
		dataToSendObj = {
			"type": requestBody.type,
			"token_data": {
				"protocolVersion": "ECv1",
				"signature": requestBody.signature,
				"signedMessage": requestBody.signedMessage
			}
		};
	}

	try {
		return await cko.tokens.request( dataToSendObj );
	} catch ( err ) {
		return err.name;
	}
};

module.exports.notification = async ( ctx, logger ) => {

	logger.info("/ notification API getting called in checkout");

	let requestBody = ctx.params;
	let header = ctx.meta.headers;
	let requestObjData = requestBody.data;
	requestObjData=JSON.stringify(requestObjData);
	requestObjData=JSON.parse(requestObjData);

	let webRefNo = requestObjData.metadata.Udf1,client = requestObjData.metadata.Udf2,
		multitenancyId = requestObjData.metadata.Udf3,
		cultureCode = requestObjData.metadata.Udf4;

	let paymentGatewayDBResult = await masterRepository.getPaymentGateway( {
		multitenancyId
	},client );

	logger.info("/ notification API getting called in checkout:webRefNo "+webRefNo );

	paymentGatewayDBResult = paymentGatewayDBResult[ 0 ];

	if ( !commonUtility.isEmptyObject( paymentGatewayDBResult ) ) {
		let requestHash = header[ "cko-signature" ];

		if ( commonUtility.strictCompare( requestBody.type,"payment_approved" ) && ! requestObjData.risk.flagged
			&& commonUtility.strictCompare( requestObjData.response_code,"10000" )
			&& validateRequest( requestBody,paymentGatewayDBResult.sharedSecretKey,requestHash.toUpperCase() ) ) {

			let paymentDBResult = await paymentRepository.getPaymentByCondition( {
				webRefNo,
				multitenancyId,
				orderId: requestObjData.reference
			},client );

			let paymentDBResultObj = paymentDBResult[ 0 ];
			paymentWorker.paymentLog( Object.assign( { multitenancyId, client, userId: paymentDBResultObj.userId },{ orderId: requestObjData.reference } ),null,JSON.stringify(Object.assign({},{ requestBody: JSON.stringify( requestBody ), header })) );

			return [ true,paymentDBResultObj,{
				multitenancyId,client,cultureCode,
				transactionId: requestBody.data.id.toUpperCase(),
				transactionDate: requestBody.created_on,
				transactionResult: requestObjData.response_summary
			} ];

		}else{
			return [false];
		}
	}
};

/**
 * This function is use to validate the request body
 *
 * @param {Object} requestBody The json request
 * @param {Object} secretKey The secret key
 * @param {Object} webHookSign The sinature to be validated against
 * @returns {boolean} Returns the result of hashing
 */
let validateRequest = ( requestBody,secretKey,webHookSign ) => {
	let generatedHashValue = ( crypto.createHmac( hmacConfig.alogrithm,secretKey ).update( JSON.stringify(requestBody) ).digest( hmacConfig.buffer_encoding ) ).toUpperCase();
	return commonUtility.strictCompare( webHookSign,generatedHashValue );

};
