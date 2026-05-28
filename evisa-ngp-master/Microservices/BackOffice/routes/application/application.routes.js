/**
 * @module ApplicationRoutes
 * @description Routes for Application
 */
module.exports = {
	"OPTIONS /applications/assign": "v1.application.assignApplicationsToAppraisee",
	"POST /applications/assign": "v1.application.assignApplicationsToAppraisee",
	"OPTIONS /appraisers": "v1.application.getAppraisers",
	"GET /appraisers": "v1.application.getAppraisers",
	"OPTIONS /applications/:applicationAlphId/events": "v1.application.getEventsHistory",
	"GET /applications/:applicationAlphId/events": "v1.application.getEventsHistory",
	"OPTIONS /applications/:applicationAlphId/status": "v1.application.getApplicationStatusAndDate",
	"GET /applications/:applicationAlphId/status": "v1.application.getApplicationStatusAndDate",
	"OPTIONS /application/validation-values": "v1.application.getValidationValues",
	"GET /application/validation-values": "v1.application.getValidationValues",
	"OPTIONS /applications/:applicationAlphId/comments": "v1.application.addComments",
	"POST /applications/:applicationAlphId/comments": "v1.application.addComments",
	"OPTIONS /applications/statusbytenant": "v1.application.getStatusByTenant",
	"GET /applications/statusbytenant": "v1.application.getStatusByTenant",
	"OPTIONS /applications/search": "v1.application.searchApplications",
	"POST /applications/search": "v1.application.searchApplications",
	"OPTIONS /applications/getSchema": "v1.application.getSchema",
	"GET /applications/getSchema": "v1.application.getSchema",
	"OPTIONS /applications/uploadEvoa": "multipart:v1.application.uploadEvoa",
	"POST /applications/uploadEvoa": "multipart:v1.application.uploadEvoa",
	"OPTIONS /applications/getEvoa": "v1.application.getEvoa",
	"GET /applications/getEvoa": "v1.application.getEvoa",
	"OPTIONS /applications/validation-values": "v1.application.getValidationValues",
	"GET /applications/validation-values": "v1.application.getValidationValues",
	"OPTIONS /applications/:applicationAlphId/fields": "v1.application.getFieldsHistory",
	"GET /applications/:applicationAlphId/fields": "v1.application.getFieldsHistory",
	"OPTIONS /applications/verificationList": "v1.application.getVerificationList",
	"GET /applications/verificationList": "v1.application.getVerificationList",
	"OPTIONS /applications/allocateSlot": "v1.application.allocateSlot",
	"POST /applications/allocateSlot": "v1.application.allocateSlot",
	"OPTIONS /applications/getSlotTable/:tableName": "v1.application.getSlotTable",
	"GET /applications/getSlotTable/:tableName": "v1.application.getSlotTable",

	// checklist
	"GET /checklist": "v1.application.getChecklist",
	"OPTIONS /checklist": "v1.application.addChecklist",
	"POST /checklist": "v1.application.addChecklist",
	"OPTIONS /updatechecklist": "v1.application.updateChecklist",
	"POST /updatechecklist": "v1.application.updateChecklist",

	//dashboard
	"OPTIONS /dashboard": "v1.application.getDashboard",
	"GET /dashboard": "v1.application.getDashboard",

	//evoa
	"OPTIONS /evoa/get-application-evisa": "v1.application.getApplicationEvisa",
	"GET /evoa/get-application-evisa": "v1.application.getApplicationEvisa",
	"OPTIONS /evoa/getEvisaDocument": "v1.application.getEvisaDocument",
	"GET /evoa/getEvisaDocument": "v1.application.getEvisaDocument",

	//sso
	"OPTIONS /sso/tenant-list": "v1.application.getTenantList",
	"GET /sso/tenant-list": "v1.application.getTenantList",

	// workspace
	"OPTIONS /workspace": "v1.application.getWorkspaceDetails",
	"GET /workspace": "v1.application.getWorkspaceDetails",
	"GET /workspace/list": "v1.application.getApplicationsSummary",
	"GET /workspace/vaf": "v1.application.getVAFDetails",
	"OPTIONS /workspace/vaf": "v1.application.updateVAFDetails",
	"POST /workspace/vaf": "v1.application.updateVAFDetails",
	"OPTIONS /workspace/filter": "v1.application.getWorkspaceFilterDetails",
	"GET /workspace/filter": "v1.application.getWorkspaceFilterDetails",
	"OPTIONS /workspace/getpushpaymentlist": "v1.application.getPendingPaymentDetails",
	"GET /workspace/getpushpaymentlist": "v1.application.getPendingPaymentDetails",
	"OPTIONS /workspace/pushPayment": "v1.application.pushPayment",
	"POST /workspace/pushPayment": "v1.application.pushPayment",
	"OPTIONS /workspace/getpushpaymentlist/:reportformat": "v1.application.downloadPaymentReport",
	"GET /workspace/getpushpaymentlist/:reportformat": "v1.application.downloadPaymentReport",
	"GET /getFamilyMember": "v1.application.getFamilyMember"
};
