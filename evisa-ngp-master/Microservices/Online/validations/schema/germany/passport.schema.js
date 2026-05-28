const patterns = require("./../../../regular-expressions");

/**
 * Passport Service
 * Parameters validation for Passport Service
 */
module.exports = {
	"v1.passport.upsertPassport": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		birthCountryId: { type: "number", optional: true },
		dateOfBirth: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		expiryDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },
		genderId: { type: "number", required: true },
		givenName: { type: "string", required: true, pattern: patterns.name, min: 1, max: 40 },
		surName: { type: "string", required: true, pattern: patterns.name, min: 1, max: 40 },
		isDraft: { type: "boolean", optional: true },
		issuedBy: { type: "number", required: true },
		nationalityAtBirthId: { type: "number", required: true },
		passportNumber: { type: "string", required: true, pattern: patterns.passportNumber, min: 5, max: 9 },
		passportSample: { type: "any", optional: true },
		passportTypeId: { type: "number", required: true },
		permanentAddress: { type: "string", optional: true, pattern: patterns.address, min: 1, max: 100 },
		stage: { type: "string", required: true, min: 1, max: 50, pattern: patterns.alphabets },
		prefferedDate: { type: "object", required: true, props: { year: "number", month: "number", day: "number" } },

	},
	"v1.passport.getPassport": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	},
};
