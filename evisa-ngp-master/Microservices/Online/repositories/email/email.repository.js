/**
 * @module EmailRepository
 * @description Respository for Email
 * @author KenySushant
 */
const assert = require("assert");
const { commonUtility } = require("./../../utility");
const sqlProcess = require("./../../database_adapters/mssql/index");

module.exports.getEmailTemplateByName = async (queryData, client) => {
	// Validate data
	assert.strictEqual(typeof queryData.template, "string", "Email template name has to be a valid string");
	assert.notStrictEqual(queryData.template, "", "Email template name cannot empty");

	const query = `SELECT DISTINCT id, subject, fromMail, toMail, cc, bcc, subject, languageCode,
                   body, attachmentPath, displayName
                   FROM LstEmailTemplates
                   WHERE isActive = @isActive AND masterCode = @template 
                   AND multitenancyId=@multitenancyId AND cultureCode=@cultureCode`;

	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "cultureCode", value: queryData.cultureCode },
		{ key: "isActive", value: 1 },
		{ key: "template", value: queryData.template }
	];
	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractSingleDataFromQueryOutput(data);
};

module.exports.addToAuditEmail = async (queryData, client) => {

	const query = `
		INSERT INTO AuditEmail (emailTemplateId, emailFrom, emailTo, cc, bcc, subject, body, attachmentPath,errorMessage, createdBy, createdDateTime, multitenancyId, applicationAlphId)
		OUTPUT inserted.auditEmailId
		VALUES (@emailTemplateId, @emailFrom, @emailTo, @cc, @bcc, @subject,@body , @attachmentPath,@errorMessage , @createdBy, GETDATE(), @multitenancyId, @applicationAlphId)
		`;

	const values = [
		{ key: "emailTemplateId", value: queryData.emailTemplateId },
		{ key: "emailFrom", value: queryData.emailFrom },
		{ key: "emailTo", value: queryData.emailTo },
		{ key: "cc", value: queryData.cc },
		{ key: "bcc", value: queryData.bcc },
		{ key: "subject", value: queryData.subject },
		{ key: "body", value: queryData.body },
		{ key: "attachmentPath", value: queryData.attachmentPath },
		{ key: "errorMessage", value: queryData.errorMessage },
		{ key: "createdBy", value: queryData.createdBy },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
	];

	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(data);
};
