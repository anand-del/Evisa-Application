/**
 * @module Index
 * @description Index of Routes
 * @author KenySushant
 */
const authenticationRoutes = require("./authentication");
const reportRoutes = require("./report");
const masterRoutes = require("./master");
const documentRoutes = require("./document");
const applicationRoutes = require("./application");

module.exports = {
	authenticationRoutes,
	reportRoutes,
	masterRoutes,
	documentRoutes,
	applicationRoutes,
};
