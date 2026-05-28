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
		salutationId: { type: "number", optional: true },
		givenName: { type: "string", required: true, pattern: patterns.address, min: 1, max: 300 },
		surName: { type: "string", required: true, pattern: patterns.name, min: 1, max: 300 },
		middleName: { type: "string", required: false, empty: true, optional: true, pattern: patterns.address, min: 0, max: 300 },
		dateOfBirth: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		genderId: { type: "number", required: true },
		passportNumber: { type: "string", required: true, pattern: patterns.passportNumber, min: 5, max: 9 },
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
		relationshipId: { type: "number", optional: true, empty: true },
		issuedAt: { type: "string", required: true },
		nationalityAtBirth: { type: "string", optional: true },
		isDraft: { type: "boolean", optional: true },
		stage: { type: "string", required: true, min: 1, max: 50, pattern: patterns.alphabets },
		passportSample: { type: "any", optional: true }
	},
	"v1.passport.getPassport": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	},
};
