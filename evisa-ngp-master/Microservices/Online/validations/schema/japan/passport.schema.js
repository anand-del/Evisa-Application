const patterns = require("./../../../regular-expressions");

/**
 * Applicant-details Service
 * Parameters validation for Applicant-details
 */
module.exports = {
	"v1.passport.upsertPassport": {
		$$strict: true,
		givenName: { type: "string", required: true, pattern: patterns.alphaSpecialCharJpn, min: 1, max: 100 },
		surName: { type: "string", required: true, optional: false, empty: true, pattern: patterns.alphaSpecialCharJpn, min: 0, max: 100 },
		kanjiSurname: { type: "string", required: false, optional: true, empty: true, min: 0, max: 100 },
		kanjiGivenName: { type: "string", required: false, optional: true, empty: true, min: 0, max: 100 },
		formerSurname: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphaSpecialCharJpn, min: 0, max: 100 },
		formerGivenName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphaSpecialCharJpn, min: 0, max: 100 },
		genderId: { type: "number", required: true },
		dateOfBirth: { type: "object",	required: true, props: { year: "number", month: "number", day: "number" } },
		currentNationalityId: { type: "number", required: false, optional: true },
		nationalityAtBirthId: { type: "number", required: false, optional: true },
		placeOfBirth: { type: "string", required: false, optional: true },
		passportIssuedBy: { type: "number", required: true, pattern: patterns.numbers },
		passportPlaceOfIssue: { type: "string", required: true, pattern: patterns.alphaSpecialCharJpn },
		passportIssuedByOther: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphaSpecialCharJpn },
		certificateOfEligibilityNumber: { type: "string", required: true, optional: false },
		passportNumber: { type: "string", required: true, pattern: patterns.spanishPassportNumber, min: 1, max: 100, },
		expiryDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		issueDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		presentAddress: { type: "string", required: false,  optional: true, pattern: patterns.address, min: 1, max: 100 },
		maritalStatusId: { type: "number", required: true, pattern: patterns.numbers },
		maritalStatusOthers: { type: "string", required: false, optional: true },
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
