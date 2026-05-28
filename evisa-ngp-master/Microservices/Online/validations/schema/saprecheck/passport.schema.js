const patterns = require("./../../../regular-expressions");

/**
 * Passport Service
 * Parameters validation for Passport Service
 */
module.exports = {
	"v1.passport.upsertPassport": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		dateOfBirth: {
			type: "object",
			required: true,
			props: { year: "number", month: "number", day: "number" },
		},
		expiryDate: {
			type: "object",
			required: true,
			props: { year: "number", month: "number", day: "number" },
		},
		issueDate: {
			type: "object",
			required: true,
			props: { year: "number", month: "number", day: "number" },
		},
		genderId: { type: "number", required: true },
		givenName: {
			type: "string",
			required: true,
			pattern: patterns.name,
			min: 1,
			max: 40,
		},
		surName: {
			type: "string",
			required: true,
			pattern: patterns.name,
			min: 1,
			max: 40,
		},
		isDraft: { type: "boolean", optional: true },
		issuedBy: { type: "number", required: true },
		passportNumber: {
			type: "string",
			required: true,
			pattern: patterns.passportNumber,
			min: 5,
			max: 30,
		},
		passportSample: { type: "any", optional: true },
		passportTypeId: { type: "number", required: true },
		stage: {
			type: "string",
			required: true,
			min: 1,
			max: 50,
			pattern: patterns.alphabets,
		},
		otherDocument: {
			type: "string",
			optional: true,
			pattern: patterns.name,
			min: 1,
			max: 40,
		},
	},
	"v1.passport.getPassport": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
	},
	"v1.passport.addFamilyMember": {
		$$strict: true,
		applicantGroupAlphId: { type: "uuid", required: true },
		applicationAlphId: { type: "uuid", required: false, optional: true },
		dateOfBirth: {
			type: "object",
			required: true,
			props: { year: "number", month: "number", day: "number" },
		},
		expiryDate: {
			type: "object",
			required: true,
			props: { year: "number", month: "number", day: "number" },
		},
		issueDate: {
			type: "object",
			required: true,
			props: { year: "number", month: "number", day: "number" },
		},
		genderId: { type: "number", required: true },
		givenName: {
			type: "string",
			required: true,
			pattern: patterns.name,
			min: 1,
			max: 40,
		},
		surName: {
			type: "string",
			required: true,
			pattern: patterns.name,
			min: 1,
			max: 40,
		},
		isDraft: { type: "boolean", optional: true },
		issuedBy: { type: "number", required: true },
		passportNumber: {
			type: "string",
			required: true,
			pattern: patterns.passportNumber,
			min: 5,
			max: 30,
		},
		passportSample: { type: "any", optional: true },
		passportTypeId: { type: "number", required: true },
		stage: {
			type: "string",
			required: true,
			min: 1,
			max: 50,
			pattern: patterns.alphabets,
		},
		otherDocument: {
			type: "string",
			optional: true,
			pattern: patterns.name,
			min: 1,
			max: 40,
		},
	},
	"v1.passport.getFamilyMember": {
		$$strict: true,
		applicantGroupAlphId: { type: "uuid", required: true }
	}
};
