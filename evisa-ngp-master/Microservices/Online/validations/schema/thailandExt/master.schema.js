const patterns = require("./../../../regular-expressions");
const { configurationFactory } = require("./../../../factories");
const configuration = configurationFactory();
const { clients } = configuration.database_config;
const clientNames = clients.map(e => e.name);

const masterArr = [
	"airLines",
	"currency",
	"nationality",
	"costOfTravelling",
	"maritalStatus",
	"profession",
	"occupation",
	"boolean",
	"passportType",
	"gender",
	"religion",
	"relationship",
	"purposeOfVisit",
	"entryType",
	"modeOfTransportation",
	"airport",
	"salutation",
	"occupation"
];

const listArr = [
	"city",
	"document",
	"service",
	"status",
	"employeeRole",
	"district",
	"subDistrict",
	"termsAndConditions",
	"state",
	"stampingLocation",
	"immigrationOffice"
];

/**
 * Master Service
 * Parameters validation for Master Service
 */
module.exports = {
	"v1.master.getVisaTypes": {
		$$strict: true,
		nationalityId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
		residencyId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
		visaCategoryId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
	},
	"v1.master.getThaiVisaTypes": {
		$$strict: true,
		passport_expiry_date: { type: "string", required: false, props: { year: "number", month: "number", day: "number" } },
		nationalityId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
		residencyId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
		visaCategoryId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
	},
	"v1.master.getVisaCategories": {
		$$strict: true,
		nationalityId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
		residencyId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
	},
	"v1.master.getThaiVisaCategories": {
		$$strict: true,
		currentVisaCategoryId: { type: "string", required: false }
	},
	"v1.master.getCurrentVisaCategories": {
		$$strict: true,
		nationalityId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
		residencyId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
	},
	"v1.master.getCurrentVisaSubCategories": {
		$$strict: true,
		currentVisaCategoryId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 }
	},
	"v1.master.getSubVisaCategories": {
		$$strict: true,
		nationalityId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
		residencyId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
		visaCategoryId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
		currentVisaCategoryId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 }
	},
	"v1.master.getSubDistrict": {
		$$strict: true,
		districtId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
	},
	"v1.master.getNationality": {
		$$strict: true,
		client: { type: "string", required: true, pattern: patterns.alphabets, enum: clientNames },
		cultureCode: { type: "string", required: true, pattern: patterns.cultureCode }
	},
	"v1.master.getLanguage": {
		$$strict: true,
		client: { type: "string", required: true, pattern: patterns.alphabets, enum: clientNames }
	},
	"v1.master.getResidency": {
		$$strict: true
	},
	"v1.master.getKeyFlag": {
		$$strict: true,
		client: { type: "string", required: true, pattern: patterns.alphabets, enum: clientNames },
		keyName: { type: "string", required: true },
	},
	"v1.master.getMaster": {
		$$strict: true,
		masterName: { type: "string", enum: masterArr, required: true },
		isNationality: { type: "string", optional: true, pattern: patterns.numbers }
	},
	"v1.master.getList": {
		$$strict: true,
		listName: { type: "string", enum: listArr, required: true },
	},
	"v1.master.getClockConfig": {
		$$strict: true,
		client: { type: "string", required: true, pattern: patterns.alphabets, enum: clientNames }
	},
	"v1.master.getAllStampingLocation": {
		$$strict: true
	},
	"v1.master.getApplyingLocation": {
		$$strict: true,
		visaCategoryId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
		ImmigrationOffice: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 }
	},
	"v1.master.getPreDestinationCountries": {
		$$strict: true,
		client: { type: "string", required: true, pattern: patterns.alphabets, enum: clientNames },
		cultureCode: { type: "string", required: true, pattern: patterns.cultureCode },
		residencyCode: { type: "string", optional: true },
	},
	"v1.master.getPreResidency": {
		$$strict: true,
		client: { type: "string", required: true, pattern: patterns.alphabets, enum: clientNames },
		cultureCode: { type: "string", required: true, pattern: patterns.cultureCode }
	},
};
