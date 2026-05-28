/**
 * @module Index
 * @description Index of Repositories
 * @author KenySushant
 */
const authenticationRepository = require("./authentication");
const emailRepository = require("./email");
const checklistRepository = require("./checklist");
const dashboardRepository = require("./dashboard");
const reportRepository = require("./report");
const masterRepository = require("./master");
const workspaceRepository = require("./workspace");
const documentRepository = require("./document");
const applicationRepository = require("./application");
const commonRepository = require("./common");
const evoaRepository = require("./evoa");
const ssoRepository = require("./sso");

module.exports = {
	emailRepository,
	authenticationRepository,
	checklistRepository,
	dashboardRepository,
	reportRepository,
	masterRepository,
	workspaceRepository,
	documentRepository,
	applicationRepository,
	commonRepository,
	evoaRepository,
	ssoRepository,
};
