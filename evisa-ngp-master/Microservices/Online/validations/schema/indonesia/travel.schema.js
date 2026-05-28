const patterns = require("./../../../regular-expressions");

/**
 * Travel Service
 * Parameters validation for Travel Service
 */
module.exports = {
	"v1.travel.upsertTravel": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		arrivalAirportId: { type: "number", optional: true, required: false },
		arrivalDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		arrivalTime: { type: "any", convert: true, optional: true, min: 0, max: 50, },
		flightNumber: { type: "string", required: true, pattern: patterns.alphaNumeric, min: 1, max: 40 },
		isDraft: { type: "boolean", optional: true },
		isPriority: { type: "string", required: true },
		stage: { type: "string", required: true,  pattern: patterns.alphabets, min: 1, max: 50 },
		returnFlightTicket: { type: "any", optional: true, empty: true },
		embarkationPlace: { type: "string", required: true, pattern: patterns.address, min: 1, max: 300 },
	},
	"v1.travel.getTravel": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	}
};
