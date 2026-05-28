const patterns = require("./../../../regular-expressions");

/**
 * Travel Service
 * Parameters validation for Travel Service
 */
module.exports = {
	"v1.travel.upsertTravel": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		arrivalDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		modeOfTransport: { type: "number", required: true, pattern: patterns.numbers },
		flightNumber: { type: "string", required: true, pattern: patterns.alphaNumeric, min: 1, max: 40 },
		referenceNumber: { type: "string", required: true, pattern: patterns.alphaNumeric, min: 1, max: 40 },
		isDraft: { type: "boolean", optional: true },
		relationshipId: { type: "number", required: false, optional: true, empty: true },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		visitedCountries: { type: "string", required: true, pattern: patterns.countries, min: 1, max: 300 },
		returnFlightTicket: { type: "any", optional: true, empty: true }
	},
	"v1.travel.getTravel": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	}
};
