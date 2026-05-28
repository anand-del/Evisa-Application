const patterns = require("./../../../regular-expressions");

/**
 * Accomodation Service
 * Parameters validation for Accomodation Service
 */
module.exports = {
	"v1.accommodation.submitAccommodation": {
		$$strict: true,
		currentOccupation: { type: "number", required: true },
		occupationOther: { type: "string", required: false, optional: true, empty: true },
		occupationSpouse: { type: "string", required: false, optional: true, empty: true },
		annualIncome: { type: "string", required: false, optional: true, empty: true },
		employerAddress: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphaSpecialCharNumJpn, min: 0, max: 300 },
		employerName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphaSpecialCharJpn, min: 0, max: 50 },
		employerIsdCode: { type: "number", required: false, optional: true },
		employerMobile: { type: "string", required: false, optional: true, empty: true, pattern: patterns.phoneNumber, min: 0, max: 12 },
		isDraft: { type: "boolean", required: true },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		applicationAlphId: { type: "uuid", required: true },
		applicantGroupAlphId: { type: "uuid", required: true },
		accommodationSample: { type: "any", optional: true, empty: true }
	},
	"v1.accommodation.getAccommodation": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
	},
};
