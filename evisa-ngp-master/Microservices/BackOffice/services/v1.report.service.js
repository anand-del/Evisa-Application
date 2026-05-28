"use strict";

const { reportWorker } = require("../workers");
const { downloadWorker } = require("../workers");

module.exports = {
	/**
     * Service name
     */
	name: "report",

	/**
     * Service version
     */
	version: 1,

	/**
     * Service settings
     */
	settings: {},

	/**
     * Service dependencies
     */
	dependencies: [],

	/**
     * Actions
     */
	actions: {
		/**
         * Report
         *
         * @returns {Object} Get Report
         */
		getReport: {
			handler: reportWorker.getReport
		},
		/**
         * Download Report
         *
         * @returns {Buffer} Download Report
         */
		downloadReport: {
			handler: reportWorker.downloadReport
		},
		/**
         * Download Receipt
         *
         * @returns {Buffer} Download Receipt
         */
		 downloadReceipt: {
			handler: reportWorker.downloadReceipt
		},
		/**
		 * Appointment Report
		 *
		 */
		getAppointmentReport: {
			handler: reportWorker.getAppointmentReport
		},
		/**
		 * Download Appointment Report
		 *
		 */
		downloadAppointmentReport: {
			handler: reportWorker.downloadAppointmentReport
		},
		/**
		 * Get Biographic Details
		 *
		 */
		getBiographicDetails: {
			handler: reportWorker.getBiographicDetails
		},
		/**
		 * Checklist
		 *
		 * @returns {Object} Get Checklist
		 */
		// downloadReport: {
		// 	handler: downloadWorker.downloadReport
		// },

	},

	/**
     * Events
     */
	events: {},

	/**
     * Methods
     */
	methods: {},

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

	}
};
