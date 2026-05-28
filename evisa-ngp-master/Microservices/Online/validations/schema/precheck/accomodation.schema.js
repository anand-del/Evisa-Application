const patterns = require("./../../../regular-expressions");

/**
 * Accomodation Service
 * Parameters validation for Accomodation Service
 */
module.exports = {
	"v1.accommodation.submitAccommodation": {
		$$strict: true,
		accommodationOrOwnerName: { type: "string", required: true, pattern: patterns.address, min: 1, max: 50 },
		streetAddress: { type: "string", required: true, pattern: patterns.address, min: 1, max: 100 },
		email: { type: "email", required: true, min: 4, max: 40 },
		isdCode: { type: "string", required: true, pattern: patterns.isdCode, min: 1, max: 6 },
		phoneNumber: { type: "string", min: 1, max: 12, required: true, pattern: patterns.numbers },
		nameAndAddressOfInvitingOrganisation: { type: "string", required: true, pattern: patterns.address, min: 1, max: 100 },
		isdCodeOfInvitingOrganisation: { type: "string", required: true, pattern: patterns.isdCode, min: 1, max: 6 },
		phoneNumberOfInvitingOrganisation: { type: "string", min: 1, max: 12, required: true, pattern: patterns.numbers },
		surNameOfContactPerson: { type: "string", required: true, pattern: patterns.name, min: 1, max: 30 },
		firstNameOfContactPerson: { type: "string", required: true, pattern: patterns.name, min: 1, max: 30 },
		addressOfContactPerson: { type: "string", required: true, pattern: patterns.address, min: 1, max: 100 },
		emailOfContactPerson: { type: "email", required: true, min: 4, max: 40 },
		isdCodeOfContactPerson: { type: "string", required: true, pattern: patterns.isdCode, min: 1, max: 6 },
		phoneNumberOfContactPerson: { type: "string", min: 1, max: 12, required: true, pattern: patterns.numbers },
		costOfTravellingId: { type: "number", required: true },
		sponser: { type: "string", required: false, optional: true, pattern: patterns.alphabetsAndSpecialCharacters, min: 1, max: 30 },
		meansOfSupportId: { type: "number" },
		otherMeansOfSupport: { type: "string", required: false, optional: true, pattern: patterns.alphabetsAndSpecialCharacters, min: 1, max: 30 },
		isDraft: { type: "boolean", required: true },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		applicationAlphId: { type: "uuid", required: true },
		applicantGroupAlphId: { type: "uuid", required: true },
	},
	"v1.accommodation.getAccommodation": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
	},
};
