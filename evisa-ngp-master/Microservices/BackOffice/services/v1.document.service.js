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
		/**
		 * Returns document content
		 *
		 * @returns {Object} Document with fileContent and mimeType
		 */
		getDocument: {
			handler: documentWorker.getDocument
		},
		/**
		 * Get Application Document Contents
		 *
		 * @returns {Object} VAF Details
		 */
		getApplicantDocumentsSummary: {
			handler: documentWorker.getApplicantDocumentsSummary
		},
		/**
		 * Convert any document to PDF
		 *
		 * @returns {Object} PDF
		 */
		convertAnyDocumentToPDF: {
			handler: documentWorker.convertAnyDocumentToPDF
		},
		/**
		 * Upload document
		 *
		 * @returns {Object} Acknowledgement
		 */
		uploadFile: {
			handler: documentWorker.uploadFile
		},

		downloadDocument: {
			handler: documentWorker.downloadDocument
		},
		deleteDocument: {
			handler: documentWorker.deleteDocument
		},
		downloadVisaApplicationForm: {
			handler: documentWorker.downloadVisaApplicationForm
		},
		removeDocument: {
			handler: documentWorker.removeDocument
		},
		verifyDocument: {
			handler: documentWorker.verifyDocument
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
		},
		downloadDocumentUrl: {
			handler: documentWorker.downloadDocumentUrl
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
