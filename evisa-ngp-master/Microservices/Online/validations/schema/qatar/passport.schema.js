const patterns = require("./../../../regular-expressions");

/**
 * Applicant-details Service
 * Parameters validation for Applicant-details
 */
module.exports = {
	"v1.application.upsertPassport": {
		$$strict: true,
		givenName: { type: "string", required: true, pattern: patterns.alphabetsArabic, min: 1, max: 20 },
		surName: { type: "string", required: true, pattern: patterns.alphabetsArabic, min: 1, max: 20 },
		firstName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabic, min: 0, max: 20 },
		genderId: { type: "number", required: true },
		dateOfBirth: { type: "object",	required: true, props: { year: "number", month: "number", day: "number" } },
		currentNationalityId: { type: "number", required: false, optional: true },
		nationalityAtBirthId: { type: "number", required: false, optional: true },
		placeOfBirth: { type: "number", required: false, optional: true },
		passportIssuedBy: { type: "string", required: true, pattern: patterns.alphabetsArabic },
		passportNumber: { type: "string", required: true, pattern: patterns.alphabetsArabicWithSpace, min: 1, max: 100, },
		expiryDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		issueDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		presentAddress: { type: "string", required: false, optional: true, pattern: patterns.alphabetsAndSpecialCharactersArabic, min: 1, max: 100 },
		maritalStatusId: { type: "number", required: true, pattern: patterns.alphabetsArabicWithSpace },
		maritalStatusOthers: { type: "string", required: false, optional: true },
		fatherName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabic, min: 0, max: 100 },
		motherName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabic, min: 0, max: 100 },
		spouseName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabic, min: 0, max: 100 },
		spouseMaidenName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabic, min: 0, max: 100 },
		spouseNationalityId: { type: "string", required: false, optional: true },
		spouseFirstName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabic, min: 0, max: 100 },
		spouseDateOfBirth: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
		travelDocument: { type: "number", required: false, optional: true },
		travelDocumentOthers: { type: "string", required: false, optional: true },
		isDraft: { type: "boolean", optional: true },
		stage: { type: "string", required: true, pattern: patterns.alphabetsArabic, min: 1, max: 50 },
		passportSample: { type: "any", optional: true, empty: true },
		applicationAlphId: { type: "uuid", required: true },
		passportTypeId: { type: "number", required: false, optional: true, empty: true, pattern: patterns.numbers },
		// issuedAt: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabets },
		middleName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabic },
		thirdName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabic },
		fourthName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabic },

	},
	"v1.application.getPassport": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	},
};
