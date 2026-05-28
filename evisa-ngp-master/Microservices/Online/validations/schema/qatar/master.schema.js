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
	"modeOfTransportation",
	"entryType",
	"category",
	"financeSupport",
	"portOfEntry",
	"cashCarry",
	"qualification",
	"sponsorship",
	"jobcontract",
	"businesssector",
	"language",
	"addlanguage",
	"businessincubator"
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
		nationalityId: { type: "string", required: true, pattern: patterns.digitsArabic, min: 1, max: 3 },
		residencyId: { type: "string", required: true, pattern: patterns.digitsArabic, min: 1, max: 3 },
		visaCategoryId: { type: "string", required: true }
		// isQatarResident: { type: "string", required: false, optional: true   }
	},
	"v1.master.getVisaTypesQatar": {
		$$strict: true,
		nationalityId: { type: "string", required: true, pattern: patterns.digitsArabic, min: 1, max: 3 },
		residencyId: { type: "string", required: true, pattern: patterns.digitsArabic, min: 1, max: 3 },
		visaCategoryId: { type: "string", required: true },
		isQatarResident: { type: "string", required: true }
	},
	"v1.master.getUserDetails": {
		$$strict: true,
		client: { type: "string", required: true },
		email: { type: "string", required: true, pattern: patterns.email }
	},
	"v1.master.getVisaCategories": {
		$$strict: true,
		nationalityId: { type: "string", required: true, pattern: patterns.digitsArabic,  min: 1, max: 3 },
		residencyId: { type: "string", required: true, pattern: patterns.digitsArabic,  min: 1, max: 3 }
	},
	"v1.master.getNationality": {
		$$strict: true,
		client: { type: "string", required: true, pattern: patterns.alphabetsArabic, enum: clientNames },
		cultureCode: { type: "string", required: true, pattern: patterns.cultureCode }
	},
	"v1.master.getNationalityQatar": {
		$$strict: true,
		client: { type: "string", optional: true, pattern: patterns.alphabetsArabic, enum: clientNames },
		cultureCode: { type: "string", optional: true, pattern: patterns.cultureCode },
		isQatarResident: { type: "string", required: true }
	},
	"v1.master.getLanguage": {
		$$strict: true,
		client: { type: "string", required: true, pattern: patterns.alphabetsArabic, enum: clientNames }
	},
	"v1.master.addLanguage": {
		$$strict: true,
		client: { type: "string", required: true, pattern: patterns.alphabetsArabic, enum: clientNames },
		cultureCode: { type: "string", optional: true, pattern: patterns.cultureCode },
	},
	"v1.master.getResidency": {
		$$strict: true
	},
	"v1.master.getKeyFlag": {
		$$strict: true,
		client: { type: "string", required: true, pattern: patterns.alphabetsArabic, enum: clientNames },
		keyName: { type: "string", required: true },
	},
	"v1.master.getMaster": {
		$$strict: true,
		masterName: { type: "string", enum: masterArr, required: true },
		isNationality: { type: "string", optional: true, pattern: patterns.digitsArabic },
	},
	"v1.master.getPortOfEntry": {
		$$strict: true,
		modeOfTransport: { type: "string", optional: true }
	},
	"v1.master.getList": {
		$$strict: true,
		listName: { type: "string", enum: listArr, required: true },
	},
	"v1.master.getClockConfig": {
		$$strict: true,
		client: { type: "string", required: true, pattern: patterns.alphabetsArabic, enum: clientNames }
	},
	"v1.master.getPreDestinationCountries": {
		$$strict: true,
		client: { type: "string", required: true, pattern: patterns.alphabetsArabic, enum: clientNames },
		cultureCode: { type: "string", required: true, pattern: patterns.cultureCode },
		residencyCode: { type: "string", optional: true },
	},
	"v1.master.getPreResidency": {
		$$strict: true,
		client: { type: "string", required: true, pattern: patterns.alphabetsArabic, enum: clientNames },
		cultureCode: { type: "string", required: true, pattern: patterns.cultureCode }
	},
	"v1.master.getPermittedBefore": {
		$$strict: true,
		enabledForField: { type: "string", optional: true }
	},
};
