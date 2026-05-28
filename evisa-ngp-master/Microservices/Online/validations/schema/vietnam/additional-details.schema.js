const patterns = require("./../../../regular-expressions");

/**
 * Additional-details Service
 * Parameters validation for Additional-details
 */
module.exports = {
	"v1.additionalDetails.submitAdditionalDetails": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		employerAddress: { type: "string", optional: true, pattern: patterns.address, min: 1, max: 100 },
		hasVisitedBefore: { type: "number", optional: true },
		isDraft: { type: "boolean", optional: true },
		profession: { type: "string", optional: true, pattern: patterns.name, min: 1, max: 40 },
		purposeOfVisitId: { type: "number", required: true },
		religionId: { type: "number", optional: true },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 }
	},
	"v1.additionalDetails.getAdditionalDetails": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	},
};
