const patterns = require("./../../../regular-expressions");

/**
 * Additional-details Service
 * Parameters validation for Additional-details
 */
module.exports = {
	"v1.application.submitAdditionalDetails": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		nationalityISDCode: { type: "number", required: true },
		mobileNumber: { type: "string", required: true },
		placeOfApplication: { type: "string", required: false, optional: true },
		otherFinalDestination: { type: "string", required: false, optional: true },
		otherVisaValidFrom: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
		otherVisaValidUntil: { type: "object", required: false, optional: true, props: { year: "number", month: "number", day: "number" } },
		isDraft: { type: "boolean", required: true },
		stage: { type: "string", required: true, pattern: patterns.alphabetsArabic, min: 1, max: 50 },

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
		language: { type: "number", required: true },
	},
	"v1.application.getAdditionalDetails": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	},
};
