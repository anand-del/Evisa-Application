/**
 * @module EmailRepository
 * @description Respository for Email
 * @author KenySushant
 */
const sqlProcess = require("./../../database_adapters/mssql/index");

module.exports.getEmailTemplateByName = async (emailTemplateName, multitenancyId, client, cultureCode) => {
	const query = `SELECT DISTINCT id, masterCode, subject, fromMail, body, toMail, cc, bcc, subject,
                    body, attachmentPath, displayName, languageCode 
                   FROM LstEmailTemplates
				   WHERE isActive = @isActive AND masterCode = @emailTemplateName AND multitenancyId = @multitenancyId 
				   AND cultureCode=@cultureCode`;

	const values = [
		{ key: "isActive", value: 1 },
		{ key: "emailTemplateName", value: emailTemplateName },
		{ key: "multitenancyId", value: multitenancyId },
		{ key: "cultureCode", value: cultureCode }
	];

	const data = await sqlProcess.executeQuery(query, values, client);

	if (data && data.recordset && data.recordset.length) {
		return data.recordset[0];
	}

	return null;
};
