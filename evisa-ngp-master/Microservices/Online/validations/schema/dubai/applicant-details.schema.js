const patterns = require("./../../../regular-expressions");

/**
 * Applicant-details Service
 * Parameters validation for Applicant-details
 */
module.exports = {
	"v1.applicantDetails.submitApplicantDetails": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		applicantGroupAlphId: { type: "uuid", required: true },
		motherName: { type: "string", required: true, pattern: patterns.name, min: 1, max: 40 },
		maritalStatusId: { type: "number", required: true },
		religionId: { type: "number", required: true },
		faithId: { type: "number", required: true },
		educationId: { type: "number", required: true },
		occupationId: { type: "number", required: true },
		firstLanguageId: { type: "number", required: true },
		comingFromCountryId: { type: "number", required: true },
		email: { type: "email", required: true, min: 4, max: 40 },
		isdCode: { type: "string", required: true, pattern: patterns.isdCode, min: 1, max: 6 },
		mobile: { type: "string", required: true, pattern: patterns.phoneNumber, min: 1, max: 12 },
		emailForVisaReceipt: { type: "email", required: true, min: 4, max: 40 },
		isDraft: { type: "boolean", optional: true },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		fatherName: { type: "string", required: true, pattern: patterns.name, min: 1, max: 40 },
		relationshipId: { type: "number", optional: true, empty: true, required: false },
		husbandName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.name, min: 0, max: 50 },
	},
	"v1.applicantDetails.getApplicantDetails": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		applicantGroupAlphId: { type: "uuid", required: true },
	},
};
