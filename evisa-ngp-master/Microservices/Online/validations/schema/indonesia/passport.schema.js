const patterns = require("./../../../regular-expressions");

/**
 * Applicant-details Service
 * Parameters validation for Applicant-details
 */
module.exports = {
	"v1.passport.upsertPassport": {
		$$strict: true,
		givenName: { type: "string", required: true, pattern: patterns.name, min: 1, max: 40 },
		surName: { type: "string", required: true, optional: true, empty: true, pattern: patterns.name, min: 1, max: 40 },
		maidenName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.name, min: 0, max: 40 },
		genderId: { type: "number", required: true },
		dateOfBirth: { type: "object",	required: true, props: { year: "number", month: "number", day: "number" } },
		placeOfBirth: { type: "string", required: true, pattern: patterns.place, min: 1, max: 300 },
		// currentNationalityId: { type: "number", required: true, pattern: patterns.numbers },
		placeOfIssue: { type: "string", optional: true, pattern: patterns.alphaNumeric, min: 0, max: 50 },
		issuedBy: { type: "number", required: true, pattern: patterns.numbers },
		passportNumber: { type: "string", required: true, pattern: patterns.passportNumber, min: 5, max: 9, },
		expiryDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		occupationId: { type: "number", required: true },
		isDraft: { type: "boolean", optional: true },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		passportSample: { type: "any", optional: true, empty: true },
		applicationAlphId: { type: "uuid", required: true }
	},
	"v1.passport.getPassport": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	},
};
