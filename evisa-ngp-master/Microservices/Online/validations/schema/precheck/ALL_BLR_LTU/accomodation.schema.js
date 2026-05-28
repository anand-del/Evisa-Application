const patterns = require("./../../../../regular-expressions");

/**
 * Accomodation Service
 * Parameters validation for Accomodation Service
 */
module.exports = {
	"v1.accommodation.submitAccommodation": {
		$$strict: true,
		accommodationOrOwnerName: { type: "string", optional: true, empty: true, pattern: patterns.address, max: 50 },
		streetAddress: { type: "string", optional: true, empty: true, pattern: patterns.address, max: 100 },
		email: { type: "email", optional: true, empty: true, max: 40 },
		isdCode: { type: "string", optional: true, empty: true, pattern: patterns.isdCode, max: 6 },
		phoneNumber: { type: "string", max: 12, optional: true, empty: true, pattern: patterns.numbers },
		nameAndAddressOfInvitingOrganisation: { type: "string", optional: true, empty: true, pattern: patterns.address, max: 100 },
		isdCodeOfInvitingOrganisation: { type: "string", optional: true, empty: true, pattern: patterns.isdCode, max: 6 },
		phoneNumberOfInvitingOrganisation: { type: "string", max: 12, optional: true, empty: true, pattern: patterns.numbers },
		surNameOfContactPerson: { type: "string", optional: true, empty: true, pattern: patterns.name, max: 30 },
		firstNameOfContactPerson: { type: "string", optional: true, empty: true, pattern: patterns.name, max: 30 },
		addressOfContactPerson: { type: "string", optional: true, empty: true, pattern: patterns.address, max: 100 },
		emailOfContactPerson: { type: "email", optional: true, empty: true, max: 40 },
		isdCodeOfContactPerson: { type: "string", optional: true, empty: true, pattern: patterns.isdCode, max: 6 },
		phoneNumberOfContactPerson: { type: "string", max: 12, optional: true, empty: true, pattern: patterns.numbers },
		costOfTravellingId: { type: "number", optional: true },
		sponser: { type: "string", optional: true, empty: true, pattern: patterns.alphabetsAndSpecialCharacters, max: 30 },
		meansOfSupportId: { type: "number", optional: true },
		otherMeansOfSupport: { type: "string", optional: true, empty: true, pattern: patterns.alphabetsAndSpecialCharacters, max: 30 },
		isDraft: { type: "boolean", optional: true },
		stage: { type: "string", optional: true, empty: true, pattern: patterns.alphabets, max: 50 },
		applicationAlphId: { type: "uuid", optional: true },
		applicantGroupAlphId: { type: "uuid", optional: true },
	}
};
