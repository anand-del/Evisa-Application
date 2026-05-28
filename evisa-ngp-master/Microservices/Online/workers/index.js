/**
 * @module Index
 * @description Index of Workers
 * @author KenySushant
 */
const notificationWorker = require("./notification");
const extractionWorker = require("./extraction");
const documentWorker = require("./document");
const masterWorker = require("./master");
const authWorker = require("./auth");
const paymentWorker = require("./payment");
const applicationWorker = require("./application");
const accommodationWorker = require("./accommodation");
const passportWorker = require("./passport");
const travelWorker = require("./travel");
const additionalDetailsWorker = require("./additionalDetails");
const applicantDetailsWorker = require("./applicantDetails");
const dashboardWorker = require("./dashboard");
const evoaWorker = require("./evoa");
const validationWorker = require("./validation");

module.exports = {
	notificationWorker,
	extractionWorker,
	documentWorker,
	masterWorker,
	authWorker,
	paymentWorker,
	applicationWorker,
	accommodationWorker,
	passportWorker,
	travelWorker,
	additionalDetailsWorker,
	applicantDetailsWorker,
	dashboardWorker,
	evoaWorker,
	validationWorker
};
