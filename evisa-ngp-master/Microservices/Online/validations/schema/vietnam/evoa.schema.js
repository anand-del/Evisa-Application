/**
 * EVOA Service
 * Parameters validation for EVOA Service
 */
module.exports = {
	"v1.evoa.getApplicationEvisa": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		applicantGroupAlphId: { type: "uuid", require: true },
	},
};
