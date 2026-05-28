/**
 * @module SNSManager
 * @description Library for AWS SNS Service
 * @author KenySushant
 */

const AWS = require("aws-sdk");
const util = require("util");

const { configurationFactory } = require("./../../../factories");
const encryption = require("./../../encryption_manager");

const configuration = configurationFactory();


// Configure AWS SDK
AWS.config.update({
	region: configuration.aws_config.region,
	accessKeyId: encryption.decrypt(configuration.aws_config.access_key),
	secretAccessKey: encryption.decrypt(configuration.aws_config.secret_key),
});

const SNS = new AWS.SNS();

module.exports.sendSMS = async (SMSParamsData) => {
	if (!configuration.SMS.ENABLE_SMS) {
		throw new Error("SMS service is disabled");
	}

	const request = {
		Message: SMSParamsData.msg,
		MessageStructure: configuration.SMS.AWS.MSG_STRUCTURE,
		PhoneNumber: SMSParamsData.toContactNo.replace("+", "").replace("-", ""),
		Subject: configuration.SMS.AWS.SUBJECT_LINE
	};

	await util.promisify(SNS.publish)(request);
};
