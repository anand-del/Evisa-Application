/**
 * Dashboard Service
 * Parameters validation for Dashboard Service
 */
module.exports = {
	"v1.application.getApplications": {
		$$strict: true,
		requestType: { type: "string", required: true, min: 1, max: 10 }
	},
	"v1.application.getApplicationsStatus": {
		$$strict: true,
		applicantGroupAlphId: { type: "uuid", required: true },
		applicationAlphId: { type: "uuid", required: true },
	}
};
