const patterns = require("./../../../regular-expressions");

/**
 * Passport Service
 * Parameters validation for Passport Service
 */
module.exports = {
	"v1.passport.upsertPassport": {
		$$strict: true,
		surName: { type: "string", required: true, pattern: patterns.name, min: 1, max: 40 },
		surNameAtBirth: { type: "string", required: true, pattern: patterns.name, min: 1, max: 40 },
		givenName: { type: "string", required: true, pattern: patterns.name, min: 1, max: 40 },
		dateOfBirth: { type: "object", optional: true, props: { year: "number", month: "number", day: "number" } },
		placeOfBirth: { type: "string", required: false, optional: true, empty: true, pattern: patterns.place, min: 1, max: 40 },
		birthCountryId: { type: "number", optional: true },
		nationalityAtBirthId: { type: "number", required: true },
		passportTypeId: { type: "number", required: true },
		otherTravelDocument: { type: "string", required: false, optional: true, empty: true, pattern: patterns.alphabetsAndSpecialCharacters, min: 1, max: 30 },
		passportNumber: { type: "string", required: true, pattern: patterns.liftPassportNumber, min: 1, max: 30 },
		issueDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		expiryDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		issuedBy: { type: "number", required: true },
		genderId: { type: "number", required: true },
		isDraft: { type: "boolean", required: true },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		applicationAlphId: { type: "uuid", required: true },
	},
	"v1.passport.getPassport": {
		$$strict: true,
		applicationAlphId: { type: "string", required: true },
	},
};
