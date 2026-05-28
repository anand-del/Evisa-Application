/**
 * Evoa Service
 * Parameters validation for Evoa Service
 */
module.exports = {
	"v1.evoa.getApplicationEvisa": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	},
	"v1.evoa.getEvisaDocument": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true }
	}
};
