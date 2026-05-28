const { configurationFactory } = require("./../../../factories");
const patterns = require("./../../../regular-expressions");

const configuration = configurationFactory();
const { clients } = configuration.database_config;

const clientNames = clients.map(e => e.name);

/**
 * Authentication Service
 * Parameters validation for Authentication Service
 */
module.exports = {
	"v1.authentication.login": {
		$$strict: true,
		employeeName: { type: "string", required: true, pattern: patterns.employeeName, min: 1, max: 50 },
		password: { type: "string", required: true, pattern: patterns.validPassword, min: 8, max: 20 },
		cultureCode: { type: "string", required: true, pattern: patterns.cultureCode, min: 2, max: 10 },
		captcha: { type: "string", optional: true, pattern: patterns.token },
		client: { type: "enum", values: clientNames, required: true },
		isComingFromSSO: { type: "boolean", required: true },
	},
	"v1.authentication.changePassword": {
		$$strict: true,
		oldPassword: { type: "string", required: true, pattern: patterns.validPassword, min: 8, max: 20 },
		newPassword: { type: "string", required: true, pattern: patterns.validPassword, min: 8, max: 20 },
		confirmPassword: { type: "string", required: true, pattern: patterns.validPassword, min: 8, max: 20 },
	},
	"v1.authentication.forgotPassword": {
		$$strict: true,
		email: { type: "email", required: true },
		cultureCode: { type: "string", required: true, pattern: patterns.cultureCode, min: 2, max: 10 },
		client: { type: "enum", values: clientNames, required: true },
		employeeName: { type: "string", required: true, pattern: patterns.name, min: 1, max: 50 },
		captcha: { type: "string", required: true, pattern: patterns.token }
	},
	"v1.authentication.verifyAuth": {
		$$strict: true,
		activationToken: { type: "string", required: true, min: 5 },
		client: { type: "enum", values: clientNames, required: true }
	},
	"v1.authentication.logout": {
		// No Validations
	},
	"v1.authentication.resetpassword": {
		$$strict: true,
		activationToken: { type: "string", required: true, min: 5 },
		password: { type: "string", required: true, pattern: patterns.validPassword, min: 8, max: 20 },
		client: { type: "enum", values: clientNames, required: true },
		captcha: { type: "string", required: true, pattern: patterns.token },
		confirmPassword: { type: "string", required: true, pattern: patterns.validPassword, min: 8, max: 20 }
	},
	"v1.authentication.upsertEmployee": {
		$$strict: true,
		email: { type: "email" },
		password: { type: "string", optional: true, pattern: patterns.validPassword, min: 8, max: 20 },
		employeeName: { type: "string", pattern: patterns.name, min: 1, max: 50 },
		empId: { type: "uuid",  optional: true },
		roleId: { type: "number" }
	},
	"v1.authentication.getEmployees": {
	}
};
