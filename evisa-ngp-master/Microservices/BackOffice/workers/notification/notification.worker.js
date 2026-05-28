/**
 * @module NotificationWorker
 * @description Notification Worker for Notification Service
 * @author KenySushant
 */
const handlebar = require("handlebars");

const { notification, response, commonUtility } = require("../../utility");
const { configurationFactory } = require("../../factories");
const { emailRepository, commonRepository } = require("../../repositories");

const configuration = configurationFactory().app_config;

module.exports.emailWithAmazonSES = async function (ctx) {
	const {
		template,
		addOns,
		addOnsTemplateBindingData,
		client,
		multitenancyId,
		cultureCode,
	} = ctx.params;

	const requiredFields = [template, addOns, addOnsTemplateBindingData, client];
	if (requiredFields.includes(undefined)) {
		throw new Error("Required fields missing");
	}

	if (!template) {
		throw new Error("Invalid Email Template");
	}

	const keyName="static_base_url";
	let [emailTemplate, staticBaseUrl]  = await Promise.all([
		emailRepository.getEmailTemplateByName(template, multitenancyId, client, cultureCode),
		commonRepository.getProductConfig(multitenancyId, keyName, client)
	]);

	if (!emailTemplate) {
		throw new Error("Cannot find email template from the repository");
	}

	const templateBinding = {
		Date: (commonUtility.getCurrentDate("DD/MM/YYYY")),
		frontendURL: configuration.angular.rootUrl + client + "/" + emailTemplate.languageCode,
		assetURL: configuration.angular.rootUrl + configuration.asset_url + client,
		assetGlobalURL: configuration.angular.rootUrl + configuration.asset_url,
		staticBaseUrl: staticBaseUrl.keyValue,
		currentYear: commonUtility.getCurrentDate("YYYY")
	};

	const hTemplate = handlebar.compile(emailTemplate.body[0]);

	const emailOptions = {
		from: emailTemplate.fromMail,
		subject: handlebar.compile(emailTemplate.subject[0])(addOns),
		to: addOns.to ? [addOns.to] : null,
		html: hTemplate(Object.assign(templateBinding, addOnsTemplateBindingData)),
		cc: addOns.cc ? [addOns.cc] : null,
		bcc: emailTemplate.bcc ? [emailTemplate.bcc] : [],
		attachments: addOns.attachment,
	};

	await notification.SES.sendEmailWithAttachment(emailOptions); // eslint-disable-line
};
module.exports.emailWithAmazonSESSubject = async function (ctx) {
	const {
		template,
		addOns,
		addOnsTemplateBindingData,
		client,
		multitenancyId,
		cultureCode,
	} = ctx.params;

	const requiredFields = [template, addOns, addOnsTemplateBindingData, client];
	if (requiredFields.includes(undefined)) {
		throw new Error("Required fields missing");
	}

	if (!template) {
		throw new Error("Invalid Email Template");
	}

	const keyName="static_base_url";
	let [emailTemplate, staticBaseUrl]  = await Promise.all([
		emailRepository.getEmailTemplateByName(template, multitenancyId, client, cultureCode),
		commonRepository.getProductConfig(multitenancyId, keyName, client)
	]);

	if (!emailTemplate) {
		throw new Error("Cannot find email template from the repository");
	}

	const templateBinding = {
		Date: (commonUtility.getCurrentDate("DD/MM/YYYY")),
		frontendURL: configuration.angular.rootUrl + client + "/" + emailTemplate.languageCode,
		assetURL: configuration.angular.rootUrl + configuration.asset_url + client,
		assetGlobalURL: configuration.angular.rootUrl + configuration.asset_url,
		staticBaseUrl: staticBaseUrl.keyValue,
		currentYear: commonUtility.getCurrentDate("YYYY")
	};

	const hTemplate = handlebar.compile(emailTemplate.body[0]);

	const emailOptions = {
		from: emailTemplate.fromMail,
		subject: handlebar.compile(addOns.subject)(addOns),
		to: addOns.to ? [addOns.to] : null,
		html: hTemplate(Object.assign(templateBinding, addOnsTemplateBindingData)),
		cc: addOns.cc ? [addOns.cc] : null,
		bcc: emailTemplate.bcc ? [emailTemplate.bcc] : [],
		attachments: addOns.attachment,
	};

	await notification.SES.sendEmailWithAttachment(emailOptions); // eslint-disable-line
};

