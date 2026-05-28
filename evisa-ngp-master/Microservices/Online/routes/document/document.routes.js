/**
 * @module DocumentRoutes
 * @description Routes for Document
 */
module.exports = {
	"OPTIONS /document": "multipart:v1.document.upload",
	"POST /document": "multipart:v1.document.upload",
	"OPTIONS /document/get-all-documents": "v1.document.getAllDocuments",
	"GET /document/get-all-documents": "v1.document.getAllDocuments",
	"OPTIONS /document/complete": "v1.document.complete",
	"POST /document/complete": "v1.document.complete",
	"OPTIONS /document/copy-doc": "v1.document.copyDoc", // For copying flight details
	"POST /document/copy-doc": "v1.document.copyDoc", // TODO create SP for this
	"OPTIONS /document/get-pending-documents": "v1.document.getPendingDocuments",
	"GET /document/get-pending-documents": "v1.document.getPendingDocuments", // TODO will be tested after all modules changes done
	"OPTIONS /document/delete": "v1.document.deleteDocument",
	"POST /document/delete": "v1.document.deleteDocument", // TODO SP need to be changes
	"GET /document/get-document-module-buffer": "v1.document.getDocumentModuleBuffer",
	"POST /document/copy": "v1.document.copyDocumentsFromOtherApplications",
	"OPTIONS /document/copy": "v1.document.copyDocumentsFromOtherApplications",
	"GET /document/application-form": "v1.document.downloadVisaApplicationForm",
	"OPTIONS /document/application-form": "v1.document.downloadVisaApplicationForm",
	"OPTIONS /document/remove-document": "v1.document.removeDocument",
	"POST /document/remove-document": "v1.document.removeDocument"
};
