const patterns = require("./../../../regular-expressions");

/**
 * Passport Service
 * Parameters validation for Passport Service
 */
module.exports = {
	"v1.passport.upsertPassport": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		salutationId: { type: "number", optional: true },
		passportNumber: { type: "string", required: true, pattern: patterns.passportNumber, min: 1, max: 50 },
		issueDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		expiryDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		maritalStatusId: { type: "number", optional: true, empty: true },
		occupationId: { type: "number", optional: true },
		email: { type: "string", optional: true },
		nationalityISDCode: {
			type: "string",
			optional: true,
		},
		mobileNumber: {
			type: "string",
			optional: true,
		},
		isDraft: { type: "boolean", optional: true },
		stage: { type: "string", required: true, min: 1, max: 50, pattern: patterns.alphabets },
		passportSample: { type: "any", optional: true }
	},
	"v1.passport.getPassport": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	},
};
