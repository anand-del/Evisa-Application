const authServiceSchema = require("./auth.schema");
const applicationSchema = require("./application.schema");
const dashboardSchema = require("./dashboard.schema");
const documentSchema = require("./document.schema");
const evoaSchema = require("./evoa.schema");
const passportSchema = require("./passport.schema");
const paymentSchema = require("./payment.schema");
const masterSchema = require("./master.schema");
const travelSchema = require("./travel.schema");
const accomodationSchema = require("./accomodation.schema");
const additionalDetailsSchema = require("./additional-details.schema");

module.exports = {
	...authServiceSchema,
	...applicationSchema,
	...dashboardSchema,
	...documentSchema,
	...evoaSchema,
	...passportSchema,
	...paymentSchema,
	...masterSchema,
	...travelSchema,
	...accomodationSchema,
	...additionalDetailsSchema
};
