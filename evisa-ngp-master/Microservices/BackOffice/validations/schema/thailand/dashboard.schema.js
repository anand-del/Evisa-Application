const { configurationFactory } = require("./../../../factories");
const patterns = require("./../../../regular-expressions");

const configuration = configurationFactory();
const { clients } = configuration.database_config;

const clientNames = clients.map(e => e.name);
/**
 * Dashboard Service
 * Parameters validation for Dashboard Service
 */
module.exports = {
	"v1.dashboard.getDashboard": {
		$$strict: true,
		client: { type: "enum", values: clientNames, required: true },
		multitenancyId: { type: "string", required: true, pattern: patterns.multitenancyId },
		employeeId: { type: "string", required: true, pattern: patterns.employeeId },
		cultureCode: { type: "string", required: true, pattern: patterns.cultureCode, min: 2, max: 10 },
		startDate: { type: "string", required: true, min: 1, max: 19, pattern: patterns["yyyy-mm-dd"] },
		endDate: { type: "string", required: true, min: 1, max: 19, pattern: patterns["yyyy-mm-dd"] },
	},
};
