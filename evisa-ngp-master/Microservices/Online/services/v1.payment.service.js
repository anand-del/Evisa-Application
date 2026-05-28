"use strict";

const { paymentWorker } = require("../workers");

module.exports = {
	/**
	 * Service name
	 */
	name: "payment",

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
		 * Payment
		 *
		 * @returns {Object} Get Prepayment details of Applicants against applicantGroupAlphId
		 */
		getPrePayment: {
			handler: paymentWorker.getPrePayment
		},
		/**
		 * Payment
		 *
		 * @returns {Object} Get Post payment details of Applicants against applicantGroupAlphId
		 */
		getPostPayment: {
			handler: paymentWorker.getPostPayment
		},

		/**
		 * Payment
		 *
		 * @returns {Object} This API call inserts/updates the ApplicantsGroup payment details
		 */
		payment: {
			handler: paymentWorker.payment
		},
		/**
		 * Payment
		 *
		 * @returns {Object} This API downloads the payment receipt in PDF format
		 */
		download: {
			handler: paymentWorker.download
		},
		/**
		 * Payment
		 *
		 * @returns {Object} Post This is Server to Serve API Call
		 */
		notification: {
			handler: paymentWorker.notification
		},
		submitPostPayment: {
			handler: paymentWorker.submitPostPayment
		},
		/**
		 * Payment
		 *
		 * @returns {Object} Post This is Server to Serve API Call
		 */
		getOriginKeys: {
			handler: paymentWorker.getOriginKeys
		},
		/**
		 * Payment
		 *
		 * @returns {Object} Post This is Server to Serve API Call
		 */
		submitPayment: {
			handler: paymentWorker.submit
		},

		/**
		 * This handles is used to validate payment
		 *
		 * @returns {Object} Returns the validation result
		 */
		validation: {
			handler: paymentWorker.validation
		},

		/**
		 * This handles is used to validate payment
		 *
		 * @returns {Object} Returns the validation result
		 */
		routeFees: {
			handler: paymentWorker.routeFees
		},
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
