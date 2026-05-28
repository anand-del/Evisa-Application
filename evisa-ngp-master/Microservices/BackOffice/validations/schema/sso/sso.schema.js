const { configurationFactory } = require("./../../../factories");
const patterns = require("./../../../regular-expressions");

const configuration = configurationFactory();
const { clients } = configuration.database_config;

const clientNames = clients.map(e => e.name);

/**
 * SSO Service
 * Parameters validation for SSO Service
 */
module.exports = {

	"v1.sso.login": {
		$$strict: true,
		employeeName: { type: "string", required: true, pattern: patterns.employeeName, min: 1, max: 50 },
		password: { type: "string", required: true, pattern: patterns.validPassword, min: 8, max: 20 },
		cultureCode: { type: "string", required: true, pattern: patterns.cultureCode, min: 2, max: 10 },
		captcha: { type: "string", required: true, pattern: patterns.token },
		client: { type: "enum", values: clientNames, required: true },
		isComingFromSSO: { type: "boolean", required: true },
	},
	"v1.sso.logout": {
		// No Validations
	},
	"v1.sso.getTenantList": {
		// No Validations
	},

};
