/**
 * @module Index
 * @description Index of Routes
 * @author KenySushant
 */
const documentRoutes = require("./document");
const masterRoutes = require("./master");
const authRoutes = require("./auth");
const paymentRoutes = require("./payment");
const applicationRoutes = require("./application");

module.exports = {
	documentRoutes,
	masterRoutes,
	authRoutes,
	paymentRoutes,
	applicationRoutes,
};
