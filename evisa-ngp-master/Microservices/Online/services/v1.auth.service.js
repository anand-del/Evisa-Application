/**
 * @module AuthService
 * @description auth Service of the Online
 * @author KenySushant
 */
"use strict";

const { authWorker } = require("../workers");

module.exports = {
	/**
	 * Service name
	 */
	name: "auth",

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
		 * Register User
		 *
		 * @returns {Object} Registration response
		 */
		registration: {
			handler: authWorker.registration,
		},
		/**
		 * Generate OTP tokeny
		 *
		 * @return {Object} Object with OTP
		 */

		generateOTP: {
			handler: authWorker.generateOTP
		},
		/**
		 * Authenticate User with Email and OTP
		 *
		 * @returns {Object} User Details
		 */
		login: {
			handler: authWorker.login
		},
		/**
		 *  check email exists
		 *
		 * @returns {Object}  with exist as ture or false
		 */
		checkEmailExist: {
			handler: authWorker.checkEmailExist
		},
		/**
		 * Logout user
	  	 *
		 * @returns {Object} Acknowledgement
		 */
		logout: {
			handler: authWorker.logout
		},
		/**
		 *  activateUser
		 *
		 * @returns {Object}  Result
		 */
		activateUser: {
			handler: authWorker.activateUser
		},
		/**
		 * Verify OTP
		 *
		 * @returns {Object} Result
		 */
		verifyOTP: {
			handler: authWorker.verifyOTP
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

	}
};
