const { configurationFactory } = require("../../../factories");
const patterns = require("../../../regular-expressions");

const configuration = configurationFactory();
const { clients } = configuration.database_config;

const clientNames = clients.map((e) => e.name);

/**
 * Master Service
 * Parameters validation for Master Service
 */
module.exports = {
	"v1.master.getLstMaster": {
		$$strict: true,
		lstMasterName: {
			type: "string",
			required: true,
			pattern: patterns.alphabetsArabic,
		},
	},
	"v1.master.getLanguage": {
		$$strict: true,
		client: { type: "string", required: true, enum: clientNames },
	},
	"v1.master.addLanguage": {
		$$strict: true,
		client: { type: "string", required: true, enum: clientNames },
		cultureCode: { type: "string", optional: true, pattern: patterns.cultureCode },
	},
	"v1.master.getParentChildData": {
		$$strict: true,
		contentType: { type: "string", required: true, min: 1, max: 20 },
		parentId: { type: "string", optional: true, pattern: patterns.digitsArabic },
	},
	"v1.master.getMaster": {
		$$strict: true,
		masterName: { type: "string", required: true, pattern: patterns.alphabetsArabicArabic },
	},
	"v1.master.getEmployeeRole": {
		// No Validations
	},
	"v1.master.getResidency": {
		// No Validations
	},
	"v1.master.getNationalityQatar": {
		// No Validations
	},
	"v1.master.getNationality": {
		// No Validations
	},
	"v1.master.getCountryCode": {
		// No Validations
	},
	"v1.master.getStatusPostPayment": {
		// No Validations
	},
	"v1.master.getDestinationCountries": {
		// No Validations
	},
	"v1.master.getVisaTypes": {
		$$strict: true,
		nationalityId: {
			type: "string",
			required: true,
			pattern: patterns.digitsArabic,
		},
		residencyId: { type: "string", required: true, pattern: patterns.digitsArabic },
		visaCategoryId: {
			type: "string",
			required: true,
			pattern: patterns.digitsArabic,
		},
	},
	"v1.master.getVisaTypesQatar": {
		$$strict: true,
		nationalityId: { type: "string", required: true, pattern: patterns.digitsArabic, min: 1, max: 3 },
		residencyId: { type: "string", required: true, pattern: patterns.digitsArabic, min: 1, max: 3 },
		visaCategoryId: { type: "string", required: true },
		isQatarResident: { type: "string", required: true }
	},
	"v1.master.getVisaCategories": {
		$$strict: true,
		nationalityId: {
			type: "string",
			required: true,
			pattern: patterns.digitsArabic,
		},
		residencyId: { type: "string", required: true, pattern: patterns.digitsArabic },
	},
	"v1.master.visacategoryetqat": {
	},
	"v1.master.visatypeetqat": {
	},
	"v1.master.getMasters": {
		masterType: { type: "string", required: true, pattern: patterns.alphabetsArabic },
	},
	"v1.master.getMasterData": {
		masterName: { type: "string", required: true, pattern: patterns.alphabetsArabic },
	},
	"v1.master.saveMasterData": {
		masterName: { type: "string", required: true, pattern: patterns.alphabetsArabic },
		id: { type: "number", optional: true, pattern: patterns.digitsArabic },
		masterCode: {
			type: "string",
			optional: true,
			pattern: patterns.masterCode,
		},
		description: {
			type: "string",
			optional: true,
			pattern: patterns.alphabetsAndSpecialCharactersArabic,
		},
		displayName: {
			type: "string",
			optional: true,
			pattern: patterns.alphabetsAndSpecialCharactersArabic,
		},
		mfaKey: {
			type: "string",
			optional: true,
		},
		isActive: { type: "number" },
	},
	"v1.master.getProductConfig": {
		$$strict: true,
		keyName: {
			type: "string",
			optional: true,
			pattern: patterns.alphabetsArabicAndSpecialCharacters,
		},
		isDownloaded: {
			type: "string",
			optional: true,
			pattern: patterns.alphabetsArabic,
		},
	},
	"v1.master.updateProductConfig": {
		$$strict: true,
		keyName: {
			type: "string",
			required: true,
			pattern: patterns.alphabetsArabicAndSpecialCharacters,
		},
		keyValue: {
			type: "string",
			required: true,
			pattern: patterns.digitsArabic,
		},
	},
	"v1.master.getRouteConfig": {
		routeType: { type: "string", required: true, pattern: patterns.alphabetsArabic },
	},
	"v1.master.uploadFileConfig": {},
	"v1.master.getPermittedBefore": {
		$$strict: true,
		enabledForField: { type: "string", optional: true }
	},
};
