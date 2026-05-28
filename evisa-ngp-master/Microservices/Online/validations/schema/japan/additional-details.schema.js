const patterns = require("./../../../regular-expressions");

/**
 * Additional-details Service
 * Parameters validation for Additional-details
 */
module.exports = {
	"v1.additionalDetails.submitAdditionalDetails": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		nationalityISDCode: { type: "number", required: true },
		mobileNumber: { type: "string", required: true },
		mobileNumber2: { type: "string",  required: false, optional: true },
		placeOfApplication: { type: "string", required: true },
		hasPermittedBefore: { type: "number", required: true },
		permitNumber: { type: "number", required: true },
		finalDestination: { type: "number", required: true },
		otherFinalDestination: { type: "string", required: false, optional: true },
		visaFor: { type: "number", required: true },
		numberOfEntries: { type: "number", required: true },
		lengthOfStay: { type: "number", required: true },
		otherVisa: { type: "number", required: true },
		otherVisaNationalityId: { type: "number", required: false },
		otherVisaValidFrom: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
		otherVisaValidUntil: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
		previousStay: { type: "number", required: true },
		temporaryAddress: { type: "number", required: true },
		financialSupportId: { type: "number", optional: true },
		proposer: { type: "string", required: true },
		costOfTravellingId: { type: "number", required: true },
		otherCostOfTravelling: { type: "string", required: true },
		dependentInformation: { type: "string", required: false },
		explainationOfNoPermittedBefore: { type: "string", required: false },
		legalResidenceSurName: { type: "string", required: true },
		legalResidenceFirstName: { type: "string", required: true },
		legalResidenceDateOfBirth: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		legalResidenceNationality: { type: "number", required: true },
		legalResidencePassportNumber: { type: "number", required: true },
		legalResidenceRelationship: { type: "string", required: true },
		legalResidenceCountryCode: { type: "string", required: false },
		legalResidenceMobileNumber: { type: "string", required: false },
		isDraft: { type: "boolean", required: true },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		socialMediaAccountName: { type: "string", required: false, optional: true, max: 100 },
		socialMediaAccountId: { type: "string", required: false, optional: true, max: 100 },
		cashCarry: { type: "number", required: false, optional: true, max: 100 },
		emergencyContactName1: { type: "string", required: false, optional: true, pattern: patterns.spanishName, min: 1, max: 100 },
		emergencyIsdCode1: { type: "number", required: false, optional: true },
		emergencyContactNumber1: { type: "string", required: false, optional: true, pattern: patterns.phoneNumber, min: 1, max: 12 },
		emergencyContactName2: { type: "string", required: false, optional: true, pattern: patterns.spanishName, min: 1, max: 100 },
		emergencyIsdCode2: { type: "number", required: false, optional: true },
		emergencyContactNumber2: { type: "string", required: true, pattern: patterns.phoneNumber, min: 1, max: 12 },
		nationalityISDCode2: { type: "number", required: false, optional: true },
		addressOfApplicant: { type: "string", required: true, pattern: patterns.alphaSpecialCharNumJpn, min: 1, max: 100 },
		emailAddress: { type: "email", required: true, min: 4, max: 50 }

	},
	"v1.additionalDetails.getAdditionalDetails": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	},
};
