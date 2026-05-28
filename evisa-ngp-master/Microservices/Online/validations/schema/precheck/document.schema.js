const patterns = require("./../../../regular-expressions");

/**
 * Document Service
 * Parameters validation for Document Service
 */
module.exports = {
	"v1.document.upload": {},
	"v1.document.getAllDocuments": {
		$$strict: true,
		routeId: { type: "number", required: true, convert: true },
		visaCategoryId: { type: "number", required: true, convert: true },
		visaTypeId: { type: "number", required: true, convert: true },
		applicationAlphId: { type: "uuid", required: true },
		documentIdentifierId: { type: "number", required: false, optional: true, convert: true },
	},
	"v1.document.complete": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		isDraft: { type: "boolean", required: false, optional: true },
		loggedInUsingEmail: { type: "boolean", required: false, optional: true }
	},
	"v1.document.copyDoc": {
		$$strict: true,
		applicantGroupAlphId: { type: "uuid", required: true },
		applicationAlphId: { type: "uuid", required: true },
		applicantDocId: { type: "uuid", required: true, },
		documentId: { type: "number", required: true },
		isFlightCopy: { type: "boolean", required: false, optional: true },
	},
	"v1.document.getPendingDocuments": {
		$$strict: true,
		applicantGroupAlphId: { type: "uuid", required: true },
		applicationAlphId: { type: "uuid", required: true }
	},
	"v1.document.deleteDocument": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		applicantDocId: { type: "uuid", required: true, },
		copiedApplicantDocId: { type: "uuid", required: false, optional: true },
	},
	"v1.document.getDocumentModuleBuffer": {
		$$strict: true,
		applicantDocId: { type: "uuid", required: false, optional: true },
		masterCode: { type: "string", required: false, optional: true, empty: true, min: 1, max: 40, pattern: patterns.alphabets },
		applicationAlphId: { type: "uuid", required: true },
		multiple: { type: "string", optional: true },
	},
	"v1.document.copyDocumentsFromOtherApplications": {
		$$strict: true,
		to: { type: "uuid", required: true },
		applicantDocId: { type: "uuid", required: true },
		documentId: { type: "number", required: true }
	},
	"v1.document.downloadVisaApplicationForm": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
	}
};
