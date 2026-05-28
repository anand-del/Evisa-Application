/**
 * @module NotificationService
 * @description Notification Service of the Online
 * @author KenySushant
 */
// @ts-check
"use strict";

const { notificationWorker } = require("../workers");

module.exports = {
	name: "notification",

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
		 * Send Email
		 */
		sendEmail: {
			handler: notificationWorker.emailWithAmazonSES
		}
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

	}
};
