const patterns = require("./../../../regular-expressions");

/**
 * Workspace Service
 * Parameters validation for Workspace Service
 */
module.exports = {
	"v1.workspace.getWorkspaceDetails": {
		// No Validations
	},
	"v1.workspace.getApplicationsSummary": {
		$$strict: true,
		fromDate: { type: "string", required: true, pattern: patterns["yyyy-mm-dd"] },
		toDate: { type: "string", required: true, pattern: patterns["yyyy-mm-dd"] },
		pageNumber: { type: "number", optional: true, convert: true },
		pageCount: { type: "number", optional: true, convert: true },
		workspaceTab: { type: "string", required: true, min: 1, max: 50, pattern: patterns.alphabetsAndSpecialCharacters },
		webRefNo: { type: "string", optional: true, min: 0, max: 50, pattern: patterns.alphaNumeric },
		filterOne: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphaNumeric, min: 0, max: 50 },
		filterTwo: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphaNumeric, min: 0, max: 50 },
		filterThree: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphaNumeric, min: 0, max: 50 },
		filterFour: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphaNumeric, min: 0, max: 50 },
		filterFive: {
			type: "string",
			required: false,
			optional: true,
			empty: true,
			pattern: patterns.alphaNumeric,
			min: 0,
			max: 50,
		}
	},
	"v1.workspace.updateVAFDetails": {
		applicationAlphId: { type: "uuid", required: true },
		eligibilityCriteria: {
			strict: true,
			optional: true,
			type: "object",
			props: {
				adultFees: { type: "number", optional: true },
				applicantName: { type: "string", optional: true, pattern: patterns.name, min: 0, max: 50 },
				applicationMFAKey: { type: "string", optional: true },
				childFees: { type: "number", optional: true },
				destinationId: { type: "number", optional: true },
				email: { type: "email", required: true, min: 4, max: 50 },
				infantFees: { type: "number", optional: true },
				flowSequence: { type: "array", optional: true },
				inwardNo: { type: "string", optional: true, min: 0, max: 50, pattern: patterns.inwardNumber },
				isPrimary: { type: "boolean", optional: true },
				isPriority: { type: "boolean", optional: true },
				lengthOfStay: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
				mobileNumber: { type: "string", required: true, pattern: patterns.phoneNumber, min: 0, max: 15 },
				nationalityISDCode: { type: "string",  required: true, min: 1, max: 6, pattern: patterns.isdCode },
				nationalityId: { type: "number", optional: true },
				posLocation: { type: "number", optional: true },
				residencyId: { type: "number",  required: true, pattern: patterns.numbers },
				routeId: { type: "number", optional: true },
				serviceFeesWithTax: { type: "number", optional: true },
				serviceFeesWithoutTax: { type: "number", optional: true },
				serviceId: { type: "number", optional: true },
				statusId: { type: "number", optional: true },
				visaCategoryId: { type: "number", optional: true },
				visaTypeId: { type: "number", optional: true },
				groupMFAKey: { type: "string", optional: true, pattern: patterns.alphaNumeric, min: 1, max: 20 },
				webRefNo: { type: "string", optional: true, min: 0, max: 30, pattern: patterns.alphaNumeric }
			},
		},
		passportInformation: {
			strict: true,
			optional: true,
			type: "object",
			props: {
				salutationId: { type: "number", optional: true },
				givenName: { type: "string", required: true, pattern: patterns.name, min: 0, max: 40 },
				surName: { type: "string", optional: true, pattern: patterns.name, min: 0, max: 40 },
				middleName: { type: "string", optional: true, pattern: patterns.name, min: 0, max: 40 },
				maidenName: { type: "string", optional: true, empty: true, pattern: patterns.name, min: 0, max: 40 },
				genderId: { type: "number", required: true },
				dateOfBirth: {
					type: "object", required: true, props: {
						year: "number",
						month: "number",
						day: "number"
					}
				},
				maritalStatusId: { type: "number", optional: true },
				nationalityId: { type: "number", optional: true },
				currentNationalityId: { type: "number", required: true },
				passportNumber: { type: "string", required: true, pattern: patterns.passportNumber, min: 5, max: 9 },
				passportTypeId: { type: "number", optional: true },
				issueDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
				employerAddress: { type: "string", optional: true, empty: true, pattern: patterns.address, max: 250 },
				employerIsdCode: { type: "string", optional: true, empty: true, pattern: patterns.isdCode, max: 6 },
				employerMobile: { type: "string", optional: true, empty: true, pattern: patterns.phoneNumber, max: 12 },
				employerName: { type: "string", optional: true, empty: true, pattern: patterns.address, max: 50 },
				expiryDate: {
					type: "object", required: true, props: {
						year: "number",
						month: "number",
						day: "number"
					}
				},
				placeOfIssue: { type: "string", optional: true, pattern: patterns.alphaNumeric, min: 0, max: 50 },
				permanentAddress: { type: "string", optional: true, pattern: patterns.address, min: 0, max: 250 },
				presentAddress: { type: "string", required: true, pattern: patterns.address, min: 1, max: 100 },
				professionId: { type: "number", optional: true },
				issuedBy: { type: "number", optional: true },
				nationalityAtBirthId: { type: "number", required: true },
				previousNationalityId: { type: "number", optional: true },
				passportSample: { type: "any", optional: true },
				stage: { type: "string", optional: true, pattern: patterns.alphaNumeric, min: 0, max: 100 }
			},
		},
		travelInformation: {
			type: "object",
			required: false,
			optional: true,
			strict: "remove",
			props: {
				applicationAlphId: { type: "uuid", required: false, optional: true, empty: true },
				arrivalDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
				modeOfTransport: { type: "number", required: true, optional: false, pattern: patterns.numbers },
				flightNumber: { type: "string", required: true, pattern: patterns.alphaNumeric, min: 0, max: 40 },
				referenceNumber: { type: "string", required: true, pattern: patterns.alphaNumeric, min: 0, max: 40 },
				isDraft: { type: "boolean", optional: true },
				relationshipId: { type: "number", required: false, optional: true, empty: true },
				stage: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabets, min: 0, max: 50 },
				visitedCountries: { type: "string", required: true, pattern: patterns.countries, min: 0, max: 300 }
			}
		},
		accommodationInformation: {
			type: "object",
			required: false,
			optional: true,
			strict: "remove",
			props: {
				streetAddress: { type: "string", required: false, optional: true, empty: true, pattern: patterns.address, min: 0, max: 300 },
				accommodationOrOwnerName: { type: "string", required: true, pattern: patterns.name, min: 0, max: 50 },
				accommodationISDCode: { type: "string", required: true, pattern: patterns.isdCode, min: 0, max: 6 },
				accommodationMobile: { type: "string", required: true, pattern: patterns.phoneNumber, min: 0, max: 12 },
				isDraft: { type: "boolean", required: false, optional: true, empty: true },
				stage: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabets, min: 0, max: 50 },
				applicationAlphId: { type: "uuid", required: false, optional: true, empty: true },
				applicantGroupAlphId: { type: "uuid", required: false, optional: true, empty: true },
				accommodationSample: { type: "any", optional: true }
			}
		},
		vafInformation: {
			type: "object",
			required: false,
			optional: true,
			strict: "remove",
			props: {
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
				isDraft: { type: "string", required: false, optional: true, empty: true },
				stage: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabets, min: 0, max: 50 },
				applicationAlphId: { type: "uuid", required: false, optional: true, empty: true }
			}
		}
	},
	"v1.workspace.getWorkspaceFilterDetails": {
		$$strict: true,
		fromDate: { type: "string", required: true, pattern: patterns["yyyy-mm-dd"] },
		toDate: { type: "string", required: true, pattern: patterns["yyyy-mm-dd"] },
		tab: { type: "string", required: true, min: 1, max: 50, pattern: patterns.alphabetsAndSpecialCharacters },
		filterOne: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphaNumeric, min: 0, max: 50 },
		filterTwo: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphaNumeric, min: 0, max: 50 },
		filterThree: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphaNumeric, min: 0, max: 50 },
		filterFour: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphaNumeric, min: 0, max: 50 },
		filterFive: {
			type: "string",
			required: false,
			optional: true,
			empty: true,
			pattern: patterns.alphaNumeric,
			min: 0,
			max: 50,
		}
	},
	"v1.workspace.getPendingPaymentDetails": {
		//No validations
	},
	"v1.workspace.downloadPaymentReport": {
		$$strict: true,
		reportformat: { type: "string", required: true },
	},
	"v1.workspace.pushPayment": {
		$$strict: true,
		sessionID: { type: "string", required: false, optional: true, empty: true },
		paymentDate: { type: "string", required: true },
		trnNumber: { type: "string", required: true },
		visaFee: { type: "number", required: true }
	}
};
