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
	"boolean",
	"passportType",
	"gender",
	"religion",
	"relationship",
	"purposeOfVisit",
	"entryType"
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
	"state"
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
		destinationId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3  }
	},
	"v1.master.getVisaCategories": {
		$$strict: true,
		nationalityId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
		residencyId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
		destinationId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3  }
	},
	"v1.master.getCountryCode": {
		$$strict: true,
		client: { type: "string", required: true, pattern: patterns.alphabets },
		cultureCode: { type: "string", required: true, pattern: patterns.cultureCode },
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
		client: { type: "string", required: true, pattern: patterns.alphabets }
	},
	"v1.master.getDestinationCountries": {
		$$strict: true,
		residencyId: { type: "string", optional: true },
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
