const patterns = require("./../../../regular-expressions");

/**
 * Accomodation Service
 * Parameters validation for Accomodation Service
 */
module.exports = {
	"v1.accommodation.submitAccommodation": {
		$$strict: true,
		currentOccupation: { type: "string", required: true },
		employerAddress: { type: "string", required: true, pattern: patterns.spanishAddress, min: 1, max: 300 },
		employerName: { type: "string", required: true, pattern: patterns.spanishEmployerName, min: 1, max: 50 },
		employerIsdCode: { type: "number", required: true },
		employerMobile: { type: "string", required: true, pattern: patterns.phoneNumber, min: 1, max: 12 },
		isDraft: { type: "boolean", required: true },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		applicationAlphId: { type: "uuid", required: true },
		applicantGroupAlphId: { type: "uuid", required: true },
		accommodationSample: { type: "any", optional: true, empty: true },
		employerEmail: { type: "email", required: true, min: 4, max: 50 }
	},
	"v1.accommodation.getAccommodation": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
	},
};
