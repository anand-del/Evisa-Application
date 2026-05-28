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
		//dateOfBirth: { type: "object",	required: true, props: { year: "number", month: "number", day: "number" } },
		currentNationalityId: { type: "number", required: false, optional: true },
		nationalityAtBirthId: { type: "number", required: false, optional: true },
		placeOfBirth: { type: "number", required: false, optional: true },
		passportNumber: { type: "string", required: true, pattern: patterns.spanishPassportNumber, min: 1, max: 100, },
		expiryDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		issueDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		maritalStatusId: { type: "number", required: true, pattern: patterns.numbers },
		maritalStatusOthers: { type: "string", required: false, optional: true },
		fatherName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.spanishName, min: 0, max: 100 },
		motherName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.spanishName, min: 0, max: 100 },
		spouseName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.spanishName, min: 0, max: 100 },
		spouseMaidenName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.spanishName, min: 0, max: 100 },
		spouseNationalityId: { type: "string", required: false, optional: true },
		spouseFirstName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.spanishName, min: 0, max: 100 },
		spouseDateOfBirth: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
		travelDocumentOthers: { type: "string", required: false, optional: true },
		isDraft: { type: "boolean", optional: true },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		passportSample: { type: "any", optional: true, empty: true },
		applicationAlphId: { type: "uuid", required: true },
		passportIssuedBy: { type: "string", required: false, optional: true },
		presentAddress: { type: "string", required: false, optional: true },
		travelDocument: { type: "string", required: false, optional: true },
		passportTypeId: { type: "number", required: false, optional: true },
		surNameAtBirth: { type: "string", required: false, optional: true },
		stateprovinceId: { type: "number", required: false, optional: true },
		cityName: { type: "string", required: false, optional: true },
		motherGivenName: { type: "string", required: false, optional: true },
		motherSurName: { type: "string", required: false, optional: true },
		motherplaceOfBirthId: { type: "number", required: false, optional: true },
		motherdateOfBirth: { type: "object",	required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
		motherNationalityId: { type: "number", required: false, optional: true },
		motherPreviousNationalityId: { type: "number", required: false, optional: true },
		fatherGivenName: { type: "string", required: false, optional: true },
		fatherSurName: { type: "string", required: false, optional: true },
		fatherplaceOfBirthId: { type: "number", required: false, optional: true },
		fatherdateOfBirth: { type: "object",	required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
		fatherNationalityId: { type: "number", required: false, optional: true },
		fatherPreviousNationalityId: { type: "number", required: false, optional: true },
		stateprovinceName: { type: "string", required: false, optional: true },
		isShareParentsInfoId: { type: "number", required: false, optional: true }
	},
	"v1.passport.getPassport": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	},
};
