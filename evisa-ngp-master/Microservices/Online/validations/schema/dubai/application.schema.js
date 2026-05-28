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
		posLocation: { type: "number", optional: true, pattern: patterns.numbers },
		residencyId: { type: "number", required: true, pattern: patterns.numbers },
		routeId: { type: "number", required: true, pattern: patterns.numbers },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		visaTypeId: { type: "number", required: true, pattern: patterns.numbers },
		visaCategoryId: { type: "number", required: true, pattern: patterns.numbers },
		entryTypeId: { type: "number", required: true }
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
		passportNo: { type: "string", required: true, pattern: patterns.passportNumberWithSpaces, min: 5, max: 9 },
		dateOfBirth: { type: "object", optional: true, props: { year: "number", month: "number", day: "number" } }
	},
	"v1.application.trackStatus": {
		$$strict: true,
		webRefNo: { type: "string", required: true, pattern: patterns.webRefNo, min: 1, max: 20 },
		passportNo: { type: "string", required: true, pattern: patterns.passportNumberWithSpaces, min: 5, max: 9 },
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
				applicationAlphId: { type: "uuid", optional: true, empty: true },
				passportSample: { type: "any", optional: true, empty: true },
				passportTypeId: { type: "number", optional: true, empty: true },
				passportNumber: { type: "string", optional: true, empty: true, pattern: patterns.passportNumberWithSpaces, min: 5, max: 9 },
				previousNationalityId: { type: "number", optional: true, empty: true },
				givenName: { type: "string", optional: true, empty: true, pattern: patterns.name, min: 0, max: 40 },
				middleName: { type: "string", optional: true, empty: true, pattern: patterns.name, min: 0, max: 40 },
				surName: { type: "string", optional: true, empty: true, pattern: patterns.name, min: 1, max: 40 },
				dateOfBirth: { type: "object", optional: true, empty: true, props: { year: "number", month: "number", day: "number" } },
				birthCountryId: { type: "number", optional: true, empty: true },
				placeOfBirth: { type: "string", optional: true, empty: true, pattern: patterns.place, min: 1, max: 40 },
				genderId: { type: "number", optional: true, empty: true },
				issuedBy: { type: "number", optional: true, empty: true },
				issueDate: { type: "object", optional: true, empty: true, props: { year: "number", month: "number", day: "number" } },
				expiryDate: { type: "object", optional: true, empty: true, props: { year: "number", month: "number", day: "number" } },
				placeOfIssue: { type: "string", optional: true, empty: true, pattern: patterns.place, min: 1, max: 50 },
				isDraft: { type: "boolean", optional: true, empty: true },
				stage: { type: "string", optional: true, empty: true, min: 1, max: 50, pattern: patterns.alphabets },
			}
		},
		applicantInformation: {
			type: "object",
			required: false,
			optional: true,
			strict: "remove",
			props: {
				applicationAlphId: { type: "uuid", optional: true, empty: true },
				applicantGroupAlphId: { type: "uuid", optional: true, empty: true },
				motherName: { type: "string", optional: true, empty: true, pattern: patterns.name, min: 1, max: 40 },
				maritalStatusId: { type: "number", optional: true, empty: true },
				religionId: { type: "number", optional: true, empty: true },
				faithId: { type: "number", optional: true, empty: true },
				educationId: { type: "number", optional: true, empty: true },
				occupationId: { type: "number", optional: true, empty: true },
				firstLanguageId: { type: "number", optional: true, empty: true },
				comingFromCountryId: { type: "number", optional: true, empty: true },
				email: { type: "email", optional: true, empty: true, min: 4, max: 40 },
				isdCode: { type: "string", optional: true, empty: true, pattern: patterns.isdCode, min: 1, max: 6 },
				mobile: { type: "string", optional: true, empty: true, pattern: patterns.phoneNumber, min: 1, max: 12 },
				emailForVisaReceipt: { type: "email", optional: true, empty: true, min: 4, max: 40 },
				isDraft: { type: "boolean", optional: true, empty: true },
				stage: { type: "string", optional: true, empty: true, pattern: patterns.alphabets, min: 1, max: 50 },
				fatherName: { type: "string", optional: true, empty: true, pattern: patterns.name, min: 0, max: 40 },
				relationshipId: { type: "number", optional: true, empty: true },
				husbandName: { type: "string", optional: true, empty: true, pattern: patterns.name, min: 0, max: 50 },
			}
		},
		accommodationInformation: {
			type: "object",
			required: false,
			optional: true,
			strict: "remove",
			props: {
				emirateId: { type: "number", optional: true, empty: true },
				cityId: { type: "number", optional: true, empty: true },
				areaId: { type: "number", optional: true, empty: true },
				streetAddress: { type: "string", optional: true, empty: true, pattern: patterns.address, min: 0, max: 20 },
				buildingOrVilla: { type: "string", optional: true, empty: true, pattern: patterns.address, min: 0, max: 50 },
				floorNo: { type: "string", optional: true, empty: true, pattern: patterns.address, min: 0, max: 100 },
				flatOrVillaNo: { type: "string", optional: true, empty: true, pattern: patterns.address, min: 0, max: 20 },
				landmark: { type: "string", optional: true, empty: true, pattern: patterns.address, min: 0, max: 100 },
				makaniNo: { type: "string", optional: true, empty: true, pattern: patterns.numberWithSpaces, min: 0, max: 11 },
				addrDetailsOutsideUAE: { type: "string", optional: true, empty: true, pattern: patterns.address, min: 0, max: 100 },
				countryId: { type: "number", optional: true, empty: true },
				isdCodeForAddress: { type: "string", optional: true, empty: true, pattern: patterns.isdCode, min: 0, max: 6 },
				mobileNumberForAddress: { type: "string", min: 0, max: 12, optional: true, empty: true, pattern: patterns.phoneNumber },
				cityName: { type: "string", optional: true, empty: true, pattern: patterns.city, min: 0, max: 100 },
				isDraft: { type: "boolean", optional: true, empty: true },
				stage: { type: "string", required: false, optional: true, pattern: patterns.alphabets, min: 1, max: 50 },
				applicationAlphId: { type: "uuid", required: false, optional: true },
				applicantGroupAlphId: { type: "uuid", required: false, optional: true },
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
