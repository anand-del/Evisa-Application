const patterns = require("./../../../regular-expressions");

/**
 * Payment Service
 * Parameters validation for Payment Service
 */
module.exports = {
	"v1.payment.getPrePayment": {
		$$strict: true,
		applicantGroupAlphId: { type: "uuid", required: true }
	},
	"v1.payment.getPostPayment": {
		$$strict: true,
		applicantGroupAlphId: { type: "uuid", required: true }
	},
	"v1.payment.notification": {},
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
		isPrivacyAccepted: { type: "boolean", required: true }

	},
	"v1.payment.submitPayment": {
		$$strict: true,
		currencyCode: { type: "string", required: false, optional: true },
		languageCode: { type: "string", required: true, pattern: patterns.alphabets },
		paymentMethod: { type: "object", required: false, optional: true },
		browserInfo: { type: "object", required: false, optional: true },
		ipAddress: { type: "string", required: false, optional: true },
		applicantGroupAlphId: { type: "uuid", required: true },
		type: { type: "string", min: 1, max: 50, required: false, optional: true },
		token: { type: "string", min: 1, max: 100, required: false, optional: true },
		expires_on: { type: "string", min: 1, max: 50, required: false, optional: true },
		expiry_month: { type: "number", required: false, optional: true },
		expiry_year: { type: "number", required: false, optional: true },
		scheme: { type: "string", min: 1, max: 50, required: false, optional: true },
		last4: { type: "string", min: 1, max: 50, required: false, optional: true },
		bin: { type: "string", min: 1, max: 50, required: false, optional: true },
		card_type: { type: "string", min: 1, max: 50, required: false, optional: true },
		card_category: { type: "string", min: 1, max: 50, required: false, optional: true },
		issuer: { type: "string", min: 1, max: 50, required: false, optional: true },
		issuer_country: { type: "string", min: 1, max: 50, required: false, optional: true },
		product_id: { type: "string", min: 1, max: 50, required: false, optional: true },
		product_type: { type: "string", min: 1, max: 50, required: false, optional: true },
		address: {
			type: "object", required: false, optional: true, props: {
				contactNumber: { type: "string", pattern: patterns.isdCode, required: true },
				email: { type: "email", required: true },
				streetAddress: { type: "string", required: true, pattern: patterns.address, min: 1, max: 250 },
				countryName: { type: "string", required: true, pattern: patterns.city, min: 1, max: 50 },
				postalCode: { type: "string", required: true, pattern: patterns.postalCode, min: 1, max: 250 },
				stateName: { type: "string", required: true, pattern: patterns.city, min: 1, max: 50 },
				cityName: { type: "string", required: true, pattern: patterns.city, min: 1, max: 50 },
			}
		},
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
