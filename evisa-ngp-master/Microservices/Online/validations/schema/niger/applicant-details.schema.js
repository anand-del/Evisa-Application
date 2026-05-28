const patterns = require("./../../../regular-expressions");

/**
 * Applicant-details Service
 * Parameters validation for Applicant-details
 */
module.exports = {
	"v1.applicantDetails.submitApplicantDetails": {
		$$strict: true,
		isDraft: { type: "boolean", required: true },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		givenName: { type: "string", optional: true, empty: true, pattern: patterns.name, min: 0, max: 300 },
		surName: { type: "string", optional: true, empty: true, pattern: patterns.name, min: 0, max: 300 },
		nationalityAtBirthId: { type: "number", required: false, optional: true, empty: true },
		occupation: { type: "string", required: true },
		genderId: { type: "number", optional: true },
		maritalStatusId: { type: "number", required: true },
		placeOfBirth: { type: "string", required: true, pattern: patterns.place, min: 1, max: 300 },
		email: { type: "email", required: true, min: 4, max: 40 },
		dateOfBirth: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		nationalityISDCode: { type: "string", required: true, pattern: patterns.isdCode, min: 1, max: 6 },
		mobileNumber: { type: "string", required: true, pattern: patterns.phoneNumber, min: 1, max: 12 },
		businessISDCode: { type: "string", required: false, optional: true, empty: true, pattern: patterns.isdCode, min: 0, max: 6 },
		businessMobileNumber: { type: "string", required: false, optional: true, empty: true, pattern: patterns.phoneNumber, min: 0, max: 12 },
		applicationAlphId: { type: "uuid", required: true },
		applicantGroupAlphId: { type: "uuid", required: true }
	},
	"v1.applicantDetails.getApplicantDetails": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		applicantGroupAlphId: { type: "uuid", required: true },
	},
};
