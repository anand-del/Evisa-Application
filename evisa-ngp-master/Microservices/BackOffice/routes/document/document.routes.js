/**
 * @module DocumentRoutes
 * @description Routes for Document
 */
module.exports = {
	"OPTIONS /documents/:applicationAlphId/summary": "v1.document.getApplicantDocumentsSummary",
	"GET /documents/:applicationAlphId/summary": "v1.document.getApplicantDocumentsSummary",
	"OPTIONS /documents/:applicantDocId": "v1.document.getDocument",
	"GET /documents/:applicantDocId": "v1.document.getDocument",
	"OPTIONS /documents/to-pdf": {
		type: "multipart",
		busboyConfig: {
			limits: { files: 1 }
		},
		action: "v1.document.convertAnyDocumentToPDF"
	},
	"POST /documents/to-pdf": {
		type: "multipart",
		busboyConfig: {
			limits: { files: 1 }
		},
		action: "v1.document.convertAnyDocumentToPDF"
	},
	"OPTIONS /documents/upload": "multipart:v1.document.uploadFile",
	"POST /documents/upload": "multipart:v1.document.uploadFile",
	"OPTIONS /documents/download": "v1.document.downloadDocument",
	"GET /documents/download": "v1.document.downloadDocument",
	"OPTIONS /documents/delete": "v1.document.deleteDocument",
	"GET /documents/delete": "v1.document.deleteDocument",
	"GET /document/application-form": "v1.document.downloadVisaApplicationForm",
	"OPTIONS /document/application-form": "v1.document.downloadVisaApplicationForm",
	"OPTIONS /document/remove-document": "v1.document.removeDocument",
	"POST /document/remove-document": "v1.document.removeDocument",
	"OPTIONS /document/verify-document": "v1.document.verifyDocument",
	"POST /document/verify-document": "v1.document.verifyDocument",
	"OPTIONS /bi/documentdownload/:client/:documentId/:applicationAlphId": "v1.document.downloadDocumentUrl",
	"GET /bi/documentdownload/:client/:documentId/:applicationAlphId": "v1.document.downloadDocumentUrl",

};
