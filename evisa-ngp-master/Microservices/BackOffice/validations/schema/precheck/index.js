const authenticationServiceSchema = require("./authentication.schema");
const applicationServiceSchema = require("./application.schema");
const checklistServiceSchema = require("./checklist.schema");
const dashboardServiceSchema = require("./dashboard.schema");
const documentServiceSchema = require("./document.schema");
const downloadServiceSchema = require("./download.schema");
const evoaServiceSchema = require("./evoa.schema");
const extractionServiceSchema = require("./extraction.schema");
const masterServiceSchema = require("./master.schema");
const notificationServiceSchema = require("./notification.schema");
const reportServiceSchema = require("./report.schema");
const workspaceServiceSchema = require("./workspace.schema");
const ALL_BLR_LTU = require("./ALL_BLR_LTU");

module.exports = {
	...authenticationServiceSchema,
	...applicationServiceSchema,
	...checklistServiceSchema,
	...dashboardServiceSchema,
	...documentServiceSchema,
	...downloadServiceSchema,
	...evoaServiceSchema,
	...extractionServiceSchema,
	...masterServiceSchema,
	...notificationServiceSchema,
	...reportServiceSchema,
	...workspaceServiceSchema,
	ALL_BLR_LTU
};
