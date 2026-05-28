const authServiceSchema = require("./auth.schema");
const applicationSchema = require("./application.schema");
const dashboardSchema = require("./dashboard.schema");
const documentSchema = require("./document.schema");
const evoaSchema = require("./evoa.schema");
const passportSchema = require("./passport.schema");
const paymentSchema = require("./payment.schema");
const masterSchema = require("./master.schema");
const evisaSchema = require("./evisa.schema");

module.exports = {
	...authServiceSchema,
	...applicationSchema,
	...dashboardSchema,
	...documentSchema,
	...evoaSchema,
	...passportSchema,
	...paymentSchema,
	...masterSchema,
	...evisaSchema
};
