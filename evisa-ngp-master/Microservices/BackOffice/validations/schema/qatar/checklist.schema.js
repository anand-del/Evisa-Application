const patterns = require("../../../regular-expressions");

/**
 * Checklist Service
 * Parameters validation for Checklist Service
 */
module.exports = {
	"v1.checklist.getChecklist": {
		$$strict: true,
		statusId: {
			type: "string",
			optional: true,
			pattern: patterns.digitsArabic,
			min: 0,
			max: 100,
		},
	},
	"v1.checklist.addChecklist": {
		$$strict: true,
		description: {
			type: "string",
			required: true,
			min: 1,
			max: 250,
			pattern: patterns.alphabetsAndSpecialCharactersArabic,
		},
		statusId: { type: "number", required: true },
		isActive: { type: "enum", values: [0, 1] },
	},
	"v1.checklist.updateChecklist": {
		$$strict: true,
		description: {
			type: "string",
			required: true,
			min: 1,
			max: 250,
			pattern: patterns.alphabetsAndSpecialCharactersArabic,
		},
		statusId: { type: "number", required: true },
		isActive: { type: "enum", values: [0, 1] },
		checklistMapId: { type: "number", required: true },
	},
};
