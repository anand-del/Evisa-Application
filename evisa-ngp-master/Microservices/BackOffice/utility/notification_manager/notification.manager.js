/**
 * @module NotificationManager
 * @description Library for Notification Manager
 * @author KenySushant
 */
const SNS = require("./sns_manager");
const SES = require("./ses_manager");
const SMS = require("./sms_manager");

module.exports = {
	SMS,
	SES,
	SNS
};
