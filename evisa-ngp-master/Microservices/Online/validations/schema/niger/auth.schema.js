const patterns = require("./../../../regular-expressions");
const { configurationFactory } = require("./../../../factories");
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
		firstName: { type: "string", required: false, optional: true },
		lastName: { type: "string", required: false, optional: true },
		client: { type: "string", required: true, pattern: patterns.alphabets, enum: clientNames },
		countryCode: { type: "string", required: true, min: 1, max: 6, pattern: patterns.isdCode },
		cultureCode: { type: "string", required: true, min: 2, max: 6, pattern: patterns.cultureCode },
		email: { type: "email", required: true,  min: 4, max: 50 },
		mobileNumber: { type: "string", required: true, min: 4, max: 15, pattern: patterns.phoneNumber },
		source: { type: "string", optional: true, min: 1, max: 200, pattern: patterns.userAgent },
		nationalityId: { type: "number", required: true , pattern: patterns.numbers },
		supportCookies: { type: "boolean", optional: true },
		supportJavaScript: { type: "boolean", optional: true },
		recaptcha: { type: "string", optional: true },
		DateofBirth: { type: "string", required: false , optional: true }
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
		firstName: { type: "string", required: false, optional: true },
		lastName: { type: "string", required: false, optional: true },
		email: { type: "email", required: true, min: 4, max: 50 },
		DateofBirth: { type: "string", required: false , optional: true },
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
		cultureCode: { type: "string", required: true, pattern: patterns.cultureCode, min: 2, max: 6, },
		email: { type: "email", required: true, min: 4, max: 50 },
		OTP: { type: "string", required: true, pattern: patterns.numbers, min: 4, max: 8 },
		client: { type: "string", required: true, pattern: patterns.alphabets, enum: clientNames },
		supportCookies: { type: "boolean", optional: true },
		supportJavaScript: { type: "boolean", optional: true },
		languageCode: { type: "string", required: true, min: 1, max: 10 , pattern: patterns.languageCode },
		source: { type: "string", required: true, min: 4, max: 200 },
		recaptcha: { type: "string", optional: true }
	},
	"v1.auth.logout": {
		$$strict: true,
		source: { type: "string", required: true, min: 4, max: 200 }
	},
	"v1.auth.checkEmailExist": {
		$$strict: true,
		cultureCode: { type: "string", required: true, pattern: patterns.cultureCode, min: 2, max: 6, },
		email: { type: "email", required: true, min: 4, max: 50 },
		client: { type: "string", required: true, pattern: patterns.alphabets, enum: clientNames }
	}
};
