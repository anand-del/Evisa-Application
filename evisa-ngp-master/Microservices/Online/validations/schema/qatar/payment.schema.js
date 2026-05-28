const patterns = require("./../../../regular-expressions");

/**
 * Payment Service
 * Parameters validation for Payment Service
 */
module.exports = {
	"v1.payment.getPrePayment": {
		$$strict: true,
		applicantGroupAlphId: { type: "uuid", required: true },
		includeFee: { type: "string", required: false, optional: true, empty: true },
	},
	"v1.payment.getPostPayment": {
		$$strict: true,
		applicantGroupAlphId: { type: "uuid", required: true }
	},
	"v1.payment.notification": {},
	"v1.payment.submitPostPayment": {},
	"v1.payment.download": {
		$$strict: true,
		applicantGroupAlphId: { type: "uuid", required: true },
	},
	"v1.payment.payment": {
		$$strict: true,
		total: { type: "string", required: true, min: 1, max: 10 },
		applicantGroupAlphId: { type: "uuid", required: true },
		applicants: { type: "array", required: true },
		languageCode: { type: "string", required: true, pattern: patterns.languageCode },
		isPrivacyAccepted: { type: "boolean", required: true },
		includeFee: { type: "string", required: false, optional: true, empty: true },
	},
	"v1.payment.validation": {
		$$strict: true,
		applicantGroupAlphId: { type: "uuid", required: true }
	},
	"v1.payment.routeFees": {
		$$strict: true,
		routeId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3  },
		visaTypeId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
		visaCategoryId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
	},
	"v1.payment.getOriginKeys": {
		$$strict: true,
		domains: { type: "array", required: true }
	},
};
