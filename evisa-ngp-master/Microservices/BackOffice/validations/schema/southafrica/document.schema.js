/**
 * Document Service
 * Parameters validation for Document Service
 */
module.exports = {
	"v1.document.getApplicantDocumentsSummary": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
	},
	"v1.document.getDocument": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		applicantDocId: { type: "string", required: true },
		multiple: { type: "string", optional: true }
	},
	"v1.document.convertAnyDocumentToPDF": {
		// No Validations
	},
	"v1.document.uploadFile": {
		// No Validations
	},
	"v1.document.downloadDocument": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		documentListId: { type: "string", required: false, optional: true },
	},
	"v1.document.deleteDocument": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		applicantDocId: { type: "uuid", required: true }
	},
	"v1.document.verifyDocument": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		documentListId: { type: "number", required: false, optional: true },
		verification: { type: "boolean", optional: true }
	}
};
