const commonModels = require("../commonModels/index");
const { commonUtility, notification, logger } = require("../utility");
const handlebar = require("handlebars");
const config = require("../configuration/configuration")()
const moment = require("moment");
const {extraAddOnsTemplateBindingData} = require('./extraAddOn');


module.exports.sendEmail = async (templateName, addOns, addOnsTemplateBindingData, multitenancyId, client, cultureCode) => {
	const keyName = "static_base_url";
	let [getTemplate, staticBaseUrl]  = await Promise.all([
		commonModels.getTemplate(templateName, multitenancyId, client, cultureCode),
		commonModels.getSchedularConfiguration(keyName, multitenancyId , client)
	]);

    const templateBinding = {
		  Date: commonUtility.getCurrentDate("DD/MM/YYYY"),
		  frontendURL: config.angular.rootUrl + client + "/" + getTemplate.languageCode,
		  assetURL: config.angular.rootUrl + config.asset_url + client,
		  assetGlobalURL: config.angular.rootUrl + config.asset_url,
		  staticBaseUrl: staticBaseUrl.keyValue,
		  currentYear: commonUtility.getCurrentDate("YYYY")
	};

	const hTemplate = handlebar.compile(getTemplate.body[0]);
    const cc = [].concat(getTemplate.cc ? [getTemplate.cc] : [], addOnsTemplateBindingData.cc ? [addOnsTemplateBindingData.cc] : []);

	const emailOptions = {
		from: getTemplate.fromMail,
		subject: getTemplate.subject + ' ' + addOnsTemplateBindingData.VisaNumber,	
		to: addOns.to ? [addOns.to] : [getTemplate.toMail],
		html: hTemplate(Object.assign(templateBinding, addOnsTemplateBindingData)),
		cc,
        bcc: getTemplate.bcc ? [getTemplate.bcc] : [],
        emailTemplateId: getTemplate.id,
        attachments: (addOns.attachment) ? addOns.attachment : null
    };

    await notification.SES.sendEmailWithAttachment(emailOptions);
} 


module.exports.sendAppointmentReportEmail = async (templateName, addOns, addOnsTemplateBindingData, multitenancyId, client, cultureCode, batch) => {
	const keyName = "static_base_url";
	let [getTemplate, staticBaseUrl]  = await Promise.all([
		commonModels.getTemplate(templateName, multitenancyId, client, cultureCode),
		commonModels.getSchedularConfiguration(keyName, multitenancyId , client)
	]);
    
	let fromDate = '';
	let toDate = '';
	if (batch === 1) {
		fromDate = moment().subtract(1, 'days').hours(11).minutes(0).seconds(1).format('DD-MMM-YYYY HH:mm:ss');
		toDate = moment().hours(7).minutes(30).seconds(59).format('DD-MMM-YYYY HH:mm:ss');
	} else {
		fromDate = moment().hours(7).minutes(0).seconds(1).format('DD-MMM-YYYY HH:mm:ss');
		toDate = moment().hours(11).minutes(30).seconds(59).format('DD-MMM-YYYY HH:mm:ss');
	}

    const templateBinding = {
		  Date: commonUtility.getCurrentDate("DD-MMM-YYYY"),
		  frontendURL: config.angular.rootUrl + client + "/" + getTemplate.languageCode,
		  assetURL: config.angular.rootUrl + config.asset_url + client,
		  assetGlobalURL: config.angular.rootUrl + config.asset_url,
		  staticBaseUrl: staticBaseUrl.keyValue,
		  currentYear: commonUtility.getCurrentDate("YYYY"),
		  num: batch,
		  fromDate,
		  toDate
	};

	await extraAddOnsTemplateBindingData(client, templateName, addOnsTemplateBindingData, getTemplate);
	const hTemplate = handlebar.compile(getTemplate.body[0]);
    const cc = [].concat(getTemplate.cc ? getTemplate.cc.split(/\s*,\s*/) : [], addOnsTemplateBindingData.cc ? [addOnsTemplateBindingData.cc] : []);

	const emailOptions = {
		from: getTemplate.fromMail,
		subject: handlebar.compile(getTemplate.subject)(addOnsTemplateBindingData),
		to: addOns.to ? [addOns.to] : [getTemplate.toMail],
		html: hTemplate(Object.assign(templateBinding, addOnsTemplateBindingData)),
		cc,
        bcc: getTemplate.bcc ? [getTemplate.bcc] : [],
        emailTemplateId: getTemplate.id,
        attachments: (addOns.attachment) ? addOns.attachment : null
    };

    logger.info("Email for " + emailOptions.subject + " to " + JSON.stringify(emailOptions.to));
    await notification.SES.sendEmailWithAttachment(emailOptions);

} 

