const patterns = require("./../../../regular-expressions");

/**
 * Application Service
 * Parameters validation for Application Service
 */
module.exports = {
	"v1.application.assignApplicationsToAppraisee": {
		$$strict: true,
		applicantGroupIds: {
			type: "array",
			items: "uuid",
			optional: true,
			convert: true,
		},
		applicationAlphIds: {
			type: "array",
			items: "uuid",
			optional: true,
			convert: true,
		},
		operation: {
			type: "enum",
			required: true,
			values: ["assign", "re-assign"],
		},
		appraiseeId: { type: "uuid", required: true, min: 1, max: 100 },
	},
	"v1.application.getAppraisers": {
		$$strict: true,
		masterCode: {
			type: "string",
			required: true,
			pattern: patterns.alphabets,
			min: 1,
			max: 100,
		},
	},
	"v1.application.getEventsHistory": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
	},
	"v1.application.getApplicationStatusAndDate": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
	},
	"v1.application.addComments": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
		statusId: { type: "number", required: true },
		checklistMapIds: {
			type: "array",
			items: "number",
			required: true,
			empty: true,
		},
		comments: {
			type: "string",
			optional: true,
			min: 0,
			max: 400,
			pattern: patterns.freeTextPattern,
		},
		visaIssueDate: {
			type: "object",
			optional: true,
			props: {
				year: "number",
				month: "number",
				day: "number",
			},
		},
		visaValidFrom: {
			type: "object",
			optional: true,
			props: {
				year: "number",
				month: "number",
				day: "number",
			},
		},
		visaExpiry: {
			type: "object",
			optional: true,
			props: {
				year: "number",
				month: "number",
				day: "number",
			},
		},
		dateOfDispatch: {
			type: "object",
			optional: true,
			props: {
				year: "number",
				month: "number",
				day: "number",
			},
		},
		otherPurposeOfVisit: { type: "string", optional: true },
		visaCategoryId: { type: "number", optional: true },
		visaTypeId: { type: "number", optional: true },
		postalAddressLineOne: { type: "string", optional: true },
		postalAddressLineTwo: { type: "string", optional: true },
		postalTrackingReferenceNo: { type: "string", optional: true },
		numberEntries: { type: "number", optional: true },
		visaExpiryId: { type: "number", optional: true }
	},
	"v1.application.getStatusByTenant": {
		$$strict: true,
		statusMasterCode: { type: "string", required: false },
	},
	"v1.application.searchApplications": {
		$$strict: true,
		webRefNo: {
			type: "string",
			optional: true,
			min: 0,
			max: 50,
			pattern: patterns.searchApplications,
		},
		passportNumber: {
			type: "string",
			optional: true,
			min: 0,
			max: 50,
			pattern: patterns.searchApplications,
		},
		inwardNumber: {
			type: "string",
			optional: true,
			min: 0,
			max: 50,
			pattern: patterns.searchApplications,
		},
		firstName: {
			type: "string",
			optional: true,
			min: 0,
			max: 50,
			pattern: patterns.searchApplications,
		},
		lastName: {
			type: "string",
			optional: true,
			min: 0,
			max: 50,
			pattern: patterns.searchApplications,
		},
		mobileNumber: {
			type: "string",
			optional: true,
			min: 0,
			max: 50,
			pattern: patterns.searchApplications,
		},
		emailId: {
			type: "string",
			optional: true,
			min: 0,
			max: 50,
			pattern: patterns.searchApplications,
		},
		pageNumber: {
			type: "number",
			optional: true,
			pattern: patterns.searchApplications,
		},
		pageCount: {
			type: "number",
			optional: true,
			pattern: patterns.searchApplications,
		},
	},
	"v1.application.getSchema": {
		// No Validations
	},
	"multipart:v1.application.uploadEvoa": {
		// No Validations
	},
	"v1.application.getEvoa": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
	},
	"v1.application.getValidationValues": {
		$$strict: true,
		applicationAlphId: { type: "uuid", required: true },
	},
};
