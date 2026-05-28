const patterns = require("./../../../regular-expressions");

/**
 * Accomodation Service
 * Parameters validation for Accomodation Service
 */
module.exports = {
	"v1.accommodation.submitAccommodation": {
		$$strict: true,
		cityId: { type: "number", required: true },
		districtId: { type: "number", required: true },
		subDistrictId: { type: "number", required: true },
		areaId: { type: "number", required: true },
		pinCode: { type: "string", optional: true, min: 0, max: 10 },
		accommodationOrOwnerName: { type: "string", required: true, pattern: patterns.name, min: 0, max: 50 },
		accommodationISDCode: { type: "string", required: true, pattern: patterns.isdCode, min: 1, max: 6 },
		accommodationMobile: { type: "string", required: true, pattern: patterns.phoneNumber, min: 1, max: 12 },
		streetAddress: { type: "string", required: true, pattern: patterns.address, min: 1, max: 20 },
		floorNo: { type: "string", required: true, pattern: patterns.address, min: 1, max: 100 },
		landmark: { type: "string", required: false, optional: true, empty: true, pattern: patterns.address, min: 0, max: 100 },
		countryId: { type: "number", required: true },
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
