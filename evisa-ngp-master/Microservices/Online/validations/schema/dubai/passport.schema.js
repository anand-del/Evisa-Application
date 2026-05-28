const patterns = require("./../../../regular-expressions");

/**
 * Passport Service
 * Parameters validation for Passport Service
 */
module.exports = {
	"v1.passport.upsertPassport": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		passportSample: { type: "any", optional: true },
		passportTypeId: { type: "number", required: true },
		passportNumber: { type: "string", required: true, pattern: patterns.passportNumberWithSpaces, min: 5, max: 9 },
		previousNationalityId: { type: "number", required: true },
		givenName: { type: "string", required: true, pattern: patterns.name, min: 1, max: 40 },
		middleName: { type: "string", optional: true, empty: true, pattern: patterns.name, min: 0, max: 40 },
		surName: { type: "string", required: true, pattern: patterns.name, min: 1, max: 40 },
		dateOfBirth: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		birthCountryId: { type: "number", required: true },
		placeOfBirth: { type: "string", required: true, pattern: patterns.place, min: 1, max: 40 },
		genderId: { type: "number", required: true },
		issuedBy: { type: "number", required: true },
		issueDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		expiryDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		placeOfIssue: { type: "string", required: true, pattern: patterns.place, min: 1, max: 50 },
		isDraft: { type: "boolean", optional: true },
		stage: { type: "string", required: true, min: 1, max: 50, pattern: patterns.alphabets },
	},
	"v1.passport.getPassport": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	},
};
