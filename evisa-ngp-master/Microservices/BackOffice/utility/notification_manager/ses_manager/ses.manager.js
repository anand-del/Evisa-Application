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

const configuration = configurationFactory().aws_config;

// Decrypt - AWS SES ACCESS_KEY and SECRET_KEY
configuration.AWS.accessKey = encryption.decrypt(configuration.AWS.accessKey);
configuration.AWS.secretKey = encryption.decrypt(configuration.AWS.secretKey);

// Configure AWS SDK
AWS.config.update({
	region: "eu-west-2",
	accessKeyId: configuration.AWS.accessKey,
	secretAccessKey: configuration.AWS.secretKey,
});

const SES = new AWS.SES({ apiVersion: "latest" });

// create Nodemailer SES transporter
let transporter = nodemailer.createTransport({
    SES: new AWS.SES({
        apiVersion: 'latest'
    })
});

module.exports.sendEmailWithAttachment = async ({ to, cc, bcc, html, body, subject, from, attachments }) => {
	try{
		const mailOptions = {
			from: from, //no-reply@vfsglobal.com ,no-reply@jusour.qa TO DO CHANGE TO PROPER EMAIL ONCE WE HAVE VALID EMAIL
			to: to,
			cc: cc,
			bcc: bcc,
			subject: subject,
			html: html,
			ses:{},
			attachments: attachments
		}	
		const data = await transporter.sendMail(mailOptions);	
		console.log(data)	//eslint-disable-line
		return data;
	}
	catch(err){
		console.log(err)	//eslint-disable-line
		return err;
	}
	
};