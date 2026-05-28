"use strict";

const { authenticationWorker } = require("../workers");

module.exports = {
	/**
	 * Service name
	 */
	name: "authentication",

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
		 * Authenticate's Employee
		 *
		 * @returns {Object} Employee details and permissions
		 */
		login: {
			handler: authenticationWorker.login
		},
		changePassword: {
			handler: authenticationWorker.changePassword
		},

		forgotPassword: {
			handler: authenticationWorker.forgotPassword
		},

		verifyAuth: {
			handler: authenticationWorker.verifyAuth
		},

		resetpassword: {
			handler: authenticationWorker.resetpassword
		},
		/**
		 * Logout Employee
		 *
		 * @returns {Object} Acknowledgement
		 */
		logout: {
			handler: authenticationWorker.logout
		},
		/**
		 * Upsert Employee
		 *
		 * @returns {Object} Acknowledgement
		 */
		upsertEmployee: {
			handler: authenticationWorker.upsertEmployee
		},
		/**
		 * Get Employees
		 *
		 * @returns {Object} Acknowledgement
		 */
		getEmployees: {
			handler: authenticationWorker.getEmployees
		},
		/**
		 * Upsert Employee Role
		 *
		 * @returns {Object} Acknowledgement
		 */
		upsertEmployeeRole: {
			handler: authenticationWorker.upsertEmployeeRole
		},
		/**
		 * Get Employee Roles
		 *
		 * @returns {Object} Acknowledgement
		 */
		getEmployeeRoles: {
			handler: authenticationWorker.getEmployeeRoles
		},
		/**
		 * Get Hierarchy By Roles
		 *
		 * @returns {Array} Hierarchy By Roles
		 */
		getHierarchyByRoles: {
			handler: authenticationWorker.getHierarchyByRoles
		},
		/**
		 * Get Hierarchy By Role Id
		 *
		 * @returns {Array} Hierarchy By Role Id
		 */
		getHierarchyByRoleId: {
			handler: authenticationWorker.getHierarchyByRoleId
		},
		/**
		 * Update Hierarchy By Role Id
		 *
		 * @returns {Object} Acknowledgement
		 */
		upsertHierarchyByRoleId: {
			handler: authenticationWorker.upsertHierarchyByRoleId
		},
		/**
		 * Get All Hierarchies
		 *
		 * @returns {Array} Hierarchies
		 */
		getAllHierarchies: {
			handler: authenticationWorker.getAllHierarchies
		},
		/**
		 * Upsert Hierarchy
		 *
		 * @returns {Object} Acknowledgement
		 */
		upsertHierarchy: {
			handler: authenticationWorker.upsertHierarchy
		},
		/**
		 * Get Status By Role Id
		 *
		 * @returns {Object} Get status with access
		 */
		getStatusByRoleId: {
			handler: authenticationWorker.getStatusByRoleId
		},
		/**
		 * Upsert Status By Role Id
		 */
		upsertStatusByRoleId: {
			handler: authenticationWorker.upsertStatusByRoleId
		},
		/**
		 * External Notication call for Brazil
		 */
		brazilNotification: {
			handler: authenticationWorker.getNotification
		},
		/**
		 * Get Application
		 */
		getBiographicDetails: {
			handler: authenticationWorker.getBiographicDetails
		},
		/**
		 * Get Document
		 */
		getDocuments: {
			handler: authenticationWorker.getDocuments
		},
		rejectApplicationMOI: {
			handler: authenticationWorker.rejectApplicationMOI
		},
		approveApplicationMOI: {
			handler: authenticationWorker.approveApplicationMOI
		},
		requestAdditionalDocApplicationMOI: {
			handler: authenticationWorker.requestAdditionalDocApplicationMOI
		},
		getApplicationsByStatus: {
			handler: authenticationWorker.getApplicationsByStatus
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
