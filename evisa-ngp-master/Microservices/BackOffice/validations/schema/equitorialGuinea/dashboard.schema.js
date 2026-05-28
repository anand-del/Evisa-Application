const patterns = require("../../../regular-expressions");

/**
 * Dashboard Service
 * Parameters validation for Dashboard Service
 */
module.exports = {
	"v1.dashboard.getDashboard": {
		$$strict: true,
		startDate: {
			type: "string",
			required: true,
			min: 1,
			max: 19,
			pattern: patterns["yyyy-mm-dd"],
		},
		endDate: {
			type: "string",
			required: true,
			min: 1,
			max: 19,
			pattern: patterns["yyyy-mm-dd"],
		},
	},
};
