const patterns = require("./../../../regular-expressions");

/**
 * Additional-details Service
 * Parameters validation for Additional-details
 */
module.exports = {
	"v1.additionalDetails.submitAdditionalDetails": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		hasRestrictedBefore: { type: "number", required: true },
		hasAppliedPRBefore: { type: "number", required: true },
		hasVisitedBefore: { type: "number", required: true },
		hasDeportedBefore: { type: "number", required: true },
		hasAnyCriminalRecord: { type: "number", required: true },
		hasPendingCrime: { type: "number", required: true },
		hasMisconductBefore: { type: "number", required: true },
		hasAnyDisease: { type: "number", required: true },
		hasIncompetency: { type: "number", required: true },
		hasAssociatedWithTerrorism: { type: "number", required: true },
		additionalComments: { type: "string", required: false, optional: true, empty: true, pattern: patterns.address, min: 0, max: 300 },
		isDraft: { type: "boolean", required: true },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 }
	},
	"v1.additionalDetails.getAdditionalDetails": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	},
};
