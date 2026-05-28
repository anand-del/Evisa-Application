const authServiceSchema = require("./auth.schema");
const applicationSchema = require("./application.schema");
const dashboardSchema = require("./dashboard.schema");
const documentSchema = require("./document.schema");
const evoaSchema = require("./evoa.schema");
const passportSchema = require("./passport.schema");
const applicantDetailsSchema = require("./applicant-details.schema");
const paymentSchema = require("./payment.schema");
const masterSchema = require("./master.schema");
const accomodationSchema = require("./accomodation.schema");

module.exports = {
	...authServiceSchema,
	...applicationSchema,
	...dashboardSchema,
	...documentSchema,
	...evoaSchema,
	...passportSchema,
	...applicantDetailsSchema,
	...paymentSchema,
	...masterSchema,
	...accomodationSchema,
};
