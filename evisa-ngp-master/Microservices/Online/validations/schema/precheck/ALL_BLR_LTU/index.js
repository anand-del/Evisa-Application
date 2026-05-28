const passportSchema = require("./passport.schema");
const accomodationSchema = require("./accomodation.schema");
const applicantDetailsSchema = require("./applicant-details.schema");
const travelSchema = require("./travel.schema");


module.exports = {
	...passportSchema,
	...accomodationSchema,
	...applicantDetailsSchema,
	...travelSchema
};
