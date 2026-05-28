const patterns = require("./../../../regular-expressions");

/**
 * Accomodation Service
 * Parameters validation for Accomodation Service
 */
module.exports = {
	"v1.accommodation.submitAccommodation": {
		$$strict: true,
		streetAddress: { type: "string", required: true, pattern: patterns.address, min: 1, max: 300 },
		accommodationOrOwnerName: { type: "string", required: true, pattern: patterns.name, min: 1, max: 50 },
		accommodationISDCode: { type: "string", required: true, pattern: patterns.isdCode, min: 1, max: 6 },
		accommodationMobile: { type: "string", required: true, pattern: patterns.phoneNumber, min: 1, max: 12 },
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
