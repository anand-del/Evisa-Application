const patterns = require("./../../../regular-expressions");

/**
 * Passport Service
 * Parameters validation for Passport Service
 */
module.exports = {
	"v1.passport.upsertPassport": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		passportTypeId: { type: "number", required: true },
		arrivalDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		givenName: { type: "string", required: true, pattern: patterns.name, min: 1, max: 300 },
		surName: { type: "string", required: true, pattern: patterns.name, min: 1, max: 300 },
		dateOfBirth: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		genderId: { type: "number", required: true },
		passportNumber: { type: "string", required: true, pattern: patterns.passportNumber, min: 5, max: 100 },
		issueDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		expiryDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		isDraft: { type: "boolean", optional: true },
		stage: { type: "string", required: true, min: 1, max: 50, pattern: patterns.alphabets },
		passportSample: { type: "any", optional: true }
	},
	"v1.passport.getPassport": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	},
};
