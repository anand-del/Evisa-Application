const patterns = require("./../../../regular-expressions");

/**
 * Additional-details Service
 * Parameters validation for Additional-details
 */
module.exports = {
	"v1.additionalDetails.submitAdditionalDetails": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		purposeOfVisitId: { type: "number", required: false, optional: true },
		nextCity: { type: "string", required: false, optional: true, empty: true, pattern: patterns.city, min: 1, max: 50 },
		firstTimeTraveller: { type: "number", required: false, optional: true },
		fatherName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.name, min: 1, max: 50 },
		motherName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.name, min: 1, max: 50 },
		spouseName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.name, min: 1, max: 50 },
		isMinorApplicant: { type: "number", required: false, optional: true },
		minorCaseId: { type: "number", required: false, optional: true },
		isMinorTravellingOnSamePassport: { type: "number", required: false, optional: true },
		minorFamilyName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.name, min: 1, max: 50 },
		minorGivenName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.name, min: 1, max: 50 },
		minorGenderId: { type: "number", required: false, optional: true },
		minorDateOfBirth: { type: "date", convert: true, required: false, optional: true, pattern: patterns.date },
		minorPlaceOfBirth: { type: "string", required: false, optional: true, empty: true, min: 1, max: 100 },
		financialSupportId: { type: "number", required: false, optional: true },
		yearlyIncomeId: { type: "number", required: false, optional: true },
		isDraft: { type: "boolean", required: false, optional: true },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		profession: { type: "string", optional: true, empty: true, required: false, pattern: patterns.name, min: 1, max: 40 },
		employerAddress: { type: "string", optional: true, empty: true, required: false, pattern: patterns.address, min: 1, max: 250 },
		hasVisitedBefore: { type: "number", required: false, optional: true },
		religionId: { type: "number", required: false, optional: true }
	},
	"v1.additionalDetails.getAdditionalDetails": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	},
};
