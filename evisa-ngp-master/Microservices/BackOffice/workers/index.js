/**
 * @module Index
 * @description Index of Workers
 * @author KenySushant
 */
const authenticationWorker = require("./authentication");
const checklistWorker = require("./checklist");
const dashboardWorker = require("./dashboard");
const reportWorker = require("./report");
const notificationWorker = require("./notification");
const downloadWorker = require("./download");
const extractionWorker = require("./extraction");
const masterWorker = require("./master");
const workspaceWorker = require("./workspace");
const documentWorker = require("./document");
const applicationWorker = require("./application");
const evoaWorker = require("./evoa");
const ssoWorker = require("./sso");

module.exports = {
	authenticationWorker,
	checklistWorker,
	dashboardWorker,
	reportWorker,
	notificationWorker,
	downloadWorker,
	extractionWorker,
	masterWorker,
	workspaceWorker,
	documentWorker,
	applicationWorker,
	evoaWorker,
	ssoWorker,
};
