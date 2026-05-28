/**
 * EVOA Service
 * Parameters validation for EVOA Service
 */
module.exports = {
	"v1.evisa.downloadEvisa": {
		$$strict: true,
		visaNumber: {
			type: "string",
			required: true
		}
	}
};
