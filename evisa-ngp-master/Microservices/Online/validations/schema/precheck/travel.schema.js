const patterns = require("./../../../regular-expressions");

/**
 * Travel Service
 * Parameters validation for Travel Service
 */
module.exports = {
	"v1.travel.upsertTravel": {
		$$strict: true,
		purposeOfVisitId: { type: "number", required: true },
		otherPurposeOfVisit: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsAndSpecialCharacters, min: 0, max: 30 },
		additionalInfoOfStayPurpose: { type: "string", required: true, pattern: patterns.alphabetsAndSpecialCharacters, min: 1, max: 50 },
		stateOfDestination: { type: "string", required: true, pattern: patterns.place, min: 1, max: 40 },
		stateOfFirstEntry: { type: "string", required: true, pattern: patterns.place, min: 1, max: 40 },
		noOfEntriesReqId: { type: "number", required: true },
		arrivalDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		departureDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		issuedBy: { type: "string", required: false, optional: true, empty: true, pattern: patterns.place, min: 0, max: 40 },
		validFrom: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
		validUntil: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
		isDraft: { type: "boolean", required: true },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		applicationAlphId: { type: "uuid", required: true }
	},
	"v1.travel.getTravel": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	}
};
