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
		expectedDeliveryDate: { type: "string", optional: true, pattern: patterns.date },
		flowSequence: { type: "array", required: true },
		isDraft: { type: "boolean", optional: true },
		mobileNumber: { type: "number", required: true, pattern: patterns.phoneNumber },
		nationalityId: { type: "number", optional: true, pattern: patterns.numbers },
		posLocation: { type: "number", optional: true, pattern: patterns.numbers },
		residencyId: { type: "number", required: true, pattern: patterns.numbers },
		routeId: { type: "number", required: true, pattern: patterns.numbers },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		totalFees: { type: "string", optional: true, min: 1, max: 10 },
		visaTypeId: { type: "number", required: true, pattern: patterns.numbers },
		visaCategoryId: { type: "number", required: true, pattern: patterns.numbers },
		vac: { type: "number", optional: true, pattern: patterns.numbers },
		stateId: { type: "number", optional: true, pattern: patterns.numbers },
		durationId: { type: "number", optional: true, pattern: patterns.numbers },
		otherState: { type: "number", optional: true, pattern: patterns.numbers },
		fieldOfEducation: { type: "number", optional: true, pattern: patterns.numbers },
		scholarship: { type: "number", optional: true, pattern: patterns.numbers },
		conditionalUnconditional: { type: "number", optional: true, pattern: patterns.numbers },
		languageOfCourse: { type: "number", optional: true, pattern: patterns.numbers },
		aggregateScore: { type: "number", optional: true, pattern: patterns.numbers },
		Kerntest: { type: "number", optional: true, pattern: patterns.numbers },
		governmentScholarshipStudent: { type: "number", optional: true },
		instituteScholarshipStudent: { type: "string", optional: true },
		otherVisaCtegory: { type: "number", optional: true, pattern: patterns.numbers },
		EmploymentVisaCategory: { type: "number", optional: true, pattern: patterns.numbers },
		spouseLivingDuration: { type: "number", optional: true, pattern: patterns.numbers },
		employmentAndDependent: { type: "number", optional: true, pattern: patterns.numbers },
		employmentWithZAVLetter: { type: "number", optional: true, pattern: patterns.numbers },
		employmentWithoutZAVLetter: { type: "number", optional: true, pattern: patterns.numbers },
		skilledWorker: { type: "string", optional: true },
		isHoldinZAVLetter: { type: "number", optional: true, pattern: patterns.numbers },
		applayingWithMainApplicant: { type: "string", optional: true }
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
				applicationAlphId: { type: "uuid", optional: true },
				birthCountryId: { type: "number", optional: true },
				dateOfBirth: { type: "object", optional: true, props: { year: "number", month: "number", day: "number" } },
				expiryDate: { type: "object", optional: true, props: { year: "number", month: "number", day: "number" } },
				genderId: { type: "number", optional: true },
				givenName: { type: "string", optional: true, pattern: patterns.name, min: 1, max: 40 },
				surName: { type: "string", optional: true, pattern: patterns.name, min: 1, max: 40 },
				isDraft: { type: "boolean", optional: true },
				issuedBy: { type: "number", optional: true },
				nationalityAtBirthId: { type: "number", optional: true },
				passportNumber: { type: "string", optional: true, pattern: patterns.passportNumber, min: 5, max: 9 },
				passportSample: { type: "any", optional: true },
				passportTypeId: { type: "number", optional: true },
				permanentAddress: { type: "string", optional: true, pattern: patterns.address, min: 1, max: 100 },
				stage: { type: "string", optional: true, min: 1, max: 50, pattern: patterns.alphabets },
			}
		},
		travelInformation: {
			type: "object",
			required: false,
			optional: true,
			strict: "remove",
			props: {
				accommodationOrOwnerName: { type: "string", optional: true, pattern: patterns.name, min: 1, max: 40 },
				applicationAlphId: { type: "uuid", optional: true },
				arrivalDate: { type: "object", optional: true, props: { year: "number", month: "number", day: "number" } },
				isDraft: { type: "boolean", optional: true },
				lengthOfStay: { type: "string", optional: true, pattern: patterns.numbers, min: 1, max: 15 },
				organizationName: { type: "string", optional: true, pattern: patterns.name, min: 1, max: 40 },
				organizationAddress: { type: "string", optional: true, pattern: patterns.address, min: 1, max: 100 },
				relationship: { type: "string", optional: true, pattern: patterns.alphabets, min: 1, max: 40 },
				stage: { type: "string", optional: true, pattern: patterns.alphabets, min: 1, max: 50 },
				streetAddress: { type: "string", optional: true, pattern: patterns.address, min: 1, max: 100 }
			}
		},
		vafInformation: {
			type: "object",
			required: false,
			optional: true,
			strict: "remove",
			props: {
				applicationAlphId: { type: "uuid", optional: true },
				employerAddress: { type: "string", optional: true, pattern: patterns.address, min: 1, max: 100 },
				hasVisitedBefore: { type: "number", optional: true },
				isDraft: { type: "boolean", optional: true },
				profession: { type: "string", optional: true, pattern: patterns.name, min: 1, max: 40 },
				purposeOfVisitId: { type: "number", optional: true },
				religionId: { type: "number", optional: true },
				stage: { type: "string", optional: true, pattern: patterns.alphabets, min: 1, max: 50 }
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
