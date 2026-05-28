/**
 * @module SNSManager
 * @description Library for AWS SNS Service
 * @author KenySushant
 */
const AWS = require("aws-sdk");
const moment = require("moment");
const util = require("util");
const { configurationFactory } = require("./../../../factories");
const encryption = require("./../../encryption_manager");

const configuration = configurationFactory().aws_config;

// Decrypt - AWS SNS ACCESS_KEY and SECRET_KEY
configuration.AWS.accessKey = encryption.decrypt(configuration.AWS.accessKey);
configuration.AWS.secretKey = encryption.decrypt(configuration.AWS.secretKey);

// Configure AWS SDK
AWS.config.update({
	region: configuration.AWS.region,
	accessKeyId: configuration.AWS.ACCESS_KEY,
	secretAccessKey: configuration.AWS.SECRET_KEY,
});

const SNS = new AWS.SNS();

module.exports.sendSMS = async (SMSParamsData, addOnData) => {
	//if (!configuration.SMS.ENABLE_SMS) {
	//	throw new Error("SMS service is disabled");
	//}

	let data = { // eslint-disable-line
		applicationId: addOnData.applicationId,
		userId: addOnData.userId,
		createdBy: addOnData.userId,
		createdDateTime: moment()
	};

	const request = {
		Message: SMSParamsData.msg,
		MessageStructure: "",
		PhoneNumber: SMSParamsData.toContactNo.replace("+", "").replace("-", ""),
		Subject: ""
	};

	const acknowledgement = await util.promisify(SNS.publish)(request); // eslint-disable-line
	// Insert acknowledgement into database
};
