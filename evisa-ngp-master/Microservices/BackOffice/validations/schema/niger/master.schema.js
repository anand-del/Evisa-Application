const { configurationFactory } = require("./../../../factories");
const patterns = require("./../../../regular-expressions");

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
			pattern: patterns.alphabets,
		},
	},
	"v1.master.getLanguage": {
		$$strict: true,
		client: { type: "string", required: true, enum: clientNames },
	},
	"v1.master.getParentChildData": {
		$$strict: true,
		contentType: { type: "string", required: true, min: 1, max: 20 },
		parentId: { type: "string", optional: true, pattern: patterns.numbers },
	},
	"v1.master.getMaster": {
		$$strict: true,
		masterName: { type: "string", required: true, pattern: patterns.alphabets },
	},
	"v1.master.getEmployeeRole": {
		// No Validations
	},
	"v1.master.getResidency": {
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
			pattern: patterns.numbers,
		},
		residencyId: { type: "string", required: true, pattern: patterns.numbers },
		visaCategoryId: {
			type: "string",
			required: true,
			pattern: patterns.numbers,
		},
	},
	"v1.master.getAllStampingLocation": {
		$$strict: true
	},
	"v1.master.getVisaCategories": {
		$$strict: true,
		nationalityId: {
			type: "string",
			required: true,
			pattern: patterns.numbers,
		},
		residencyId: { type: "string", required: true, pattern: patterns.numbers },
		visaCategoryId: { type: "string", optional: true, pattern: patterns.numbers, min: 1, max: 3  },
	},
	"v1.master.getThaiVisaTypes": {
		$$strict: true,
		passport_expiry_date: { type: "string", required: false, props: { year: "number", month: "number", day: "number" } },
		nationalityId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
		residencyId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3 },
		visaCategoryId: { type: "string", required: true, pattern: patterns.numbers, min: 1, max: 3  },
	},
	"v1.master.getThaiVisaCategories": {
		$$strict: true,
		currentVisaCategoryId: { type: "string", required: false }
	},
	"v1.master.getCurrentVisaCategories": {
		$$strict: true,
		nationalityId: { type: "string", required: true, pattern: patterns.numbers,  min: 1, max: 3 },
		residencyId: { type: "string", required: true, pattern: patterns.numbers,  min: 1, max: 3 },
	},
	"v1.master.getCurrentVisaSubCategories": {
		$$strict: true,
		currentVisaCategoryId: { type: "string", required: false }
	},
	"v1.master.getSubVisaCategories": {
		$$strict: true,
		nationalityId: { type: "string", required: true, pattern: patterns.numbers,  min: 1, max: 3 },
		residencyId: { type: "string", required: true, pattern: patterns.numbers,  min: 1, max: 3 },
		visaCategoryId: { type: "string", required: true, pattern: patterns.numbers,  min: 1, max: 3 },
		currentVisaCategoryId: { type: "string", required: true, pattern: patterns.numbers,  min: 1, max: 3 }
	},
	"v1.master.getSubDistrict": {
		$$strict: true,
		districtId: { type: "string", required: true, pattern: patterns.numbers,  min: 1, max: 3 },
	},
	"v1.master.getMasters": {
		masterType: { type: "string", required: true, pattern: patterns.alphabets },
	},
	"v1.master.getMasterData": {
		masterName: { type: "string", required: true, pattern: patterns.alphabets },
	},
	"v1.master.saveMasterData": {
		masterName: { type: "string", required: true, pattern: patterns.alphabets },
		id: { type: "number", optional: true, pattern: patterns.numbers },
		masterCode: {
			type: "string",
			optional: true,
			pattern: patterns.masterCode,
		},
		description: {
			type: "string",
			optional: true,
			pattern: patterns.freeTextPattern,
		},
		displayName: { type: "string", optional: true, pattern: patterns.freeTextPattern },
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
			pattern: patterns.alphabetsAndSpecialCharacters,
		},
		isDownloaded: {
			type: "string",
			optional: true,
			pattern: patterns.alphabets,
		},
	},
	"v1.master.updateProductConfig": {
		$$strict: true,
		keyName: {
			type: "string",
			required: true,
			pattern: patterns.alphabetsAndSpecialCharacters,
		},
		keyValue: {
			type: "string",
			required: true,
			pattern: patterns.alphaNumeric,
		},
	},
	"v1.master.getRouteConfig": {
		routeType: { type: "string", required: true, pattern: patterns.alphabets },
	},
	"v1.master.uploadFileConfig": {},
};
