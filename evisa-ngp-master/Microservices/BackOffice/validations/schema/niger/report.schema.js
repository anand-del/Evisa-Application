const patterns = require("./../../../regular-expressions");

/**
 * Report Service
 * Parameters validation for Report Service
 */
module.exports = {
	"v1.report.getReport": {
		$$strict: true,
		name: { type: "string", required: true, min: 1, max: 30, pattern: patterns.alphaNumeric },
		fromDate: { type: "string", required: true, min: 1, max: 19, pattern: patterns["yyyy-mm-dd"] },
		toDate: { type: "string", required: true, min: 1, max: 19, pattern: patterns["yyyy-mm-dd"] },
		index: { type: "string", optional: true, empty: true, min: 0, pattern: patterns.numbers },
		pageCount: { type: "string", optional: true, empty: true, min: 1, pattern: patterns.numbers },
		webRefNo: { type: "string", optional: true, empty: true, pattern: patterns.alphaNumericWithoutSpecialCharacters, min: 0, max: 120 },
		visaStatusId: { type: "string", optional: true, empty: true, min: 0, max: 50, pattern: patterns.alphaNumericWithSpecialCharacters },
		nationalityId: { type: "string", optional: true, empty: true, min: 0, max: 50, pattern: patterns.numbers },
		POS: { type: "string", optional: true, empty: true, min: 0, max: 50, pattern: patterns.numbers },
		appraisalOfficer: { type: "string", optional: true, empty: true, min: 0, max: 100 },
		dateShared: { type: "string", required: false, optional: true, empty: true, min: 0, max: 40, pattern: patterns.dateShared },
		visaTypeId: { type: "string", required: false, optional: true, empty: true, min: 0, max: 30, pattern: patterns.numbers },
		visaCategoryId: { type: "string", required: false, optional: true, empty: true, min: 0, max: 30, pattern: patterns.numbers },
		statusId: { type: "string", required: false, optional: true, empty: true, min: 0, max: 30, pattern: patterns.numbers },
		appraisalId: { type: "string", required: false, optional: true, empty: true, min: 0, max: 50, pattern: patterns.alphaNumericWithSpecialCharacters },
		format: { type: "string", required: false, optional: true, empty: true, min: 0, max: 30, pattern: patterns.alphaNumericWithSpecialCharacters },
		orientation: { type: "string", required: false, optional: true, empty: true, min: 0, max: 30, pattern: patterns.alphaNumericWithSpecialCharacters },
		displayName: { type: "string", required: false, optional: true, empty: true, min: 0, max: 30, pattern: patterns.alphaNumericWithSpecialCharacters },
		totalRecords: { type: "string", required: false, optional: true, empty: true, min: 0, max: 30, pattern: patterns.alphaNumericWithSpecialCharacters },
	},
	"v1.report.downloadReport": {
		$$strict: true,
		reportformat: { type: "string", required: true, min: 3, max: 5 },
		name: { type: "string", required: true },
		fromDate: { type: "string", required: true, min: 1, max: 19, pattern: patterns["yyyy-mm-dd"] },
		toDate: { type: "string", required: true, min: 1, max: 19, pattern: patterns["yyyy-mm-dd"] },
		orientation: { type: "string", required: false, optional: true, empty: true, min: 0, max: 30, pattern: patterns.alphaNumericWithSpecialCharacters },
		displayName: { type: "string", required: true, min: 1, max: 200 },
		totalRecords: { type: "string", optional: true, empty: true, pattern: patterns.numbers },
		dateShared: { type: "string", required: false, optional: true, empty: true, min: 0, max: 50, pattern: patterns.dateShared },
		pageCount: { type: "string", required: false, optional: true, empty: true, min: 0, max: 50, pattern: patterns.numbers },
		nationalityId: { type: "string", required: false, optional: true, empty: true, min: 0, max: 50, pattern: patterns.numbers },
		POS: { type: "string", required: false, optional: true, empty: true, min: 0, max: 50, pattern: patterns.numbers },
		visaTypeId: { type: "string", required: false, optional: true, empty: true, min: 0, max: 50, pattern: patterns.numbers },
		visaCategoryId: { type: "string", required: false, optional: true, empty: true, min: 0, max: 50, pattern: patterns.numbers },
		index: { type: "string", required: false, optional: true, empty: true, min: 0, max: 50, pattern: patterns.numbers },
		webRefNo: { type: "string", required: false, optional: true, empty: true, min: 0, max: 120, pattern: patterns.alphaNumericWithoutSpecialCharacters },
		statusId: { type: "string", required: false, optional: true, empty: true, min: 0, max: 50, pattern: patterns.numbers },
		appraisalId: { type: "string", required: false, optional: true, empty: true, min: 0, max: 50, pattern: patterns.alphaNumericWithSpecialCharacters },
		format: { type: "string", required: false, optional: true, empty: true, min: 0, max: 50, pattern: patterns.alphaNumericWithSpecialCharacters },
	},
	"v1.report.downloadReceipt": {
		$$strict: true,
		webRefNo: { type: "string", required: false, optional: true, empty: true, min: 0, max: 120, pattern: patterns.alphaNumericWithoutSpecialCharacters },
		fileName: { type: "string", required: false, optional: true, empty: true, min: 0, max: 120 }

	}
};
