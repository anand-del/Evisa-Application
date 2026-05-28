const patterns = require("./../../../../regular-expressions");

/**
 * Travel Service
 * Parameters validation for Travel Service
 */
module.exports = {
	"v1.travel.upsertTravel": {
		$$strict: true,
		purposeOfVisitId: { type: "number", optional: true },
		otherPurposeOfVisit: { type: "string", optional: true, empty: true, pattern: patterns.alphabetsAndSpecialCharacters, max: 30 },
		additionalInfoOfStayPurpose: { type: "string", optional: true, empty: true, pattern: patterns.alphabetsAndSpecialCharacters, max: 50 },
		stateOfDestination: { type: "string", optional: true, empty: true, pattern: patterns.place, max: 40 },
		stateOfFirstEntry: { type: "string", optional: true, empty: true, pattern: patterns.place, max: 40 },
		noOfEntriesReqId: { type: "number", optional: true },
		arrivalDate: { type: "object", optional: true, props: { year: "number", month: "number", day: "number" } },
		departureDate: { type: "object", optional: true, props: { year: "number", month: "number", day: "number" } },
		issuedBy: { type: "string", optional: true, empty: true, pattern: patterns.place, max: 40 },
		validFrom: { type: "object", optional: true, props: { year: "number", month: "number", day: "number" } },
		validUntil: { type: "object", optional: true, props: { year: "number", month: "number", day: "number" } },
		isDraft: { type: "boolean", optional: true },
		stage: { type: "string", optional: true, empty: true, pattern: patterns.alphabets, max: 50 },
		applicationAlphId: { type: "uuid", optional: true }
	}
};
