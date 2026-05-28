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

const configuration = configurationFactory();

// Decrypt - AWS SNS ACCESS_KEY and SECRET_KEY
configuration.SMS.AWS.ACCESS_KEY = encryption.decrypt(configuration.SMS.AWS.ACCESS_KEY);
configuration.SMS.AWS.SECRET_KEY = encryption.decrypt(configuration.SMS.AWS.SECRET_KEY);

// Configure AWS SDK
AWS.config.update({
	region: configuration.SMS.AWS.region,
	accessKeyId: configuration.SMS.AWS.ACCESS_KEY,
	secretAccessKey: configuration.SMS.AWS.SECRET_KEY,
});

const SNS = new AWS.SNS();

module.exports.sendSMS = async (SMSParamsData, addOnData) => {
	if (!configuration.SMS.ENABLE_SMS) {
		throw new Error("SMS service is disabled");
	}

	let data = { // eslint-disable-line
		applicationId: addOnData.applicationId,
		userId: addOnData.userId,
		createdBy: addOnData.userId,
		createdDateTime: moment()
	};

	const request = {
		Message: SMSParamsData.msg,
		MessageStructure: configuration.SMS.AWS.MSG_STRUCTURE,
		PhoneNumber: SMSParamsData.toContactNo.replace("+", "").replace("-", ""),
		Subject: configuration.SMS.AWS.SUBJECT_LINE
	};

	const acknowledgement = await util.promisify(SNS.publish)(request); // eslint-disable-line
	// Insert acknowledgement into database
};
