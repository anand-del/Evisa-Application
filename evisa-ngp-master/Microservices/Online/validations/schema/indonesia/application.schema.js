const patterns = require("./../../../regular-expressions");
const { configurationFactory } = require("./../../../factories");
const configuration = configurationFactory();
const { clients } = configuration.database_config;
const clientNames = clients.map(e => e.name);
/**
 * Application Service
 * Parameters validation for Application Service
 */
module.exports = {
	"v1.application.submitEligibility": {
		$$strict: true,
		applicantGroupAlphId: { type: "uuid", optional: true },
		applicationAlphId: { type: "uuid", optional: true },
		countryCode: { type: "string", required: true, min: 1, max: 6, pattern: patterns.isdCode },
		documentIdentifierId: { type: "number", optional: true },
		email: { type: "email", required: true, min: 4, max: 50 },
		flowSequence: { type: "array", required: true },
		isDraft: { type: "boolean", optional: true },
		mobileNumber: { type: "number", required: true, pattern: patterns.phoneNumber },
		nationalityId: { type: "number", required: true, pattern: patterns.numbers },
		residencyId: { type: "number", required: true, pattern: patterns.numbers },
		routeId: { type: "number", required: true, pattern: patterns.numbers },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		visaTypeId: { type: "number", required: true, pattern: patterns.numbers },
		visaCategoryId: { type: "number", required: true, pattern: patterns.numbers },
		lengthOfStay: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
		posLocation: { type: "number", optional: true, pattern: patterns.numbers },
		isTravelAgent: { type: "number", required: true },
		travelAgencyName: { type: "string", optional: true, pattern: patterns.address, min: 0, max: 50 },
		isAirwayCustomer: { type: "string", optional: true }
	},
	"v1.application.getEligibility": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		applicantGroupAlphId: { type: "uuid", required: true }
	},
	"v1.application.deleteApplication": {
		$$strict: true,
		applicantGroupAlphId: { type: "uuid", required: true },
		applicationAlphId: { type: "uuid", required: true }
	},
	"v1.application.getApplicantsList": {
		$$strict: true,
		applicantGroupAlphId: { type: "uuid", required: true }
	},
	"v1.application.getSchema": {
		$$strict: true
	},
	"v1.application.preTrackStatus": {
		$$strict: true,
		webRefNo: { type: "string", required: true, pattern: patterns.webRefNo, min: 1, max: 20 },
		cultureCode: { type: "string", required: true, pattern: patterns.cultureCode },
		client: { type: "string", required: true, pattern: patterns.alphabets, enum: clientNames },
		passportNo: { type: "string", required: true, pattern: patterns.passportNumberWithSpaces, min: 5, max: 30 },
		dateOfBirth: { type: "object", optional: true, props: { year: "number", month: "number", day: "number" } }
	},
	"v1.application.trackStatus": {
		$$strict: true,
		webRefNo: { type: "string", required: true, pattern: patterns.webRefNo, min: 1, max: 20 },
		passportNo: { type: "string", required: true, pattern: patterns.passportNumberWithSpaces, min: 5, max: 30 },
		dateOfBirth: { type: "object", optional: true, props: { year: "number", month: "number", day: "number" } }
	},
	"v1.application.saveDraft": {
		$$strict: true,
		applicantGroupAlphId: { type: "uuid", required: true },
		applicationAlphId: { type: "uuid", required: true },
		passportInformation: {
			type: "object",
			required: false,
			optional: true,
			strict: "remove",
			props: {
				givenName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.name, min: 0, max: 40 },
				surName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.name, min: 0, max: 40 },
				maidenName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.name, min: 0, max: 40 },
				genderId: { type: "number", required: false, optional: true, empty: true },
				dateOfBirth: { type: "object",	required: false, optional: true, empty: true, props: { year: "number", month: "number", day: "number" } },
				placeOfBirth: { type: "string", required: false, optional: true, empty: true, pattern: patterns.place, min: 1, max: 300 },
				placeOfIssue: { type: "string", required: false, optional: true, pattern: patterns.alphaNumeric, min: 0, max: 50, empty: true },
				issuedBy: { type: "number", required: false, optional: true, empty: true, pattern: patterns.numbers },
				passportNumber: { type: "string", required: false, optional: true, empty: true, pattern: patterns.passportNumber, min: 5, max: 9, },
				expiryDate: { type: "object", required: false, optional: true, empty: true, props: { year: "number", month: "number", day: "number" } },
				occupationId: { type: "number", required: false, optional: true, empty: true },
				isDraft: { type: "boolean", required: false, optional: true, empty: true },
				stage: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabets, min: 1, max: 50 },
				passportSample: { type: "any", required: false, optional: true, empty: true },
				applicationAlphId: { type: "uuid", required: false, optional: true, empty: true }
			}
		},
		travelInformation: {
			type: "object",
			required: false,
			optional: true,
			strict: "remove",
			props: {
				arrivalAirportId: { type: "number", optional: true, required: false, empty: true },
				applicationAlphId: { type: "uuid", required: false, optional: true, empty: true },
				arrivalDate: { type: "object", required: false, optional: true, empty: true, props: { year: "number", month: "number", day: "number" } },
				flightNumber: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphaNumeric, min: 0, max: 40 },
				isDraft: { type: "boolean", required: false, optional: true, empty: true },
				isPriority: { type: "string", required: false, optional: true, empty: true },
				stage: { type: "string", required: false, optional: true, empty: true,  pattern: patterns.alphabets, min: 0, max: 50 },
				returnFlightTicket: { type: "any", required: false, optional: true, empty: true },
				embarkationPlace: { type: "string", required: false, optional: true, empty: true, pattern: patterns.address, min: 0, max: 300 }
			}
		},
		accommodationInformation: {
			type: "object",
			required: false,
			optional: true,
			strict: "remove",
			props: {
				accommodationAddress: { type: "string", required: false, optional: true, empty: true, pattern: patterns.address, min: 0, max: 300 },
				placeOfStayId: { type: "number", required: false, optional: true, empty: true },
				isDraft: { type: "boolean", required: false, optional: true, empty: true },
				stage: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabets, min: 0, max: 50 },
				applicationAlphId: { type: "uuid", required: false, optional: true, empty: true },
				applicantGroupAlphId: { type: "uuid", required: false, optional: true, empty: true },
				accommodationSample: { type: "any", required: false, optional: true, empty: true }
			}
		}
	},
	"v1.application.visaExpectedDate": {
		$$strict: true,
		visaTypeId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 }
	},
	"v1.application.getValidationValues": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	},
	"v1.application.getFeatures": {
		$$strict: true,
		keyName: { type: "string", required: true }
	},
	"v1.application.updateApplicantFlowSequence": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		flowSequence: { type: "array", required: true, items: "string" }
	}
};
