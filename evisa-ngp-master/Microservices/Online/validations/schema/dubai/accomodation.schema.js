const patterns = require("./../../../regular-expressions");

/**
 * Accomodation Service
 * Parameters validation for Accomodation Service
 */
module.exports = {
	"v1.accommodation.submitAccommodation": {
		$$strict: true,
		emirateId: { type: "number", required: true },
		cityId: { type: "number", required: true },
		areaId: { type: "number", required: true },
		streetAddress: { type: "string", required: true, pattern: patterns.address, min: 1, max: 20 },
		buildingOrVilla: { type: "string", required: true, pattern: patterns.address, min: 1, max: 50 },
		floorNo: { type: "string", required: true, pattern: patterns.address, min: 1, max: 100 },
		flatOrVillaNo: { type: "string", required: true, pattern: patterns.address, min: 1, max: 20 },
		landmark: { type: "string", required: false, optional: true, empty: true, pattern: patterns.address, min: 0, max: 100 },
		makaniNo: { type: "string", required: false, optional: true, empty: true, pattern: patterns.numberWithSpaces, min: 0, max: 11 },
		addrDetailsOutsideUAE: { type: "string", required: true, pattern: patterns.address, min: 1, max: 100 },
		countryId: { type: "number", required: true },
		isdCodeForAddress: { type: "string", required: true, pattern: patterns.isdCode, min: 1, max: 6 },
		mobileNumberForAddress: { type: "string", min: 1, max: 12, required: true, pattern: patterns.phoneNumber },
		cityName: { type: "string", required: true, pattern: patterns.city, min: 1, max: 100 },
		isDraft: { type: "boolean", required: true },
		stage: { type: "string", required: true, pattern: patterns.alphabets, min: 1, max: 50 },
		applicationAlphId: { type: "uuid", required: true },
		applicantGroupAlphId: { type: "uuid", required: true },
	},
	"v1.accommodation.getAccommodation": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
	},
};
