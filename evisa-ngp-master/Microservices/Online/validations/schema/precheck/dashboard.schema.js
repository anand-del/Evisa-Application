/**
 * Dashboard Service
 * Parameters validation for Dashboard Service
 */
module.exports = {
	"v1.dashboard.getApplications": {
		$$strict: true,
		requestType: { type: "string", required: true, min: 1, max: 50 }
	},
	"v1.dashboard.getApplicationsStatus": {
		$$strict: true,
		applicantGroupAlphId: { type: "uuid", required: true },
		applicationAlphId: { type: "uuid", required: true },
	},
	"v1.dashboard.deleteApplicationGroup": {
		$$strict: true,
		applicantGroupAlphId: { type: "uuid", required: true },
	},
};
