/**
 * @module SMSManager
 * @description Library for AWS SMS Service
 * @author KenySushant
 */
const AWS = require("aws-sdk");
const util = require("util");
const { configurationFactory } = require("./../../../factories");
const encryption = require("./../../encryption_manager");

const configuration = configurationFactory().aws_config;

// Decrypt - AWS SNS accessKey and secretKey
configuration.AWS.accessKey = encryption.decrypt(configuration.AWS.accessKey);
configuration.AWS.secretKey = encryption.decrypt(configuration.AWS.secretKey);

// Configure AWS SDK
AWS.config.update({
	region: configuration.AWS.region,
	accessKeyId: configuration.AWS.accessKey,
	secretAccessKey: configuration.AWS.secretKey,
});

const SNS = new AWS.SNS();

module.exports.sendSMS = async (message, to, subject) => {
	const params = {
		Message: message,
		MessageStructure: "string",
		PhoneNumber: to,
		Subject: subject
	};

	SNS.setSMSAttributes({
		attributes: {
			DefaultSenderID: "VFS-Global",
			DefaultSMSType: "Transactional"
		}
	});

	const acknowledgement = await util.promisify(SNS.publish)(params);

	return acknowledgement;
};
