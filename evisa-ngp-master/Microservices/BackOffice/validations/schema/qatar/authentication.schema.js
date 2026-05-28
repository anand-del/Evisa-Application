const { configurationFactory } = require("../../../factories");
const patterns = require("../../../regular-expressions");

const configuration = configurationFactory();
const { clients } = configuration.database_config;

const clientNames = clients.map((e) => e.name);

/**
 * Authentication Service
 * Parameters validation for Authentication Service
 */
module.exports = {
	"v1.authentication.login": {
		$$strict: true,
		employeeName: {
			type: "string",
			required: true,
			pattern: patterns.employeeName,
			min: 1,
			max: 50,
		},
		password: {
			type: "string",
			required: true,
			pattern: patterns.validPassword,
			min: 8,
			max: 20,
		},
		cultureCode: {
			type: "string",
			required: true,
			pattern: patterns.cultureCode,
			min: 2,
			max: 10,
		},
		captcha: { type: "string", optional: true, pattern: patterns.token },
		client: { type: "enum", values: clientNames, required: true },
		isComingFromSSO: { type: "boolean", required: true },
	},
	"v1.authentication.changePassword": {
		$$strict: true,
		oldPassword: {
			type: "string",
			required: true,
			pattern: patterns.validPassword,
			min: 8,
			max: 20,
		},
		newPassword: {
			type: "string",
			required: true,
			pattern: patterns.validPassword,
			min: 8,
			max: 20,
		},
		confirmPassword: {
			type: "string",
			required: true,
			pattern: patterns.validPassword,
			min: 8,
			max: 20,
		},
	},
	"v1.authentication.forgotPassword": {
		$$strict: true,
		email: { type: "email", required: true },
		cultureCode: {
			type: "string",
			required: true,
			pattern: patterns.cultureCode,
			min: 2,
			max: 10,
		},
		client: { type: "enum", values: clientNames, required: true },
		employeeName: {
			type: "string",
			required: true,
			pattern: patterns.alphabetsArabic,
			min: 1,
			max: 50,
		},
		captcha: { type: "string", required: true, pattern: patterns.token },
	},
	"v1.authentication.verifyAuth": {
		$$strict: true,
		activationToken: { type: "string", required: true, min: 5 },
		client: { type: "enum", values: clientNames, required: true },
	},
	"v1.authentication.logout": {
		// No Validations
	},
	"v1.authentication.resetpassword": {
		$$strict: true,
		activationToken: { type: "string", required: true, min: 5 },
		password: {
			type: "string",
			required: true,
			pattern: patterns.validPassword,
			min: 8,
			max: 20,
		},
		client: { type: "enum", values: clientNames, required: true },
		captcha: { type: "string", required: true, pattern: patterns.token },
		confirmPassword: {
			type: "string",
			required: true,
			pattern: patterns.validPassword,
			min: 8,
			max: 20,
		},
	},
	"v1.authentication.upsertEmployee": {
		$$strict: true,
		email: { type: "email" },
		password: {
			type: "string",
			optional: true,
			pattern: patterns.validPassword,
			min: 8,
			max: 20,
		},
		employeeName: {
			type: "string",
			pattern: patterns.alphaNumericWithoutSpecialCharacters,
			min: 1,
			max: 50,
		},
		empId: { type: "uuid", optional: true },
		roleId: { type: "number" },
	},
	"v1.authentication.getEmployees": {},
	"v1.authentication.getEmployeeRoles": {},
	"v1.authentication.upsertEmployeeRole": {
		$$strict: true,
		masterCode: {
			type: "string",
			pattern: patterns.alphabetsArabic,
			min: 1,
			max: 20,
		},
		description: {
			type: "string",
			pattern: patterns.alphabetsAndSpecialCharactersArabic,
			min: 1,
			max: 250,
		},
		displayName: {
			type: "string",
			pattern: patterns.alphabetsArabic,
			min: 1,
			max: 500,
		},
		sequenceNumber: [
			{ type: "number" },
			{ type: "string", pattern: patterns.digitsArabic },
		],
		isActive: { type: "number" },
		id: { type: "number", optional: true },
	},
	"v1.authentication.getHierarchyByRoleId": {
		$$strict: true,
		roleId: { type: "number", convert: true },
	},
	"v1.authentication.upsertHierarchyByRoleId": {
		$$strict: true,
		roleId: { type: "number", convert: true },
		applicationHierarchyIDs: { type: "array", items: "number" },
	},
	"v1.authentication.upsertHierarchy": {
		$$strict: true,
		parentId: { type: "number", optional: true },
		name: { type: "string", pattern: patterns.alphabetsArabic, min: 1, max: 50 },
		keyValue: { type: "string", pattern: patterns.alphabetsArabic, min: 1, max: 50 },
		apiUrl: {
			type: "string",
			optional: true,
			pattern: patterns.apiRoute,
			max: 50,
			empty: true,
		},
		routeUrl: {
			type: "string",
			optional: true,
			pattern: patterns.apiRoute,
			min: 1,
			max: 50,
		},
		showSideBar: { type: "number" },
		"fa-icon": {
			type: "string",
			optional: true,
			pattern: patterns.alphabetsArabic,
			min: 1,
			max: 20,
		},
		isActive: { type: "number", optional: true },
		applicationHierarchyId: { type: "number", optional: true },
	},
	"v1.authentication.getStatusByRoleId": {
		$$strict: true,
		roleId: { type: "number", convert: true },
	},
	"v1.authentication.upsertStatusByRoleId": {
		$$strict: true,
		roleId: { type: "number", convert: true },
		statusMappings: { type: "array" },
	},
};
