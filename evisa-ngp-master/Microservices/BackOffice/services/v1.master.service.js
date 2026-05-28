/* eslint-disable no-unused-vars */
/* eslint-disable require-jsdoc */
/* eslint-disable no-mixed-spaces-and-tabs */
"use strict";

const { masterWorker } = require("../workers");
const patterns = require("./../regular-expressions");

module.exports = {
	/**
	 * Service name
	 */
	name: "master",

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
		 * Get Master Details
		 *
		 * @returns {Object} Returns Master
		 */
		getMaster: {
			cache: {
				keys: ["masterName", "#details.employee.client", "#details.employee.cultureCode"]
			},
			handler: masterWorker.getMaster
		},
		/**
		 * Get Master Information
		 */
		getParentChildData: {
			cache: {
				keys: ["getParentChildData", "parentId", "#details.employee.client", "#details.employee.cultureCode", "contentType"]
			},
			handler: masterWorker.getParentChildData
		},
		getLstMaster: {
			cache: {
				keys: ["lstMasterName", "#details.employee.client", "#details.employee.cultureCode","inputOptionalParameter"]
			},
			handler: masterWorker.getLstMaster
		},
		visacategoryetqat: {
			cache: {
				keys: ["visacategoryetqat", "#details.employee.client", "#details.employee.cultureCode"]
			},
			handler: masterWorker.visacategoryetqat
		},
		visatypeetqat: {
			cache: {
				keys: ["visatypeetqat", "#details.employee.client", "#details.employee.cultureCode"]
			},
			handler: masterWorker.visatypeetqat
		},
		getLanguage: {
			cache: {
				keys: ["getLanguage", "client"]
			},
			handler: masterWorker.getLanguage
		},
		addLanguage: {
			cache: {
				keys: ["addLanguage", "client", "#details.employee.client", "#details.employee.cultureCode"]
			},
			handler: masterWorker.addLanguage
		},
		getEmployeeRole: {
			cache: {
				keys: ["getEmployeeRole", "#details.employee.client", "#details.employee.cultureCode"]
			},
			handler: masterWorker.getEmployeeRole
		},
		getResidency: {
			cache: {
				keys: ["getResidency", "#details.employee.client", "#details.employee.cultureCode"]
			},
			handler: masterWorker.getResidency
		},
		/**
		 * Get Destination Countries
		 */
		getDestinationCountries: {
			cache: {
				keys: ["getDestinationCountries", "#details.employee.client", "#details.employee.cultureCode"]
			},
			handler: masterWorker.getDestinationCountries
		},
		getNationality: {
			cache: {
				keys: ["getNationality", "#details.employee.client", "#details.employee.cultureCode"]
			},
			handler: masterWorker.getNationality
		},
		getNationalityQatar: {
			cache: {
				keys: ["getNationalityQatar", "#details.employee.client", "#details.employee.cultureCode", "isQatarResident"]
			},
			handler: masterWorker.getNationalityQatar
		},
		getCountryCode: {
			cache: {
				keys: ["getCountryCode", "#details.employee.client", "#details.employee.cultureCode"]
			},
			handler: masterWorker.getCountryCode
		},
		getStatusPostPayment: {
			cache: {
				keys: ["getStatusPostPayment", "#details.employee.client", "#details.employee.cultureCode"]
			},
			handler: masterWorker.getStatusPostPayment
		},
		getVisaTypes: {
			cache: {
				keys: ["getVisaTypes","nationalityId","residencyId","visaCategoryId","destinationId","#details.employee.client","#details.employee.cultureCode"]
			},
			handler: masterWorker.getVisaTypes
		},
		getVisaTypesQatar: {
			cache: {
				keys: ["getVisaTypesQatar", "nationalityId", "residencyId", "visaCategoryId", "destinationId", "#details.employee.client", "#details.employee.cultureCode","isQatarResident"]
			},
			handler: masterWorker.getVisaTypesQatar
		},
		/**
		 * Get getAllStampingLocation Master Information
		 */
		 getAllStampingLocation: {
			cache: {
				keys: ["getAllStampingLocation", "#details.employee.client","#details.employee.cultureCode"]
			},
			handler: masterWorker.getAllStampingLocation
		},
		/**
		 * Get Visa Types
		 *
		 * @returns {Array} Visa Types
		 */
		getVisaCategories: {
			cache: {
				keys: ["getVisaCategories","nationalityId","residencyId","destinationId","#details.employee.client","#details.employee.cultureCode"]
			},
			handler: masterWorker.getVisaCategories
		},
		/**
		 * Get Visa Types
		 *
		 * @returns {Array} Visa Types
		 */
		 getThaiVisaTypes: {
			cache: {
				keys: ["getThaiVisaTypes","getThaiVisaTypes","passport_expiry_date","nationalityId","residencyId","visaCategoryId","destinationId","#details.user.client","#details.user.cultureCode"]
			},
			handler: masterWorker.getThaiVisaTypes
		},

		getThaiVisaCategories: {
			cache: {
				keys: ["getThaiVisaCategories","currentVisaCategoryId","#details.employee.client","#details.employee.cultureCode"]
			},
			handler: masterWorker.getThaiVisaCategories
		},
		getCurrentVisaCategories: {
			cache: {
				keys: ["getCurrentVisaCategories","visaCategoryId","nationalityId","residencyId","destinationId","#details.employee.client","#details.employee.cultureCode"]
			},
			handler: masterWorker.getCurrentVisaCategories
		},

		getCurrentVisaSubCategories: {
			cache: {
				keys: ["getCurrentVisaSubCategories","currentVisaCategoryId","#details.employee.client","#details.employee.cultureCode"]
			},
			handler: masterWorker.getCurrentVisaSubCategories
		},
		getSubVisaCategories: {
			cache: {
				keys: ["getSubVisaCategories","visaCategoryId","currentVisaCategoryId","nationalityId","residencyId","destinationId","#details.employee.client","#details.employee.cultureCode"]
			},
			handler: masterWorker.getSubVisaCategories
		},
		getSubDistrict: {
			cache: {
				keys: ["getSubDistrict","districtId","#details.employee.client","#details.employee.cultureCode"]
			},
			handler: masterWorker.getSubDistrict
		},
		getMasters: {
			handler: masterWorker.getMasters
		},
		getMasterData: {
			handler: masterWorker.getMasterData
		},
		saveMasterData: {
			handler: masterWorker.saveMasterData
		},
		getProductConfig: {
			handler: masterWorker.getProductConfig
		},
		updateProductConfig: {
			handler: masterWorker.updateProductConfig
		},
		uploadFileConfig: {
			handler: masterWorker.uploadFileConfig
		},
		getRouteConfig: {
			handler: masterWorker.getRouteConfig
		},
		getVAC: {
			handler: masterWorker.getVAC
		},
		/**
		 * Get Mapping
		 *
		 * @returns {Array} Mapping detailss
		 */
		getMapping: {
			handler: masterWorker.getMapping
		},
		getPortOfEntry: {
			cache: {
				keys: ["getPortOfEntry","modeOfTransport","#details.employee.client","#details.employee.cultureCode"]
			},
			handler: masterWorker.getPortOfEntry
		},
		/**
		 * Get Permitted Before
		 */
		 getPermittedBefore: {
			cache: {
				keys: ["getPermittedBefore","enabledForField","#details.user.client","#details.user.cultureCode"]
			},
			handler: masterWorker.getPermittedBefore
		},
		getApplyingLocation: {
			cache: {
				keys: ["getApplyingLocation", "visaCategoryId", "ImmigrationOffice", "#details.employee.client", "#details.employee.cultureCode"]
			},
			handler: masterWorker.getApplyingLocation
		},
		getStatesFromCountryCode: {
			cache: {
				keys: ["getStatesFromCountryCode", "client","nationalityId"]
			},
			handler: masterWorker.getStatesFromCountryCode
		},
		getList: {
			cache: {
				keys: ["getList", "listName", "#details.employee.client", "#details.employee.cultureCode", "inputOptionalParameter"]
			},
			handler: masterWorker.getList
		},
		getVisaStatus: {
			cache: {
				keys: [ "getVisaStatus", "#details.employee.client", "#details.employee.cultureCode"]
			},
			handler: masterWorker.getVisaStatus
		},
		getZipCodesFromCountryAndStateCode: {
			cache: {
				keys: ["getZipCodesFromCountryAndStateCode", "client","nationalityId","stateOrProvinceofAddressId"]
			},
			handler: masterWorker.getZipCodesFromCountryAndStateCode
		},
		getJurisdictionFromCountryStateAndZipCode: {
			cache: {
				keys: ["getJurisdictionFromCountryStateAndZipCode", "client","nationalityId","stateOrProvinceofAddressId", "zipcodeIdOfAddress"]
			},
			handler: masterWorker.getJurisdictionFromCountryStateAndZipCode

		},
		getOtherNationality: {
			cache: {
				keys: ["getOtherNationality", "#details.employee.client", "#details.employee.cultureCode"]
			},
			handler: masterWorker.getOtherNationality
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
