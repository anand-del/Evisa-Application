const authServiceSchema = require("./auth.schema");
const additionalDetailsSchema = require("./additional-details.schema");
const applicationSchema = require("./application.schema");
const dashboardSchema = require("./dashboard.schema");
const documentSchema = require("./document.schema");
const evoaSchema = require("./evoa.schema");
const passportSchema = require("./passport.schema");
const paymentSchema = require("./payment.schema");
const travelSchema = require("./travel.schema");
const masterSchema = require("./master.schema");


module.exports = {
	...authServiceSchema,
	...additionalDetailsSchema,
	...applicationSchema,
	...dashboardSchema,
	...documentSchema,
	...evoaSchema,
	...passportSchema,
	...paymentSchema,
	...travelSchema,
	...masterSchema
};
