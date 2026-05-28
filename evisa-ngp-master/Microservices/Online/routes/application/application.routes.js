/**
 * @module ApplicationRoutes
 * @description Routes for application
 */
module.exports = {
	"OPTIONS /application/submit-eligibility": "v1.application.submitEligibility",
	"POST /application/submit-eligibility": "v1.application.submitEligibility",
	"OPTIONS /application/get-eligibility": "v1.application.getEligibility",
	"GET /application/get-eligibility": "v1.application.getEligibility",
	"OPTIONS /application/get-slots": "v1.application.getSlots",
	"GET /application/get-slots": "v1.application.getSlots",
	"OPTIONS /application/book-appointment": "v1.application.bookAppointment",
	"POST /application/book-appointment": "v1.application.bookAppointment",
	"OPTIONS /application/schedule-appointment": "v1.application.scheduleAppointment",
	"POST /application/schedule-appointment": "v1.application.scheduleAppointment",
	"OPTIONS /application/confirm-appointment": "v1.application.confirmAppointment",
	"POST /application/confirm-appointment": "v1.application.confirmAppointment",
	"OPTIONS /application/delete-application": "v1.application.deleteApplication",
	"POST /application/delete-application": "v1.application.deleteApplication",
	"OPTIONS /application/get-applicants-list": "v1.application.getApplicantsList",
	"GET /application/get-applicants-list": "v1.application.getApplicantsList",
	"OPTIONS /application/get-schema": "v1.application.getSchema",
	"GET /application/get-schema": "v1.application.getSchema",
	"OPTIONS /application/pre-track-status": "v1.application.preTrackStatus",
	"POST /application/pre-track-status": "v1.application.preTrackStatus",
	"OPTIONS /application/track-status": "v1.application.trackStatus",
	"POST /application/track-status": "v1.application.trackStatus",
	"OPTIONS /application/save-draft": "v1.application.saveDraft",
	"POST /application/save-draft": "v1.application.saveDraft",
	"OPTIONS /application/visa-expected-date": "v1.application.visaExpectedDate",
	"GET /application/visa-expected-date": "v1.application.visaExpectedDate",
	"OPTIONS /application/validation-values": "v1.application.getValidationValues",
	"GET /application/validation-values": "v1.application.getValidationValues",
	"OPTIONS /application/update-applicant": "v1.application.updateApplicantDetails",
	"POST /application/update-applicant": "v1.application.updateApplicantDetails",
	"GET /application/features/:keyName(ALLOW_COPY_TRAVEL|ALLOW_COPY_ACCOMMODATION|ALLOW_VAF_FORM_DOWNLOAD|ALLOW_EVISA_FORM_DOWNLOAD|show_delete_btn_submitted_application)": "v1.application.getFeatures",
	"OPTIONS /application/features/:keyName(ALLOW_COPY_TRAVEL|ALLOW_COPY_ACCOMMODATION|ALLOW_VAF_FORM_DOWNLOAD|ALLOW_EVISA_FORM_DOWNLOAD|show_delete_btn_submitted_application)": "v1.application.getFeatures",
	"OPTIONS /application/save-form": "v1.application.saveForm",
	"POST /application/save-form": "v1.application.saveForm",
	"OPTIONS /application/update-applicant-flow-sequence": "v1.application.updateApplicantFlowSequence",
	"POST /application/update-applicant-flow-sequence": "v1.application.updateApplicantFlowSequence",
	"OPTIONS /application/reschedule-appointment": "v1.application.rescheduleAppointment",
	"POST /application/reschedule-appointment": "v1.application.rescheduleAppointment",
	"OPTIONS /application/track-status-EG": "v1.application.trackStatusEG",
	"POST /application/track-status-EG": "v1.application.trackStatusEG",
	"OPTIONS /application/getApprovedStatus": "v1.application.getApprovedStatus",
	"GET /application/getApprovedStatus": "v1.application.getApprovedStatus",
	"OPTIONS /application/visaDuration": "v1.application.visaDuration",
	"GET /application/visaDuration": "v1.application.visaDuration",

	//Dashboard
	"OPTIONS /dashboard/get-applications": "v1.application.getApplications",
	"GET /dashboard/get-applications": "v1.application.getApplications",
	"OPTIONS /dashboard/get-applications-status": "v1.application.getApplicationsStatus",
	"GET /dashboard/get-applications-status": "v1.application.getApplicationsStatus",
	"OPTIONS /dashboard/delete-application-group": "v1.application.deleteApplicationGroup",
	"POST /dashboard/delete-application-group": "v1.application.deleteApplicationGroup",// Note:- Not used
	"OPTIONS /dashboard/download": "v1.application.downloadDocument",
	"GET /dashboard/download": "v1.application.downloadDocument",

	//ApplicantDetailsRoutes
	"OPTIONS /applicant-details/submit-applicant-details": "v1.application.submitApplicantDetails",
	"POST /applicant-details/submit-applicant-details": "v1.application.submitApplicantDetails",
	"OPTIONS /applicant-details/get-applicant-details": "v1.application.getApplicantDetails",
	"GET /applicant-details/get-applicant-details": "v1.application.getApplicantDetails",

	//additionalDetailsRoutes
	"OPTIONS /additional-details/submit-additional-details": "v1.application.submitAdditionalDetails",
	"POST /additional-details/submit-additional-details": "v1.application.submitAdditionalDetails",
	"OPTIONS /additional-details/get-additional-details": "v1.application.getAdditionalDetails",
	"GET /additional-details/get-additional-details": "v1.application.getAdditionalDetails",

	//AccommodationRoutes
	"OPTIONS /accommodation/submit-accommodation": "v1.application.submitAccommodation",
	"POST /accommodation/submit-accommodation": "v1.application.submitAccommodation",
	"OPTIONS /accommodation/get-accommodation": "v1.application.getAccommodation",
	"GET /accommodation/get-accommodation": "v1.application.getAccommodation",

	//EvoaRoutes
	"OPTIONS /evoa/get-application-evisa": "v1.application.getApplicationEvisa",
	"GET /evoa/get-application-evisa": "v1.application.getApplicationEvisa",
	"OPTIONS /evoa/download-evisa": "v1.application.downloadEvisa",
	"GET /evoa/download-evisa": "v1.application.downloadEvisa",

	//PassportRoutes
	"OPTIONS /passport": "v1.application.upsertPassport",
	"POST /passport": "v1.application.upsertPassport",
	"GET /passport": "v1.application.getPassport",
	"OPTIONS /addFamilyMember": "v1.application.addFamilyMember",
	"POST /addFamilyMember": "v1.application.addFamilyMember",
	"GET /getFamilyMember": "v1.application.getFamilyMember",
	"OPTIONS /updateFamilyMember": "v1.application.updateFamilyMember",
	"POST /updateFamilyMember": "v1.application.updateFamilyMember",

	//TravelRoutes
	"OPTIONS /travel": "v1.application.upsertTravel",
	"POST /travel": "v1.application.upsertTravel",
	"GET /travel": "v1.application.getTravel",

	//ValidationRoutes
	"OPTIONS /asan/validation": "v1.validation.blackListValidation",
	"POST /asan/validation": "v1.validation.blackListValidation"

};
