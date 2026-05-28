/**
 * @module Index
 * @description Index of Repositories
 * @author KenySushant
 */
const userRepository = require("./user");
const emailRepository = require("./email");
const applicationRepository = require("./application");
const masterRepository = require("./master");
const paymentRepository = require("./payment");
const documentRepository = require("./document");
const accommodationRepository = require("./accommodation");
const passportRepository = require("./passport");
const travelRepository = require("./travel");
const additionalDetailsRepository = require("./additionalDetails");
const dashboardRepository = require("./dashboard");
const evoaRepository = require("./evoa");
const applicantDetailsRepository = require("./applicantDetails");
const commonRepository = require("./common");
const validationRepository = require("./validation");


module.exports = {
	userRepository,
	emailRepository,
	applicationRepository,
	masterRepository,
	paymentRepository,
	documentRepository,
	accommodationRepository,
	passportRepository,
	travelRepository,
	additionalDetailsRepository,
	dashboardRepository,
	evoaRepository,
	applicantDetailsRepository,
	commonRepository,
	validationRepository
};
