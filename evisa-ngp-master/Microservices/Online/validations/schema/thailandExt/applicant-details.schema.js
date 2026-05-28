const patterns = require("./../../../regular-expressions");

/**
 * Applicant-details Service
 * Parameters validation for Applicant-details
 */
module.exports = {
	"v1.applicantDetails.submitApplicantDetails": {
		$$strict: true,
		birthCountryId: { type: "number", required: true },
		placeOfBirth: { type: "string", required: true, pattern: patterns.place, min: 1, max: 300 },
		residenceAddress: { type: "string", required: true, pattern: patterns.address, min: 1, max: 1000 },
		accommodationAddress: { type: "string", required: true, pattern: patterns.address, min: 1, max: 300 },
		email: { type: "email", required: true, min: 4, max: 40 },
		isdCode: { type: "string", required: true, pattern: patterns.isdCode, min: 1, max: 6 },
		mobile: { type: "string", required: true, pattern: patterns.phoneNumber, min: 1, max: 12 },
		isdCodePhone: { type: "string", required: false, optional: true, empty: true, pattern: patterns.isdCode, min: 0, max: 6 },
		phoneNumber: { type: "string", required: false, optional: true, empty: true, pattern: patterns.phoneNumber, min: 0, max: 12 },
		occupationId: { type: "number", required: true },
		isVisitedKarabakh: { type: "number", required: true },
		reasonOfVisit: { type: "string", required: false, optional: true, empty: true, pattern: patterns.place, min: 0, max: 300 },
		purposeOfVisitId: { type: "number", required: true },
		isDraft: { type: "boolean", required: true },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		applicationAlphId: { type: "uuid", required: true },
		applicantGroupAlphId: { type: "uuid", required: true }
	},
	"v1.applicantDetails.getApplicantDetails": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		applicantGroupAlphId: { type: "uuid", required: true },
	},
};
