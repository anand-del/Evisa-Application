/**
 * EVOA Service
 * Parameters validation for EVOA Service
 */
module.exports = {
	"v1.application.getApplicationEvisa": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		applicantGroupAlphId: { type: "uuid", require: true },
	},
};
