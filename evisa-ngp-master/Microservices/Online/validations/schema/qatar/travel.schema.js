const patterns = require("./../../../regular-expressions");

/**
 * Travel Service
 * Parameters validation for Travel Service
 */
module.exports = {
	"v1.application.upsertTravel": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		returnFlightTicket: { type: "any", optional: true, empty: true },
		arrivalDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		modeOfTransport: { type: "number", required: true, pattern: patterns.numbers },
		portOfEntry: { type: "number", required: true, pattern: patterns.numbers },
		departureDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		isDraft: { type: "boolean", optional: true },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 }
	},
	"v1.application.getTravel": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	}
};
