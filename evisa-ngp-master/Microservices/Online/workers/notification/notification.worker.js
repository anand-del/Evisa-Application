/**
 * @module NotificationWorker
 * @description Notification Worker for Notification Service
 * @author KenySushant
 */
const handlebar = require("handlebars");
const { commonUtility } = require("./../../utility");
const { notification } = require("../../utility");
const { emailRepository, commonRepository } = require("../../repositories");

/**
 * Send email using Amazon Simple Email Service
 *
 * @param {Object} ctx Request context
 * @returns {Object} Object with messageId
 *
 * @example
 * const emailConfiguration = {
 * 	template: "<<HTML Template>>",
 * 	addOns: { to: "foo@ahem.email", userId: Date.now() },
 * 	addOnsTemplateBindingData: {
 *    foo: "lorem"
 * 	},
 * 	client: "suriname"
 * };
 *
 * ctx.call("notification.sendEmail", emailConfiguration);
 */
module.exports.emailWithAmazonSES = async function (ctx) {
	const {
		template,
		addOns,
		addOnsTemplateBindingData,
		client,
		userId,
		cultureCode,
		multitenancyId,
		applicationAlphId
	} = ctx.params;
	const requiredFields = [template, addOns, client];

	if (requiredFields.includes(undefined)) {
		throw new Error("Required fields missing");
	}

	let [Template, staticBaseUrl] = await Promise.all([
		emailRepository.getEmailTemplateByName({ template,multitenancyId, cultureCode }, client),
		commonRepository.getProductConfig({ keyName: "static_base_url", multitenancyId }, client)
	]);

	if (!Template) {
		throw new Error("Cannot find email template from the repository");
	}
	const templateBinding = {
		currentDate: commonUtility.formatDate(commonUtility.getCurrentDate("YYYY-MM-DDTHH:mm:ss"), "DD/MM/YYYY"),
		globalAssetURL: commonUtility.assetURLByMission("global"),
		frontendURL: commonUtility.frontendURLByMission(client,"",Template.languageCode ),
		currentYear: commonUtility.getCurrentDate("YYYY"),
		staticBaseUrl: staticBaseUrl.keyValue
	};

	const hTemplate = handlebar.compile(Template.body);

	const emailOptions = {
		from: Template.fromMail,
		subject: handlebar.compile(Template.subject[1])(addOns),
		to: addOns.to ? [addOns.to] : null,
		html: hTemplate(Object.assign(templateBinding, addOnsTemplateBindingData)),
		cc: Template.cc ? [Template.cc] : [],
		bcc: Template.bcc ? [Template.bcc] : [],
		attachments: addOns.attachment,
	};

	const auditEmailData =Object.assign({},emailOptions,{	userId,
		emailTemplateId: Template.id,
		client,multitenancyId,applicationAlphId });

	try {
		await notification.SES.sendEmailWithAttachment(emailOptions);
		addToAuditEmail(auditEmailData);
	} catch (error) {
		auditEmailData.errorMessage = error.message;
		addToAuditEmail(auditEmailData);
	}
};

/**
 * addToAuditEmail
 *
 * @param {object} data AuditEmail Data
 * @returns{null} null
 *
 */
const addToAuditEmail = async function (data) {
	const parameters = {
		"emailFrom": data.from,
		"subject": data.subject,
		"emailTo": data.to,
		"cc": data.cc,
		"bcc": data.bcc,
		"body": data.html,
		"emailTemplateId": data.emailTemplateId,
		"attachmentPath": JSON.stringify(commonUtility.valueOrNull(data.attachments)),
		"errorMessage": commonUtility.valueOrNull(data.errorMessage),
		"createdBy": data.userId,
		"multitenancyId": data.multitenancyId,
		"applicationAlphId": data.applicationAlphId
	};

	await emailRepository.addToAuditEmail(parameters, data.client);

};
