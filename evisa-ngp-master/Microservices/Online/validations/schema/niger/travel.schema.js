const patterns = require("./../../../regular-expressions");

/**
 * Travel Service
 * Parameters validation for Travel Service
 */
module.exports = {
	"v1.travel.upsertTravel": {
		$$strict: true,
		noOfEntriesRequested: { type: "number", optional: true, pattern: patterns.name, min: 1, max: 40 },
		applicationAlphId: { type: "uuid", required: true },
		arrivalDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		isDraft: { type: "boolean", optional: true },
		transportationType: { type: "string", required: true, pattern: patterns.name, min: 1, max: 15 },
		countryOfDeparture: { type: "number", required: true, pattern: patterns.name },
		portOfArrival: { type: "string", required: true },
		arrivalOrDepartureCardNumber: { type: "string", required: false, pattern: patterns.address, min: 1, max: 40 },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		extensionInDays: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 100 },
		reasonForExtension: { type: "string", required: true, pattern: patterns.address, min: 1, max: 100 }

	},
	"v1.travel.getTravel": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	}
};
