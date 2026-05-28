const patterns = require("./../../../regular-expressions");

/**
 * Travel Service
 * Parameters validation for Travel Service
 */
module.exports = {
	"v1.travel.upsertTravel": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		returnFlightTicket: { type: "any", optional: true, empty: true },
		dateOfLastVisit: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
		daysLastStay: { type: "string", required: false, optional: true, pattern: patterns.numbers },
		cummulativeDaysLastStay: { type: "string",  required: false, optional: true, pattern: patterns.numbers },
		arrivalDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		departureDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		isDraft: { type: "boolean", optional: true },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 }
	},
	"v1.travel.getTravel": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	}
};
