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
		nationalityId: { type: "number", optional: true, pattern: patterns.numbers },
		applicantnationalityId: { type: "number", required: false, optional: true, pattern: patterns.numbers },
		residencyId: { type: "number", required: true, pattern: patterns.numbers },
		routeId: { type: "number", required: true, pattern: patterns.numbers },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		visaTypeId: { type: "number", required: true, pattern: patterns.numbers },
		visaCategoryId: { type: "number", required: true, pattern: patterns.numbers },
		isApplicantBelowEightteen: { type: "number", required: false },
		posLocation: { type: "number", optional: true, pattern: patterns.numbers },
		financialSupportId: { type: "number", optional: true, pattern: patterns.numbers },
		applyingSelfOrOthers: { type: "number", optional: true, pattern: patterns.numbers },
		applicantDOB: { type: "object",	required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
		modeOfTransportId: { type: "number", required: false ,  optional: true },
		travelAccompanyId: { type: "number", optional: true, pattern: patterns.numbers }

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
	"v1.application.trackStatusEG": {
		$$strict: true,
		visaNumber: { type: "string", required: true, pattern: patterns.visaNumber, min: 1, max: 20 },
		cultureCode: { type: "string", required: true, pattern: patterns.cultureCode },
		client: { type: "string", required: true, pattern: patterns.alphabets, enum: clientNames },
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
				firstName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.name, min: 0, max: 40 },
				genderId: { type: "number", required: false, optional: true, empty: true },
				dateOfBirth: { type: "object",	required: false, optional: true, empty: true, props: { year: "number", month: "number", day: "number" } },
				currentNationalityId: { type: "number", required: false, optional: true, empty: true, pattern: patterns.numbers },
				nationalityAtBirthId: { type: "number", required: false, optional: true, empty: true },
				placeOfBirth: { type: "string", required: false, optional: true },
				issuedBy: { type: "string", required: false, optional: true, empty: true, pattern: patterns.numbers },
				passportNumber: { type: "string", required: false, optional: true, empty: true, pattern: patterns.passportNumber, min: 0, max: 9, },
				expiryDate: { type: "object", required: false, optional: true, empty: true, props: { year: "number", month: "number", day: "number" } },
				issueDate: { type: "object", required: false, optional: true, empty: true, props: { year: "number", month: "number", day: "number" } },
				presentAddress: { type: "string", required: false, optional: true, empty: true, pattern: patterns.address, min: 0, max: 100 },
				maritalStatusId: { type: "number", required: false, optional: true, empty: true, pattern: patterns.numbers },
				employerAddress: { type: "string", required: false, optional: true, empty: true, pattern: patterns.address, min: 0, max: 100 },
				employerIsdCode: { type: "number", required: false, optional: true, empty: true },
				employerMobile: { type: "string", required: false, optional: true, empty: true, pattern: patterns.phoneNumber, min: 0, max: 12 },
				employerName: { type: "string", required: false, optional: true, empty: true, min: 0, max: 40 },
				professionId: { type: "number", required: false, optional: true, empty: true },
				isDraft: { type: "boolean", required: false, optional: true, empty: true },
				stage: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabets, min: 0, max: 50 },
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
				applicationAlphId: { type: "uuid", required: false, optional: true, empty: true },
				arrivalDate: { type: "object", required: false, optional: true, empty: true, props: { year: "number", month: "number", day: "number" } },
				departureDate: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				modeOfTransport: { type: "number", required: false, optional: true, empty: true, pattern: patterns.numbers },
				portOfEntry: { type: "number", required: false, optional: true, pattern: patterns.numbers },
				isDraft: { type: "boolean", optional: true },
				stage: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabets, min: 0, max: 50 }
			}
		},
		accommodationInformation: {
			type: "object",
			required: false,
			optional: true,
			strict: "remove",
			props: {
				streetAddress: { type: "string", required: false, optional: true, empty: true, pattern: patterns.address, min: 0, max: 300 },
				accommodationOrOwnerName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.name, min: 0, max: 50 },
				accommodationISDCode: { type: "string", optional: true, empty: true, pattern: patterns.isdCode, min: 0, max: 6 },
				accommodationMobile: { type: "string", optional: true, empty: true, pattern: patterns.phoneNumber, min: 0, max: 12 },
				isDraft: { type: "boolean", required: false, optional: true, empty: true },
				stage: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabets, min: 0, max: 50 },
				applicationAlphId: { type: "uuid", required: false, optional: true, empty: true },
				applicantGroupAlphId: { type: "uuid", required: false, optional: true, empty: true },
				accommodationSample: { type: "any", required: false, optional: true, empty: true }
			}
		},
		vafInformation: {
			type: "object",
			required: false,
			optional: true,
			strict: "remove",
			props: {
				nationalityISDCode: { type: "string", required: false, optional: true },
				mobileNumber: { type: "string", required: false, optional: true },
				placeOfApplication: { type: "string", required: false, optional: true },
				hasPermittedBefore: { type: "number", required: false, optional: true },
				permitNumber: { type: "number", required: false, optional: true },
				finalDestination: { type: "number", required: false, optional: true },
				otherFinalDestination: { type: "string", required: false, optional: true },
				visaFor: { type: "number", required: false, optional: true },
				numberOfEntries: { type: "number", required: false, optional: true },
				lengthOfStay: { type: "number", required: false, optional: true },
				otherVisa: { type: "number", required: false, optional: true },
				firstOtherVisaNationalityId: { type: "number", required: false, optional: true },
				firstOtherVisaValidFrom: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				firstOtherVisaValidUntil: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				secondOtherVisaNationalityId: { type: "number", required: false, optional: true },
				secondOtherVisaValidFrom: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				secondOtherVisaValidUntil: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				thirdOtherVisaNationalityId: { type: "number", required: false, optional: true },
				thirdOtherVisaValidFrom: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				thirdOtherVisaValidUntil: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				fourthOtherVisaNationalityId: { type: "number", required: false, optional: true },
				fourthOtherVisaValidFrom: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				fourthOtherVisaValidUntil: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				fifthOtherVisaNationalityId: { type: "number", required: false, optional: true },
				fifthOtherVisaValidFrom: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				fifthOtherVisaValidUntil: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				previousStay: { type: "number", required: false, optional: true },
				temporaryAddress: { type: "number", required: false, optional: true },
				financialSupportId: { type: "number", optional: true },
				proposer: { type: "string", required: false, optional: true },
				costOfTravellingId: { type: "number", required: false, optional: true },
				otherCostOfTravelling: { type: "string", required: false, optional: true },
				dependentInformation: { type: "string", required: false, optional: true },
				explainationOfNoPermittedBefore: { type: "string", required: false, optional: true },
				legalResidenceSurName: { type: "string", required: false, optional: true },
				legalResidenceFirstName: { type: "string", required: false, optional: true },
				legalResidenceDateOfBirth: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				legalResidenceNationality: { type: "number", required: false, optional: true },
				legalResidencePassportNumber: { type: "number", required: false, optional: true },
				legalResidenceRelationship: { type: "string", required: false, optional: true },
				legalResidenceCountryCode: { type: "string", required: false, optional: true },
				legalResidenceMobileNumber: { type: "string", required: false, optional: true },
				socialMediaAccountName: { type: "string", required: false, optional: true, max: 100 },
				socialMediaAccountId: { type: "string", required: false, optional: true, max: 100 },
				cashCarry: { type: "number", required: false, optional: true, max: 100 },
				emergencyContactName1: { type: "string", required: false, optional: true, pattern: patterns.spanishName, min: 1, max: 100 },
				emergencyIsdCode1: { type: "number", required: false, optional: true },
				emergencyContactNumber1: { type: "string", required: false, optional: true, pattern: patterns.phoneNumber, min: 1, max: 12 },
				emergencyContactName2: { type: "string", required: false, optional: true, pattern: patterns.spanishName, min: 1, max: 100 },
				emergencyIsdCode2: { type: "number", required: false, optional: true },
				emergencyContactNumber2: { type: "string", required: false, optional: true, pattern: patterns.phoneNumber, min: 1, max: 12 },
				isDraft: { type: "string", required: false, optional: true, empty: true },
				stage: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabets, min: 0, max: 50 },
				applicationAlphId: { type: "uuid", required: false, optional: true, empty: true }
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
