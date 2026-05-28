/* eslint-disable require-jsdoc */
"use strict";

const { applicationWorker } = require("../workers");
const { dashboardWorker } = require("../workers");
const { checklistWorker } = require("../workers");
const { evoaWorker } = require("../workers");
const { ssoWorker } = require("../workers");
const { workspaceWorker } = require("./../workers");

module.exports = {
	/**
	 * Service name
	 */
	name: "application",

	/**
	 * Service version
	 */
	version: 1,

	/**
	 * Service settings
	 */
	settings: {

	},

	/**
	 * Service dependencies
	 */
	dependencies: [],

	/**
	 * Actions
	 */
	actions: {
		/**
		 * Assign bulk applications
		 */
		assignApplicationsToAppraisee: {
			handler: applicationWorker.assignApplicationsToAppraisee
		},
		/**
		 * Get Appraisers
		 */
		getAppraisers: {
			handler: applicationWorker.getAppraisers
		},
		/**
		 * Get Event History of the Appliation
		 */
		getEventsHistory: {
			handler: applicationWorker.getEventsHistory
		},
		/**
		 * Get Status and Date
		 */
		getApplicationStatusAndDate: {
			handler: applicationWorker.getApplicationStatusAndDate
		},
		/**
		 * Add Comments on the application
		 */
		addComments: {
			handler: applicationWorker.addComments
		},
		/**
		 * Get Status List By Tenant and Employee
		 */
		getStatusByTenant: {
			params: {
				statusMasterCode: { type: "string", required: false }
			},
			handler: applicationWorker.getStatusByTenant
		},

		/**
		 * Search Applications
		 */
		searchApplications: {
			handler: applicationWorker.searchApplications
		},
		/**
		 * get Schema
		 */
		getSchema: {
			cache: {
				keys: ["getSchema", "#details.employee.client","destinationId","residencyId"],
				ttl: 300
			},
			handler: applicationWorker.getSchema
		},
		uploadEvoa: {
			timeout: 300000,
			handler: applicationWorker.uploadEvoa
		},
		getEvoa: {
			handler: applicationWorker.getEvoa
		},
		getValidationValues: {
			handler: applicationWorker.getValidationValues
		},
		/**
		 * Get Event History of the Fields
		 */
		getFieldsHistory: {
			handler: applicationWorker.getFieldsHistory
		},
		/**
		 * Get Event History of the Fields
		 */
		getVerificationList: {
			handler: applicationWorker.getVerificationList
		},
		/**
		 * Create slots
		 */
		allocateSlot: {
			handler: applicationWorker.allocateSlot
		},
		/**
		 * Get slot tables
		 */
		getSlotTable: {
			handler: applicationWorker.getSlotTable
		},
		/**
		 * Get Checklist
		 *
		 * @returns {Array} Checklist
		 */
		getChecklist: {
			handler: checklistWorker.getChecklist
		},
		/**
		 * Add Checklist
		 *
		 * @returns {String} Add checklist acknowledgement
		 */
		addChecklist: {
			handler: checklistWorker.createChecklist
		},
		/**
		 * Update Checklist
		 *
		 * @returns {String} Update checklist acknowledgement
		 */
		updateChecklist: {
			handler: checklistWorker.updateChecklist
		},
		/**
         * Dashboard
         *
         * @returns {Object} Get Dashboard
         */
		getDashboard: {
			handler: dashboardWorker.getDashboard
		},

		/**
		 * Download EVOA
		 */
		getApplicationEvisa: {
			handler: evoaWorker.getApplicationEvisa
		},
		getEvisaDocument: {
			handler: evoaWorker.getEvisaDocument
		},
		/**
				 * SSO's Employee Tenant List
				 *
				 * @returns {Object} Return tenant list
				 */
		getTenantList: {
			handler: ssoWorker.getTenantList
		},
		/**
		 * Get Workspace Details
		 *
		 * @returns {Object} Workspace details
		 */
		getWorkspaceDetails: {
			handler: workspaceWorker.getWorkspaceDetails
		},
		getWorkspaceFilterDetails: {
			handler: workspaceWorker.getWorkspaceFilterDetails
		},
		/**
		 * Get Application Summary based on filter
		 *
		 * @returns {Object} EVisa Applications
		 */
		getApplicationsSummary: {
			handler: workspaceWorker.getApplicationsSummary
		},
		/**
		 * Get VAF Details
		 *
		 * @returns {Object} VAF Details
		 */
		getVAFDetails: {
			handler: workspaceWorker.getVAFDetails
		},
		/**
		 * Update VAF Details
		 *
		 * @returns {Object} Acknowledgement
		 */
		updateVAFDetails: {
			handler: workspaceWorker.updateVAFDetails,
		},
		/**
		 * Get pending payment details list
		 *
		 * @returns {Object} Acknowledgement
		 */
		getPendingPaymentDetails: {
			handler: workspaceWorker.getPendingPaymentDetails,
		},
		/**
		 * push pending payment details list
		 *
		 * @returns {Object} Acknowledgement
		 */
		pushPayment: {
			handler: workspaceWorker.pushPayment,
		},
		/**
		 * download the payment report
		 *
		 * @returns {Object} buffer
		 */
		downloadPaymentReport: {
			handler: workspaceWorker.downloadPaymentReport,
		},
		/**
		 * get Family member details
		 *
		 * @returns {Object} Family details
		 */
		getFamilyMember: {
			handler: workspaceWorker.getFamilyMember
		},

	},

	/**
	 * Events
	 */
	events: {

	},

	/**
	 * Methods
	 */
	methods: {

	},

	/**
	 * Service created lifecycle event handler
	 * @returns {Object} Undefined
	 */
	created() {

	},

	/**
	 * Service created lifecycle event handler
	 * @returns {Object} Undefined
	 */
	started() {

	},

	/**
	 * Service created lifecycle event handler
	 * @returns {Object} Undefined
	 */
	stopped() {

	},
};
