/**
 * @module SESManager
 * @description Library for AWS SES Service
 * @author KenySushant
 */
/* eslint-disable */
const AWS = require("aws-sdk");
const util = require("util");
const { configurationFactory } = require("./../../../factories");
const encryption = require("./../../encryption_manager");
const nodemailer = require("nodemailer");

const configuration = configurationFactory();

// Decrypt - AWS SES ACCESS_KEY and SECRET_KEY
const accessKey = encryption.decrypt(configuration.aws_config.access_key);
const secretKey = encryption.decrypt(configuration.aws_config.secret_key);

// Configure AWS SDK
AWS.config.update({
	region:configuration.aws_config.region,
	accessKeyId: accessKey,
	secretAccessKey: secretKey,
});

const SES = new AWS.SES({ apiVersion: "latest" });

// create Nodemailer SES transporter
let transporter = nodemailer.createTransport({
    SES: new AWS.SES({
        apiVersion: 'latest'
    })
});

/**
 * Send email via. Amazon simple email service
 * 
 * @function sendEmail
 * @param {Object} emailDetails Email Details
 * @returns {Object} Sent email details
 */
module.exports.sendEmail = async ({ to, cc, bcc, html, body, subject, from, attachments }) => {
	const params = {
		Destination: { /* required */
			BccAddresses: bcc,
			CcAddresses: cc,
			ToAddresses: to
		},
		Message: { /* required */
			Body: { /* required */
				Html: {
					Charset: "UTF-8",
					Data: html
				}
			},
			Subject: {
				Charset: 'UTF-8',
				Data: subject
			}
		},
		Source: 'no-reply@jusour.qa', /* required */
		ReplyToAddresses: [
			/* more items */
		],
	};

	const data = await SES.sendEmail(params).promise();
	return data;
};

/**
 * Send templated email via. Amazon simple email service
 * 
 * @function sendEmail
 * @param {Object} emailDetails Email Details
 * @returns {Object} Sent email details
 */
module.exports.sendTemplatedEmail = async ({ to, cc, bcc, body, subject, from }) => {
	const params = {
		Destination: { /* required */
			BccAddresses: bcc,
			CcAddresses: cc,
			ToAddresses: to
		},
		Source: "no-reply@jusour.qa", /* required */
		Template: "STRING_VALUE", /* required */
		TemplateData: "STRING_VALUE", /* required */
		ConfigurationSetName: "STRING_VALUE",
		ReplyToAddresses: [
			"STRING_VALUE",
			/* more items */
		],
		ReturnPath: "STRING_VALUE",
		ReturnPathArn: "STRING_VALUE",
		SourceArn: "STRING_VALUE",
		Tags: [
			{
				Name: "STRING_VALUE", /* required */
				Value: "STRING_VALUE" /* required */
			},
			/* more items */
		],
		TemplateArn: "STRING_VALUE"
	};

	const data = await util.promisify(SES.sendTemplatedEmail)(params);
	return data;
};

/**
 * Send bulk templated email via. Amazon simple email service
 * 
 * @function sendEmail
 * @param {Object} emailDetails Email Details
 * @returns {Object} Sent email details
 */
module.exports.sendBulkTemplatedEmail = async ({ to, cc, bcc, body, subject, from }) => {
	const params = {
		Destinations: [ /* required */
			{
				Destination: { /* required */
					BccAddresses: bcc,
					CcAddresses: cc,
					ToAddresses: to
				},
				ReplacementTags: [
					{
						Name: "STRING_VALUE", /* required */
						Value: "STRING_VALUE" /* required */
					},
					/* more items */
				],
				ReplacementTemplateData: "STRING_VALUE"
			},
			/* more items */
		],
		Source: "STRING_VALUE", /* required */
		Template: "STRING_VALUE", /* required */
		ConfigurationSetName: "STRING_VALUE",
		DefaultTags: [
			{
				Name: "STRING_VALUE", /* required */
				Value: "STRING_VALUE" /* required */
			},
			/* more items */
		],
		DefaultTemplateData: "STRING_VALUE",
		ReplyToAddresses: [
			"STRING_VALUE",
			/* more items */
		],
		ReturnPath: "STRING_VALUE",
		ReturnPathArn: "STRING_VALUE",
		SourceArn: "STRING_VALUE",
		TemplateArn: "STRING_VALUE"
	};

	const data = await util.promisify(SES.sendBulkTemplatedEmail)(params);
	return data;
};

module.exports.sendEmailWithAttachment = async ({ to, cc, bcc, html, body, subject, from, attachments }) => {
	const mailOptions = {
		from: "no-reply@jusour.qa", //TO DO CHANGE TO PROPER EMAIL ONCE WE HAVE VALID EMAIL
		to: to,
		cc: cc,
		bcc: bcc,
		subject: subject,
		html: html,
		ses:{},
		attachments: attachments
	};
	const data = await transporter.sendMail(mailOptions);
	return data;
};
