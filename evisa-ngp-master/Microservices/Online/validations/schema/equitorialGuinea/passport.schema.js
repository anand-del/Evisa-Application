const patterns = require("./../../../regular-expressions");

/**
 * Applicant-details Service
 * Parameters validation for Applicant-details
 */
module.exports = {
	"v1.passport.upsertPassport": {
		$$strict: true,
		givenName: { type: "string", required: true, pattern: patterns.spanishName, min: 1, max: 100 },
		surName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.spanishName, min: 0, max: 100 },
		firstName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.spanishName, min: 0, max: 100 },
		genderId: { type: "number", required: true },
		dateOfBirth: { type: "object",	required: true, props: { year: "number", month: "number", day: "number" } },
		currentNationalityId: { type: "number", required: false, optional: true },
		nationalityAtBirthId: { type: "number", required: false, optional: true },
		placeOfBirth: { type: "string", required: false, optional: true },
		passportIssuedBy: { type: "string", required: true, pattern: patterns.spanishName },
		passportNumber: { type: "string", required: true, pattern: patterns.spanishPassportNumber, min: 1, max: 100, },
		expiryDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		issueDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		presentAddress: { type: "string", required: true, pattern: patterns.spanishAddress, min: 1, max: 100 },
		maritalStatusId: { type: "number", required: true, pattern: patterns.numbers },
		maritalStatusOthers: { type: "string", required: false, optional: true },
		fatherName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.spanishName, min: 0, max: 100 },
		motherName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.spanishName, min: 0, max: 100 },
		spouseName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.spanishName, min: 0, max: 100 },
		spouseMaidenName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.spanishName, min: 0, max: 100 },
		spouseNationalityId: { type: "string", required: false, optional: true },
		spouseFirstName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.spanishName, min: 0, max: 100 },
		spouseDateOfBirth: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
		travelDocument: { type: "number", required: true },
		travelDocumentOthers: { type: "string", required: false, optional: true },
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
