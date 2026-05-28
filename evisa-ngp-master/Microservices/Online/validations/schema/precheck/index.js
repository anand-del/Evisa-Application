const authServiceSchema = require("./auth.schema");
const accomodationSchema = require("./accomodation.schema");
const additionalDetailsSchema = require("./additional-details.schema");
const applicantDetailsSchema = require("./applicant-details.schema");
const applicationSchema = require("./application.schema");
const dashboardSchema = require("./dashboard.schema");
const documentSchema = require("./document.schema");
const evoaSchema = require("./evoa.schema");
const passportSchema = require("./passport.schema");
const paymentSchema = require("./payment.schema");
const travelSchema = require("./travel.schema");
const masterSchema = require("./master.schema");
const ALL_BLR_LTU = require("./ALL_BLR_LTU");
const evisaSchema = require("./evisa.schema");

module.exports = {
	...authServiceSchema,
	...accomodationSchema,
	...additionalDetailsSchema,
	...applicantDetailsSchema,
	...applicationSchema,
	...dashboardSchema,
	...documentSchema,
	...evoaSchema,
	...passportSchema,
	...paymentSchema,
	...travelSchema,
	...masterSchema,
	...evisaSchema,
	ALL_BLR_LTU
};
