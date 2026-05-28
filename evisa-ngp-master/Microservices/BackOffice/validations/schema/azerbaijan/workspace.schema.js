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
		filterFive: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphaNumeric, min: 0, max: 50 },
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
				email: { type: "email", optional: true, min: 0, max: 50 },
				infantFees: { type: "number", optional: true },
				inwardNo: { type: "string", optional: true, min: 0, max: 50, pattern: patterns.inwardNumber },
				isPrimary: { type: "boolean", optional: true },
				isPriority: { type: "boolean", optional: true },
				mobileNumber: { type: "string", optional: true, pattern: patterns.phoneNumber, min: 0, max: 15 },
				nationalityISDCode: { type: "string", optional: true, pattern: patterns.isdCode, min: 0, max: 10 },
				nationalityId: { type: "number", optional: true },
				posLocation: { type: "number", optional: true },
				residencyId: { type: "number", optional: true },
				routeId: { type: "number", optional: true },
				serviceFeesWithTax: { type: "number", optional: true },
				serviceFeesWithoutTax: { type: "number", optional: true },
				serviceId: { type: "number", optional: true },
				statusId: { type: "number", optional: true },
				visaCategoryId: { type: "number", optional: true },
				visaTypeId: { type: "number", optional: true },
				groupMFAKey: { type: "string", optional: true, pattern: patterns.alphaNumeric, min: 1, max: 20 },
				webRefNo: { type: "string", optional: true, min: 0, max: 30, pattern: patterns.alphaNumeric },
			},
		},
		applicantInformation: {
			optional: true,
			type: "object",
			props: {
				birthCountryId: { type: "number", required: true },
				placeOfBirth: { type: "string", required: true, pattern: patterns.place, min: 1, max: 300 },
				residenceAddress: { type: "string", required: true, pattern: patterns.address, min: 1, max: 1000 },
				accommodationAddress: { type: "string", required: true, pattern: patterns.address, min: 1, max: 300 },
				email: { type: "email", required: true, min: 4, max: 40 },
				isdCode: { type: "string", required: true, pattern: patterns.isdCode, min: 1, max: 6 },
				mobile: { type: "string", required: true, pattern: patterns.phoneNumber, min: 1, max: 12 },
				isdCodePhone: { type: "string", required: false, optional: true, empty: true, pattern: patterns.isdCode, min: 0, max: 6 },
				phoneNumber: { type: "string", required: false, optional: true, empty: true, pattern: patterns.phoneNumber, min: 0, max: 12 },
				occupationId: { type: "number", required: true },
				isVisitedKarabakh: { type: "number", required: true },
				reasonOfVisit: { type: "string", required: false, optional: true, empty: true, pattern: patterns.place, min: 0, max: 300 },
				purposeOfVisitId: { type: "number", required: true }
			},
		},
		passportInformation: {
			strict: true,
			optional: true,
			type: "object",
			props: {
				passportTypeId: { type: "number", required: true },
				arrivalDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
				givenName: { type: "string", required: true, pattern: patterns.name, min: 0, max: 300 },
				surName: { type: "string", required: true, pattern: patterns.name, min: 0, max: 300 },
				dateOfBirth: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
				genderId: { type: "number", required: true },
				passportNumber: { type: "string", required: true, pattern: patterns.passportNumber, min: 5, max: 100 },
				issueDate: { type: "object", required: true },
				expiryDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
				stage: { type: "string", optional: true, pattern: patterns.alphaNumeric, min: 0, max: 100 },
			},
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
		filterFive: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphaNumeric, min: 0, max: 50 },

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
