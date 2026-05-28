"use strict";

const { documentWorker } = require("./../workers");
const { extractionWorker } = require("./../workers");

module.exports = {
	/**
	 * Service name
	 */
	name: "document",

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
		upload: {
			handler: documentWorker.upload
		},
		getAllDocuments: {
			handler: documentWorker.getAllDocuments
		},
		complete: {
			handler: documentWorker.complete
		},
		copyDoc: {
			handler: documentWorker.copyDoc
		},
		getPendingDocuments: {
			handler: documentWorker.getPendingDocuments
		},
		deleteDocument: {
			handler: documentWorker.deleteDocument
		},
		getDocumentModuleBuffer: {
			handler: documentWorker.getDocumentModuleBuffer
		},
		copyDocumentsFromOtherApplications: {
			handler: documentWorker.copyDocumentsFromOtherApplications
		},
		downloadVisaApplicationForm: {
			handler: documentWorker.downloadVisaApplicationForm
		},
		removeDocument: {
			handler: documentWorker.removeDocument
		},
		/**
		 * Upload document
		 *
		 * @returns {String} Returns uploaded document's ID
		 */
		uploadDocumentBuffer: {
			handler: extractionWorker.uploadDocumentBuffer
		},
		/**
		 * Get document's extracted details
		 *
		 * @returns {Object} Extracted details of the document
		 */
		getDocumentExtractedDetailsById: {
			handler: extractionWorker.getDocumentExtractedDetailsById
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
