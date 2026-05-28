const patterns = require("./../../../../regular-expressions");

/**
 * Passport Service
 * Parameters validation for Passport Service
 */
module.exports = {
	"v1.passport.upsertPassport": {
		$$strict: true,
		surName: { type: "string", optional: true, empty: true, pattern: patterns.name, max: 40 },
		surNameAtBirth: { type: "string", optional: true, empty: true, pattern: patterns.name, max: 40 },
		givenName: { type: "string", optional: true, empty: true, pattern: patterns.name, max: 40 },
		dateOfBirth: { type: "object", optional: true, props: { year: "number", month: "number", day: "number" } },
		placeOfBirth: { type: "string", optional: true, empty: true, pattern: patterns.place, max: 40 },
		birthCountryId: { type: "number", optional: true },
		nationalityAtBirthId: { type: "number", optional: true },
		passportTypeId: { type: "number", optional: true },
		otherTravelDocument: { type: "string", optional: true, empty: true, pattern: patterns.alphabetsAndSpecialCharacters, min: 1, max: 30 },
		passportNumber: { type: "string", optional: true, empty: true, pattern: patterns.liftPassportNumber, max: 30 },
		issueDate: { type: "object", optional: true, props: { year: "number", month: "number", day: "number" } },
		expiryDate: { type: "object", optional: true, props: { year: "number", month: "number", day: "number" } },
		issuedBy: { type: "number", optional: true },
		genderId: { type: "number", optional: true },
		isDraft: { type: "boolean", optional: true },
		stage: { type: "string", optional: true, empty: true, pattern: patterns.alphabets, min: 1, max: 50 },
		applicationAlphId: { type: "uuid", optional: true },
	}
};
