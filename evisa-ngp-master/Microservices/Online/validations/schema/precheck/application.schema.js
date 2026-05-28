const { configurationFactory } = require("./../../../factories");
const patterns = require("./../../../regular-expressions");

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
		routeId: { type: "number", required: true },
		email: { type: "email", required: true, min: 4, max: 40 },
		countryCode: { type: "string", required: true, pattern: patterns.isdCode, min: 1, max: 6 },
		mobileNumber: { type: "number", required: true },
		applicationAlphId: { type: "uuid", required: false, optional: true },
		applicantGroupAlphId: { type: "uuid", required: false, optional: true },
		documentIdentifierId: { type: "number", required: false, optional: true },
		flowSequence: { type: "array", required: true, items: "string" },
		nationalityId: { type: "number", required: true },
		residencyId: { type: "number", required: true },
		posLocation: { type: "number", required: true },
		destinationId: { type: "number", required: true },
		visaCategoryId: { type: "number", required: true },
		visaTypeId: { type: "number", required: true },
		groupMFAKey: { type: "string", require: true, pattern: patterns.alphaNumeric, min: 1, max: 20 },
		isDraft: { type: "boolean", required: true },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		residencyCode: { type: "string", required: true, pattern: patterns.languageCode, min: 2, max: 3 },
		missionCode: { type: "string", required: true, pattern: patterns.languageCode, min: 2, max: 3 },
		applicationMFAKey: { type: "string", optional: true, pattern: patterns.alphaNumericWithSpecialCharacters, min: 1, max: 20 },
		haveFilledSchengenApplicationForm: { type: "number", optional: true },
		vacName: { type: "string", optional: true, pattern: patterns.address, min: 1, max: 500 },

	},
	"v1.application.getEligibility": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		applicantGroupAlphId: { type: "uuid", required: true },
	},
	"v1.application.deleteApplication": {
		$$strict: true,
		applicantGroupAlphId: { type: "uuid", required: true },
		applicationAlphId: { type: "uuid", required: true },
	},
	"v1.application.getApplicantsList": {
		$$strict: true,
		applicantGroupAlphId: { type: "uuid", required: true },
	},
	"v1.application.getSchema": {},
	"v1.application.preTrackStatus": {
		$$strict: true,
		webRefNo: { type: "string", required: true, pattern: patterns.webRefNo, min: 1, max: 120 },
		cultureCode: { type: "string", required: true, pattern: patterns.cultureCode, min: 2, max: 10 },
		client: { type: "string", required: true, enum: clientNames },
		passportNo: { type: "string", required: true, pattern: patterns.liftPassportNumber, min: 1, max: 30 },
		dateOfBirth: { type: "object", optional: true, props: { year: "number", month: "number", day: "number" } },
	},
	"v1.application.trackStatus": {
		$$strict: true,
		webRefNo: { type: "string", required: true, pattern: patterns.webRefNo, min: 1, max: 120 },
		passportNo: { type: "string", required: true, pattern: patterns.liftPassportNumber, min: 1, max: 30 },
		dateOfBirth: { type: "object", optional: true, props: { year: "number", month: "number", day: "number" } },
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
				surName: { type: "string", required: false, optional: true, pattern: patterns.name, min: 1, max: 40 },
				surNameAtBirth: { type: "string", required: false, optional: true, pattern: patterns.name, min: 1, max: 40 },
				givenName: { type: "string", required: false, optional: true, pattern: patterns.name, min: 1, max: 40 },
				dateOfBirth: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				placeOfBirth: { type: "string", required: false, optional: true, empty: true, pattern: patterns.place, min: 1, max: 40 },
				birthCountryId: { type: "number", required: false, optional: true },
				nationalityAtBirthId: { type: "number", required: false, optional: true },
				passportTypeId: { type: "number", required: false, optional: true },
				otherTravelDocument: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsAndSpecialCharacters, min: 1, max: 30 },
				passportNumber: { type: "string", required: false, optional: true, pattern: patterns.liftPassportNumber, min: 1, max: 30 },
				issueDate: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				expiryDate: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				issuedBy: { type: "number", required: false, optional: true },
				genderId: { type: "number", required: false, optional: true },
				isDraft: { type: "boolean", required: false, optional: true },
				stage: { type: "string", required: false, optional: true, pattern: patterns.alphabets, min: 1, max: 50 },
				applicationAlphId: { type: "uuid", required: false, optional: true },
			}
		},
		applicantInformation: {
			type: "object",
			required: false,
			optional: true,
			strict: "remove",
			props: {
				maritalStatusId: { type: "number", required: false, optional: true },
				otherCivilStatus: { type: "string", required: false, optional: true, pattern: patterns.civilStatus, min: 1, max: 30 },
				nationalIdentityNo: { type: "string", required: false, optional: true, pattern: patterns.alphaNumericWithoutSpecialCharacters, min: 1, max: 30 },
				address: { type: "string", required: false, optional: true, pattern: patterns.address, min: 1, max: 250 },
				email: { type: "email", required: false, optional: true, min: 4, max: 40 },
				isdCode: { type: "string", required: false, optional: true, pattern: patterns.isdCode, min: 1, max: 6 },
				mobile: { type: "string", required: false, optional: true, pattern: patterns.phoneNumber, min: 1, max: 12 },
				otherCountryResidence: { type: "string", required: false, optional: true, enum: ["true", "false"] },
				residencePermitNo: { type: "string", required: false, optional: true, pattern: patterns.alphaNumericWithoutSpecialCharacters, min: 1, max: 30 },
				validUntil: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				currentOccupation: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsAndSpecialCharacters, min: 0, max: 30 },
				employerName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.name, min: 0, max: 50 },
				employerAddress: { type: "string", required: false, optional: true, empty: true, pattern: patterns.address, min: 0, max: 250 },
				employerIsdCode: { type: "string", required: false, optional: true, empty: true, pattern: patterns.isdCode, min: 0, max: 6 },
				employerMobile: { type: "string", required: false, optional: true, empty: true, pattern: patterns.phoneNumber, min: 0, max: 12 },
				isFamilyEUMember: { type: "number", optional: true },
				familyEUMemberSurName: { type: "string", required: false, optional: true, pattern: patterns.name, min: 1, max: 40 },
				familyEUMemberFirstName: { type: "string", required: false, optional: true, pattern: patterns.name, min: 1, max: 40 },
				familyEUMemberDateOfBirth: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				familyEUMemberNationalityId: { type: "number", required: false, optional: true },
				familyEUMemberTravelDocumentNo: { type: "string", required: false, optional: true, pattern: patterns.alphaNumericWithoutSpecialCharacters, min: 1, max: 30 },
				relationshipWithFamilyEUMember: { type: "number", required: false, optional: true },
				isApplicantMinor: { type: "string", required: false, optional: true, enum: ["true", "false"] },
				guardianSurName: { type: "string", required: false, optional: true, min: 1, max: 40, pattern: patterns.name },
				guardianFirstName: { type: "string", required: false, optional: true, min: 1, max: 40, pattern: patterns.name },
				guardianAddress: { type: "string", required: false, optional: true, min: 1, max: 250, pattern: patterns.address },
				guardianIsdCode: { type: "string", required: false, optional: true, pattern: patterns.isdCode, min: 1, max: 6 },
				guardianEmail: { type: "email", required: false, optional: true, min: 1, max: 40 },
				guardianNationalityId: { type: "number", required: false, optional: true },
				guardianMobile: { type: "string", required: false, optional: true, pattern: patterns.phoneNumber, min: 1, max: 12 },
				ntsCollected: { type: "string", required: false, optional: true, enum: ["true", "false"] },
				dateOfCollection: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				visaStickerNumber: { type: "string", required: false, optional: true, pattern: patterns.alphaNumeric, min: 1, max: 30 },
				isDraft: { type: "boolean", required: false, optional: true },
				stage: { type: "string", required: false, optional: true, pattern: patterns.alphabets, min: 1, max: 50 },
				applicationAlphId: { type: "uuid", required: false, optional: true },
				applicantGroupAlphId: { type: "uuid", required: false, optional: true },
			}
		},
		travelInformation: {
			type: "object",
			required: false,
			optional: true,
			strict: "remove",
			props: {
				purposeOfVisitId: { type: "number", required: false, optional: true },
				otherPurposeOfVisit: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsAndSpecialCharacters, min: 0, max: 30 },
				additionalInfoOfStayPurpose: { type: "string", required: false, optional: true, pattern: patterns.alphabetsAndSpecialCharacters, min: 1, max: 50 },
				stateOfDestination: { type: "string", required: false, optional: true, pattern: patterns.place, min: 1, max: 40 },
				stateOfFirstEntry: { type: "string", required: false, optional: true, pattern: patterns.place, min: 1, max: 40 },
				noOfEntriesReqId: { type: "number", required: false, optional: true },
				arrivalDate: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				departureDate: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				issuedBy: { type: "string", required: false, optional: true, empty: true, pattern: patterns.place, min: 0, max: 40 },
				validFrom: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				validUntil: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
				isDraft: { type: "boolean", required: false, optional: true },
				stage: { type: "string", required: false, optional: true, pattern: patterns.alphabets, min: 1, max: 50 },
				applicationAlphId: { type: "uuid", required: false, optional: true }
			}
		},
		accommodationInformation: {
			type: "object",
			required: false,
			optional: true,
			strict: "remove",
			props: {
				accommodationOrOwnerName: { type: "string", required: false, optional: true, pattern: patterns.accomodationName, min: 1, max: 50 },
				streetAddress: { type: "string", required: false, optional: true, pattern: patterns.address, min: 1, max: 100 },
				email: { type: "email", required: false, optional: true, min: 4, max: 40 },
				isdCode: { type: "string", required: false, optional: true, pattern: patterns.isdCode, min: 1, max: 6 },
				phoneNumber: { type: "string", min: 1, max: 12, required: false, optional: true, pattern: patterns.numbers },
				nameAndAddressOfInvitingOrganisation: { type: "string", required: false, optional: true, pattern: patterns.address, min: 1, max: 100 },
				isdCodeOfInvitingOrganisation: { type: "string", required: false, optional: true, pattern: patterns.isdCode, min: 1, max: 6 },
				phoneNumberOfInvitingOrganisation: { type: "string", min: 1, max: 12, required: false, optional: true, pattern: patterns.numbers },
				surNameOfContactPerson: { type: "string", required: false, optional: true, pattern: patterns.name, min: 1, max: 30 },
				firstNameOfContactPerson: { type: "string", required: false, optional: true, pattern: patterns.name, min: 1, max: 30 },
				addressOfContactPerson: { type: "string", required: false, optional: true, pattern: patterns.address, min: 1, max: 100 },
				emailOfContactPerson: { type: "email", required: false, optional: true, min: 4, max: 40 },
				isdCodeOfContactPerson: { type: "string", required: false, optional: true, pattern: patterns.isdCode, min: 1, max: 6 },
				phoneNumberOfContactPerson: { type: "string", min: 1, max: 12, required: false, optional: true, pattern: patterns.numbers },
				costOfTravellingId: { type: "number", required: false, optional: true },
				sponser: { type: "string", required: false, optional: true, pattern: patterns.alphabetsAndSpecialCharacters, min: 1, max: 30 },
				meansOfSupportId: { type: "number", required: false, optional: true },
				otherMeansOfSupport: { type: "string", required: false, optional: true, pattern: patterns.alphabetsAndSpecialCharacters, min: 1, max: 30 },
				isDraft: { type: "boolean", required: false, optional: true },
				stage: { type: "string", required: false, optional: true, pattern: patterns.alphabets, min: 1, max: 50 },
				applicationAlphId: { type: "uuid", required: false, optional: true },
				applicantGroupAlphId: { type: "uuid", required: false, optional: true },
			}
		}
	},
	"v1.application.visaExpectedDate": {
		$$strict: true,
		visaTypeId: { type: "string", required: true, pattern: patterns.numbers }
	},
	"v1.application.getValidationValues": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	},
	"v1.application.updateApplicantDetails": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		email: { type: "email", required: true, min: 4, max: 40 },
		mobileNumber: { type: "string", min: 1, max: 12, required: true, pattern: patterns.numbers },
		nationalityISDCode: { type: "string", required: true, pattern: patterns.isdCode, min: 1, max: 6 },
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
