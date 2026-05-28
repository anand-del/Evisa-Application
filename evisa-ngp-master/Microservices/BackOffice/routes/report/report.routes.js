/**
 * @module ReportRoutes
 * @description Routes for Report
 */
module.exports = {
	"OPTIONS /report/appointmentReport": "v1.report.getAppointmentReport",
	"GET /report/appointmentReport": "v1.report.getAppointmentReport",
	"OPTIONS /report/downloadAppointmentReport/:reportformat": "v1.report.downloadAppointmentReport",
	"GET /report/downloadAppointmentReport/:reportformat": "v1.report.downloadAppointmentReport",
	"OPTIONS /report/:name": "v1.report.getReport",
	"GET /report/:name": "v1.report.getReport",
	"OPTIONS /report/:name/:reportformat": "v1.report.downloadReport",
	"GET /report/:name/:reportformat": "v1.report.downloadReport",
	"OPTIONS /report/downloadReceipt/:webRefNo/:fileName": "v1.report.downloadReceipt",
	"GET /report/downloadReceipt/:webRefNo/:fileName": "v1.report.downloadReceipt",
	"OPTIONS /bi/api/v1/application/:applicationId": "v1.report.getBiographicDetails",
	"GET /bi/api/v1/application/:applicationId": "v1.report.getBiographicDetails",

	//report
	"OPTIONS /download/report": "v1.report.downloadReport",
	"GET /download/report": "v1.report.downloadReport"
};
