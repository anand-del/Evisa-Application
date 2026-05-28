const { configurationFactory } = require("./../../../factories");
const patterns = require("./../../../regular-expressions");

const configuration = configurationFactory();
const { clients } = configuration.database_config;

const clientNames = clients.map(e => e.name);

/**
 * Auth Service
 * Parameters validation for Auth Service
 */
module.exports = {
	"v1.auth.registration": {
		$$strict: true,
		cultureCode: { type: "string", required: true, pattern: patterns.cultureCode, min: 2, max: 10 },
		firstName: { type: "string", required: false, optional: true, pattern: patterns.name, min: 1, max: 40 },
		lastName: { type: "string", required: false, optional: true, pattern: patterns.name, min: 1, max: 40 },
		email: { type: "email", required: true, min: 4, max: 40 },
		mobileNumber: { type: "string", min: 1, max: 12, required: true, pattern: patterns.numbers },
		countryCode: { type: "string", required: true, pattern: patterns.isdCode, min: 1, max: 6 },
		client: { type: "string", required: true, enum: clientNames },
		source: { type: "string", required: false, optional: true, min: 1, max: 200, pattern: patterns.userAgent },
		nationalityId: { type: "number", required: true },
		supportCookies: { type: "boolean", required: false, optional: true },
		supportJavaScript: { type: "boolean", required: false, optional: true },
		recaptcha: { type: "string", optional: true }
	},
	"v1.auth.generateOTP": {
		$$strict: true,
		showOtpSignUp: { type: "boolean", required: false, optional: true },
		client: {
			type: "string",
			required: true,
			pattern: patterns.alphabets,
			enum: clientNames,
		},
		cultureCode: {
			type: "string",
			required: true,
			pattern: patterns.cultureCode,
			min: 2,
			max: 6,
		},
		email: { type: "email", required: true, min: 4, max: 50 },
		languageCode: {
			type: "string",
			optional: true,
			min: 1,
			max: 10,
			pattern: patterns.languageCode,
		},
		countryCode: {
			type: "string",
			optional: true,
			min: 1,
			max: 6,
			pattern: patterns.isdCode,
		},
		mobileNumber: {
			type: "string",
			optional: true,
			min: 4,
			max: 15,
			pattern: patterns.phoneNumber,
		},
		source: {
			type: "string",
			optional: true,
			min: 1,
			max: 200,
			pattern: patterns.userAgent,
		},
		nationalityId: {
			type: "number",
			optional: true,
			pattern: patterns.numbers,
		},
		supportCookies: { type: "boolean", optional: true },
		supportJavaScript: { type: "boolean", optional: true },
		recaptcha: { type: "string", optional: true }
	},
	"v1.auth.login": {
		$$strict: true,
		cultureCode: { type: "string", required: true, pattern: patterns.cultureCode, min: 2, max: 10 },
		email: { type: "email", required: true, min: 4, max: 40 },
		OTP: { type: "string", required: true, min: 8, max: 500, messages: {
			stringMax: "Invalid User/Password",
			stringMin: "Invalid User/Password",
			stringPattern: "Invalid User/Password"
		} },
		client: { type: "string", required: true, enum: clientNames },
		supportCookies: { type: "boolean", required: false, optional: true },
		supportJavaScript: { type: "boolean", required: false, optional: true },
		languageCode: { type: "string", required: true, pattern: patterns.languageCode, min: 2, max: 3 },
		source: { type: "string", required: true, pattern: patterns.userAgent, min: 1, max: 200 },
		residencyCode: { type: "string", required: true, pattern: patterns.languageCode, min: 2, max: 3 },
		missionCode: { type: "string", required: true, pattern: patterns.languageCode, min: 2, max: 3 },
		residencyId: { type: "number", required: true },
		destinationId: { type: "number", required: true },
		recaptcha: { type: "string", optional: true }

	},
	"v1.auth.logout": {
		$$strict: true,
		source: { type: "string", required: true, min: 4, max: 200 }
	},
	"v1.auth.checkEmailExist": {
		$$strict: true,
		cultureCode: { type: "string", required: true, pattern: patterns.cultureCode, min: 2, max: 6, },
		email: { type: "email", required: true, min: 4, max: 40 },
		client: { type: "string", required: true, enum: clientNames },
	}
};
