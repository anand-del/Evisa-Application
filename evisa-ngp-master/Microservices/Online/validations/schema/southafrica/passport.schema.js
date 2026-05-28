const patterns = require("./../../../regular-expressions");

/**
 * Applicant-details Service
 * Parameters validation for Applicant-details
 */
module.exports = {
	"v1.passport.upsertPassport": {
		$$strict: true,
		givenName: { type: "string", required: true, pattern: patterns.name, min: 1, max: 40 },
		surName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.name, min: 0, max: 40 },
		maidenName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.name, min: 0, max: 40 },
		genderId: { type: "number", required: true },
		dateOfBirth: { type: "object",	required: true, props: { year: "number", month: "number", day: "number" } },
		currentNationalityId: { type: "number", required: true, pattern: patterns.numbers },
		nationalityAtBirthId: { type: "number", required: true, pattern: patterns.numbers },
		issuedBy: { type: "number", required: true, pattern: patterns.numbers },
		passportNumber: { type: "string", required: true, pattern: patterns.passportNumber, min: 5, max: 9, },
		expiryDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		issueDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		presentAddress: { type: "string", required: true, pattern: patterns.address, min: 1, max: 100 },
		maritalStatusId: { type: "number", required: true, pattern: patterns.numbers },
		employerAddress: { type: "string", required: false, optional: true, empty: true, pattern: patterns.address, min: 0, max: 100 },
		employerIsdCode: { type: "string", required: false, optional: true, empty: true, pattern: patterns.isdCode, min: 0, max: 6 },
		employerMobile: { type: "string", required: false, optional: true, empty: true, pattern: patterns.phoneNumber, min: 0, max: 12 },
		employerName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.name, min: 0, max: 40 },
		professionId: { type: "number", required: true },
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
