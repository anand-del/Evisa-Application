const patterns = require("./../../../regular-expressions");

/**
 * Accomodation Service
 * Parameters validation for Accomodation Service
 */
module.exports = {
	"v1.application.submitAccommodation": {
		$$strict: true,
		currentOccupation: { type: "string", required: true, pattern: patterns.alphabetsArabic, min: 1, max: 50 },
		employerAddress: { type: "string", required: false ,optional: true, empty: true },
		employerName: { type: "string", required: false, optional: true },
		employerIsdCode: { type: "number", required: false,optional: true, empty: true },
		employerMobile: { type: "string", required: false,optional: true },
		isDraft: { type: "boolean", required: true },
		stage: { type: "string", required: true, pattern: patterns.alphabetsArabic, min: 1, max: 50 },
		applicationAlphId: { type: "uuid", required: true },
		applicantGroupAlphId: { type: "uuid", required: true },
		accommodationSample: { type: "any", optional: true, empty: true },
		employerEmail: { type: "email", required: false, optional: true },

		isPreviousWorkExperience: { type: "number", optional: true, empty: true },
		sponsorName: { type: "string", optional: true, empty: true },
		sponsorAddress: { type: "string", optional: true, empty: true },
		sponsorIsdCode: { type: "number", optional: true, empty: true },
		sponsorMobile: { type: "string", optional: true },
		nameOfOrganisationJobOffer: { type: "string", required: false, optional: true, empty: true },
		addressOfOrganisation: { type: "string", required: false, optional: true, empty: true },
		employerIsdCodeinQatar: { type: "number", required: false, optional: true, empty: true },
		employerMobileinQatar: { type: "string", required: false, optional: true, empty: true },
	},
	"v1.application.getAccommodation": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
	},
};
