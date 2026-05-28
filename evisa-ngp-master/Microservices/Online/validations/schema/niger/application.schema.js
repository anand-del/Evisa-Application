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
		otherPurposeOfVisit: { type: "string", optional: true },
		residencyId: { type: "number", required: true, pattern: patterns.numbers },
		isApplicantBelowFive: { type: "number", required: true, pattern: patterns.numbers },
		routeId: { type: "number", required: true, pattern: patterns.numbers },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		visaTypeId: { type: "number", required: true, pattern: patterns.numbers },
		visaCategoryId: { type: "number", required: true, pattern: patterns.numbers },
		arrivalDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		childAccompanied: { type: "number", required: false, optional: true, pattern: patterns.numbers },
		// visaDuration: { type: "number", required: true, pattern: patterns.numbers },
		isVisaExpressOrEmergency: { type: "number", required: true, pattern: patterns.numbers }


	},
	"v1.application.getEligibility": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		applicantGroupAlphId: { type: "uuid", required: true }
	},
	"v1.application.getSlots": {
		$$strict: true,
		visaCategoryId: { type: "string", required: true },
		visaTypeId: { type: "string", required: true },
		count: { type: "string", required: true },
		fromDate: { type: "string", required: true },
		toDate: { type: "string", required: true }
	},
	"v1.application.bookAppointment": {
		$$strict: true,
		applicationAlphaId: { type: "string", required: true },
		date: { type: "string", required: true },
		time: { type: "string", required: true },
		stage: { type: "string", optional: true, pattern: patterns.alphabets, min: 1, max: 50 },
		isDraft: { type: "boolean", optional: true, empty: true }
	},
	"v1.application.scheduleAppointment": {
		$$strict: true,
		applicantGroupId: { type: "number", required: true },
		allocationId: { type: "string", required: true }
	},
	"v1.application.rescheduleAppointment": {
		$$strict: true,
		applicantGroupId: { type: "number", required: true },
		allocationId: { type: "string", required: false },
		emailId: { type: "email", required: true, min: 4, max: 50 },
		applicationAlphId: { type: "uuid", required: true },
		appointmentDate: { type: "string", required: true },
		timeOfAppointment: { type: "string", required: true }
	},
	"v1.application.confirmAppointment": {
		$$strict: true,
		applicantGroupNumId: { type: "number", required: true }
	},
	"v1.application.getApprovedStatus": {
		$$strict: true,
		referenceNumber: { type: "string", required: true, pattern: patterns.webRefNo, min: 1, max: 100 },
		passportNumber: { type: "string", required: true, pattern: patterns.passportNumberWithSpaces, min: 1, max: 100 },
		client: { type: "string", required: true, pattern: patterns.alphabets, enum: clientNames }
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
				passportTypeId: { type: "number", optional: true },
				arrivalDate: { type: "object", optional: true, empty: true, props: { year: "number", month: "number", day: "number" } },
				givenName: { type: "string", optional: true, empty: true, pattern: patterns.name, min: 0, max: 300 },
				surName: { type: "string", optional: true, empty: true, pattern: patterns.name, min: 0, max: 300 },
				dateOfBirth: { type: "object", optional: true, empty: true, props: { year: "number", month: "number", day: "number" } },
				genderId: { type: "number", optional: true },
				passportNumber: { type: "string", optional: true, empty: true, pattern: patterns.passportNumber, min: 0, max: 100 },
				issueDate: { type: "object", optional: true, empty: true, props: { year: "number", month: "number", day: "number" } },
				expiryDate: { type: "object", optional: true, props: { year: "number", month: "number", day: "number" } },
				isDraft: { type: "boolean", optional: true, empty: true },
				stage: { type: "string", optional: true, empty: true, min: 0, max: 50, pattern: patterns.alphabets }
			}
		},
		applicantInformation: {
			type: "object",
			required: false,
			optional: true,
			strict: "remove",
			props: {
				birthCountryId: { type: "number", optional: true },
				placeOfBirth: { type: "string", optional: true, empty: true, pattern: patterns.place, min: 0, max: 300 },
				residenceAddress: { type: "string", optional: true, empty: true, pattern: patterns.address, min: 0, max: 1000 },
				accommodationAddress: { type: "string", optional: true, empty: true, pattern: patterns.address, min: 0, max: 300 },
				email: { type: "email", optional: true, empty: true, min: 0, max: 40 },
				isdCode: { type: "string", optional: true, empty: true, pattern: patterns.isdCode, min: 0, max: 6 },
				mobile: { type: "string", optional: true, empty: true, pattern: patterns.phoneNumber, min: 0, max: 12 },
				isdCodePhone: { type: "string", optional: true, empty: true, pattern: patterns.isdCode, min: 0, max: 6 },
				phoneNumber: { type: "string", optional: true, empty: true, pattern: patterns.phoneNumber, min: 0, max: 12 },
				occupationId: { type: "number", optional: true },
				isVisitedKarabakh: { type: "number", optional: true },
				reasonOfVisit: { type: "string", optional: true, empty: true, pattern: patterns.place, min: 0, max: 300 },
				purposeOfVisitId: { type: "number", optional: true },
				isDraft: { type: "boolean", optional: true, empty: true },
				stage: { type: "string", optional: true, empty: true, pattern: patterns.alphabets, min: 0, max: 50 },
				applicationAlphId: { type: "uuid", optional: true }
			}
		},
		travelInformation: {
			type: "object",
			required: false,
			optional: true,
			strict: "remove",
			props: {
				noOfEntriesRequested: { type: "number", optional: true, pattern: patterns.name, min: 1, max: 40 },
				applicationAlphId: { type: "uuid", optional: true },
				arrivalDate: { type: "object", optional: true, props: { year: "number", month: "number", day: "number" } },
				isDraft: { type: "boolean", optional: true },
				transportationType: { type: "number", optional: true, pattern: patterns.name, min: 1, max: 15 },
				countryOfDeparture: { type: "number", optional: true, pattern: patterns.name },
				portOfArrival: { type: "string", optional: true },
				arrivalOrDepartureCardNumber: { type: "string", optional: true, pattern: patterns.address, min: 1, max: 40 },
				stage: { type: "string", optional: true, pattern: patterns.alphabets, min: 1, max: 50 },
				extensionInDays: { type: "string", optional: true, pattern: patterns.numbers, min: 1, max: 100 },
				reasonForExtension: { type: "string", optional: true, pattern: patterns.address, min: 1, max: 100 }
			}
		},
		accommodationInformation: {
			type: "object",
			required: false,
			optional: true,
			strict: "remove",
			props: {
				addressNumber: { type: "string", optional: true },
				districtId: { type: "number", optional: true },
				cityId: { type: "number", optional: true },
				subDistrictId: { type: "number", optional: true },
				isDraft: { type: "boolean", optional: true },
				stage: { type: "string", optional: true, pattern: patterns.alphabets, min: 0, max: 50 }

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
	},
	"v1.application.visaDuration": {
		$$strict: true
	}
};
