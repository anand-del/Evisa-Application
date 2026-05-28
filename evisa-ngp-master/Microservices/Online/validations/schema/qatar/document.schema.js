const patterns = require("./../../../regular-expressions");

/**
 * Document Service
 * Parameters validation for Document Service
 */
module.exports = {
	"v1.document.upload": {	},
	"v1.document.getAllDocuments": {
		$$strict: true,
		routeId: { type: "number", required: true, convert: true, pattern: patterns.digitsArabic },
		visaCategoryId: { type: "number", required: true, convert: true, pattern: patterns.digitsArabic },
		visaTypeId: { type: "number", required: true, convert: true, pattern: patterns.digitsArabic },
		applicationAlphId: { type: "uuid", required: true },
		documentIdentifierId: { type: "string", optional: true }
	},
	"v1.document.complete": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		stage: { type: "string", required: true, pattern: patterns.alphabetsArabic, min: 1, max: 50 },
		isDraft: { type: "boolean", optional: true },
		loggedInUsingEmail: { type: "boolean", optional: true },
		key: { type: "string", required: false, optional: true },
	},
	"v1.document.getPendingDocuments": {
		$$strict: true,
		applicantGroupAlphId: { type: "uuid", required: true },
		applicationAlphId: { type: "uuid", required: true }
	},
	"v1.document.getDocumentModuleBuffer": {
		$$strict: true,
		applicantDocId: { type: "uuid", optional: true },
		masterCode: { type: "string", optional: true, min: 1, max: 50 },
		applicationAlphId: { type: "uuid", required: true },
		multiple: { type: "string", optional: true },
	},
};
