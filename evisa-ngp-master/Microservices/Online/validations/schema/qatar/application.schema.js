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
		mobileNumber: { type: "number", required: false, optional: true },
		nationalityId: { type: "number", required: true, pattern: patterns.digitsArabic },
		residencyId: { type: "number", required: true, pattern: patterns.digitsArabic },
		routeId: { type: "number", required: true, pattern: patterns.digitsArabic },
		stage: { type: "string", required: true, pattern: patterns.alphabetsArabic, min: 1, max: 50 },
		visaTypeId: { type: "number", required: true, pattern: patterns.digitsArabic },
		visaCategoryId: { type: "number", required: true, pattern: patterns.digitsArabic },
		visaIssued: { type: "number", required: false,optional: true,  pattern: patterns.digitsArabic },
		posLocation: { type: "number", optional: true, pattern: patterns.digitsArabic },

		talentVisaTypeId: { type: "number", required: false,optional: true, default: null },
		enterprenuerVisaTypeId: { type: "number", required: false,optional: true, default: null },
		isQatarResident: { type: "number", required: true, pattern: patterns.digitsArabic },
		qatarId: { type: "string", required: false, optional: true, empty: true, pattern: patterns.digitsArabic, min: 0, max: 11 },
		passportNo: { type: "string", required: true, pattern: patterns.digitsArabic, min: 1, max: 10 },
		idNumberTalent: { type: "string", required: false, optional: true, empty: true },
		idNumberEnterprenuer: { type: "string", required: false, optional: true, empty: true },
		isIndividualOrCompanyId: { type: "number", required: false, optional: true },
		isJobValidOrExpired: { type: "number", required: false, optional: true, pattern: patterns.alphabetsArabic, min: 1, max: 10 },
		educationalDegree: { type: "number", required: false, optional: true, pattern: patterns.alphabetsArabic, min: 1, max: 50 },
		isEntreprenuerIndividualOrCompanyId: { type: "number", required: false, optional: true, pattern: patterns.alphabetsArabic, min: 1, max: 10 },
		isEntreprenuerJobValidOrExpired: { type: "number", required: false, optional: true, pattern: patterns.alphabetsArabic, min: 1, max: 50 },
		businessSector: { type: "number", required: false, optional: true, pattern: patterns.numbers },
		businessIncubatorId: { type: "number", required: false, optional: true },
		businessName: { type: "string", required: false, optional: true,empty: true },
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
		webRefNo: { type: "string", required: true, pattern: patterns.webRefNo, min: 1, max: 25 },
		cultureCode: { type: "string", required: true, pattern: patterns.cultureCode },
		client: { type: "string", required: true, pattern: patterns.alphabetsArabic, enum: clientNames },
		passportNo: { type: "string", required: true, pattern: patterns.digitsArabic, min: 5, max: 30 },
		dateOfBirth: { type: "object", optional: true, props: { year: "number", month: "number", day: "number" } }
	},
	"v1.application.trackStatus": {
		$$strict: true,
		webRefNo: { type: "string", required: true, pattern: patterns.webRefNo, min: 1, max: 25 },
		passportNo: { type: "string", required: true, pattern: patterns.alphabetsArabicWithSpace, min: 5, max: 30 },
		dateOfBirth: { type: "object", optional: true, props: { year: "number", month: "number", day: "number" } }
	},
	"v1.application.trackStatusEG": {
		$$strict: true,
		visaNumber: { type: "string", required: true, pattern: patterns.visaNumber, min: 1, max: 20 },
		cultureCode: { type: "string", required: true, pattern: patterns.cultureCode },
		client: { type: "string", required: true, pattern: patterns.alphabetsArabic, enum: clientNames },
		passportNo: { type: "string", required: true, pattern: patterns.alphabetsArabicWithSpace, min: 5, max: 30 },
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
				givenName: { type: "string", required: false, pattern: patterns.alphabetsArabic, min: 1, max: 20 },
				surName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabic, min: 1, max: 20 },
				firstName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabic, min: 0, max: 20 },
				genderId: { type: "number", required: false, optional: true, empty: true },
				dateOfBirth: { type: "object",	required: true, props: { year: "number", month: "number", day: "number" } },
				currentNationalityId: { type: "number", required: false, optional: true, empty: true, pattern: patterns.digitsArabic },
				nationalityAtBirthId: { type: "number", required: false, optional: true, empty: true },
				placeOfBirth: { type: "number", required: false, optional: true, empty: true },
				issuedBy: { type: "string", required: false, optional: true, empty: true, pattern: patterns.digitsArabic },
				passportNumber: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabicWithSpace, min: 0, max: 10 },
				expiryDate: { type: "object", required: false, optional: true, empty: true, props: { year: "number", month: "number", day: "number" } },
				issueDate: { type: "object", required: false, optional: true, empty: true, props: { year: "number", month: "number", day: "number" } },
				presentAddress: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsAndSpecialCharactersArabic, min: 0, max: 100 },
				maritalStatusId: { type: "number", required: false, optional: true, empty: true, pattern: patterns.digitsArabic },
				employerName: { type: "string", required: false, optional: true, empty: true },
				employerAddress: { type: "string", required: false, optional: true, empty: true },
				employerIsdCode: { type: "number", required: false, optional: true, empty: true },
				employerMobile: { type: "string",required: false,  optional: true, empty: true },
				professionId: { type: "number", required: false, optional: true, empty: true },
				isDraft: { type: "boolean", required: false, optional: true, empty: true },
				stage: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabic, min: 0, max: 50 },
				passportSample: { type: "any", required: false, optional: true, empty: true },
				applicationAlphId: { type: "uuid", required: false, optional: true, empty: true },
				middleName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabic },
				thridName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabic },
				fourthName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabic },
				fatherName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabic }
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
				modeOfTransport: { type: "number", required: false, optional: true, empty: true, pattern: patterns.digitsArabic },
				portOfEntry: { type: "number", required: false, optional: true, pattern: patterns.digitsArabic },
				isDraft: { type: "boolean", optional: true },
				stage: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabic, min: 0, max: 50 }
			}
		},
		accommodationInformation: {
			type: "object",
			required: false,
			optional: true,
			strict: "remove",
			props: {
				streetAddress: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabicWithSpace, min: 0, max: 300 },
				accommodationOrOwnerName: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabic, min: 0, max: 50 },
				accommodationISDCode: { type: "string", optional: true, empty: true, pattern: patterns.isdCode, min: 0, max: 6 },
				accommodationMobile: { type: "string", optional: true, empty: true, pattern: patterns.digitsArabic, min: 0, max: 12 },
				isDraft: { type: "boolean", required: false, optional: true, empty: true },
				stage: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabic, min: 0, max: 50 },
				applicationAlphId: { type: "uuid", required: false, optional: true, empty: true },
				applicantGroupAlphId: { type: "uuid", required: false, optional: true, empty: true },
				accommodationSample: { type: "any", required: false, optional: true, empty: true },
				currentOccupation: { type: "string", required: false, optional: true, empty: true },
				isPreviousWorkExperience: { type: "number", required: false, optional: true, empty: true },
				employerName: { type: "string", required: false, optional: true },
				employerAddress: { type: "string", required: false, optional: true, empty: true },
				employerIsdCode: { type: "number", required: false, optional: true, empty: true },
				employerMobile: { type: "string",required: false,  optional: true, empty: true },
				sponsorName: { type: "string", required: false, optional: true, empty: true },
				sponsorAddress: { type: "string", required: false, optional: true, empty: true },
				sponsorIsdCode: { type: "number", required: false, optional: true, empty: true },
				sponsorMobile: { type: "string", required: false ,optional: true },
				nameOfOrganisationJobOffer: { type: "string", required: false, optional: true, empty: true },
				addressOfOrganisation: { type: "string", required: false, optional: true, empty: true },
				employerIsdCodeinQatar: { type: "number", required: false, optional: true, empty: true },
				employerMobileinQatar: { type: "string", required: false,  optional: true, empty: true },
			}
		},
		vafInformation: {
			type: "object",
			required: false,
			optional: true,
			strict: "remove",
			props: {
				nationalityISDCode: { type: "number", required: false, optional: true },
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
				emergencyContactName1: { type: "string", required: false, optional: true, pattern: patterns.alphabetsArabic, min: 1, max: 100 },
				emergencyIsdCode1: { type: "number", required: false, optional: true },
				emergencyContactNumber1: { type: "string", required: false, optional: true, pattern: patterns.digitsArabic, min: 1, max: 12 },
				emergencyContactName2: { type: "string", required: false, optional: true, pattern: patterns.alphabetsArabic, min: 1, max: 100 },
				emergencyIsdCode2: { type: "number", required: false, optional: true },
				emergencyContactNumber2: { type: "string", required: false, optional: true, pattern: patterns.digitsArabic, min: 1, max: 12 },
				isDraft: { type: "string", required: false, optional: true, empty: true },
				stage: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsArabic, min: 0, max: 50 },
				applicationAlphId: { type: "uuid", required: false, optional: true, empty: true },

				email: { type: "email", required: true, optional: false, min: 4, max: 50 },
				currentResidentialAAddressOne: { type: "string", required: false, optional: true },
				currentResidentialAAddressTwo: { type: "string", required: false, optional: true },
				countryNationalityId: { type: "number", required: false, optional: true },
				qatarAddressLineOne: { type: "string", required: false, optional: true },
				qatarAddressLineTwo: { type: "string", required: false, optional: true },
				nameOfContactInQatar: { type: "string", required: false, optional: true },
				addressOfContactInQatar: { type: "string", required: false, optional: true },
				IsdCodeinQatar: { type: "number", required: false, optional: true },
				mobileinQatar: { type: "string", required: false, optional: true },
				language: { type: "number", required: false, optional: true },
			}
		}
	},
	"v1.application.visaExpectedDate": {
		$$strict: true,
		visaTypeId: { type: "string", required: true, pattern: patterns.digitsArabic, min: 1, max: 3 }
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
