/**
 * @module SESManager
 * @description Library for AWS SES Service
 * @author KenySushant
 */
/* eslint-disable */
const AWS = require("aws-sdk");
const nodemailer = require('nodemailer');
const encryption = require("./../../encryption_manager");
const configuration = require("../../../configuration/configuration")();
const logger = require("./../../logger_manager");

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

let transporter = nodemailer.createTransport({
    SES: new AWS.SES({
        apiVersion: 'latest'
    })
});

module.exports.sendEmailWithAttachment = async ({ to, cc, bcc, html, body, subject, from, attachments }) => {
    const mailOptions = {
        from: "no-reply@vfsglobal.com",
        to: to,
        cc: cc,
        bcc: bcc,
        subject: subject,
        html: html,
        ses:{},
        attachments: attachments
	}	

    await transporter.sendMail(mailOptions, (err, info) => {   
        if(err){            
            logger.error("Email Error: - " + err);
			return err;
        }        
		return info
    })
};