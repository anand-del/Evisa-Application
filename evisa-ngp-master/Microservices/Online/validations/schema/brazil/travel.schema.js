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
		arrivalDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		modeOfTransport: { type: "number", required: false, optional: true },
		portOfEntry: { type: "number", required: false,  optional: true },
		departureDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		isDraft: { type: "boolean", optional: true },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		additionalDetailsForTravel: { type: "string", required: false, optional: true },
		lengthOfStay: { type: "string", required: false, optional: true },
		isBrazilVisitedId: { type: "number", required: false, optional: true },
		previousVistedBrazilDate: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
		previousVisitlengthOfStay: { type: "string", required: false, optional: true },
		travel_insurance: { type: "string", required: false, optional: true },
		round_trip: { type: "string", required: false, optional: true },
		previousVisitDepartureDate: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } }
	},
	"v1.travel.getTravel": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	}
};
