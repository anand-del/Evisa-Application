/**
 * @module MasterService
 * @description Master Service of the Online
 * @author KenySushant
 */
"use strict";
/*eslint-disable require-jsdoc*/
/* eslint-disable no-mixed-spaces-and-tabs*/
const { masterWorker } = require("./../workers");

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
		 * Get Master Information
		 */
		getMaster: {
			cache: {
				keys: ["getMaster", "masterName", "#details.user.client", "#details.user.cultureCode"]
			},
			handler: masterWorker.getMaster
		},
		/**
		 * Get Master Information
		 */
		getParentChildData: {
			cache: {
				keys: ["getParentChildData", "parentId", "#details.user.client", "#details.user.cultureCode", "contentType"]
			},
			handler: masterWorker.getParentChildData
		},
		/**
		 * Get List Information
		 */
		getList: {
			cache: {
				keys: ["getList", "listName", "#details.user.client", "#details.user.cultureCode", "inputOptionalParameter"]
			},
			handler: masterWorker.getList
		},
		/**
		 * Get Language Master Information
		 */
		getLanguage: {
			cache: {
				keys: ["getLanguage", "client", "#details.user.client", "#details.user.cultureCode"]
			},
			handler: masterWorker.getLanguage
		},
		addLanguage: {
			cache: {
				keys: ["addLanguage", "client", "#details.user.client", "#details.user.cultureCode"]
			},
			handler: masterWorker.addLanguage
		},
		getStatesFromCountryCode: {
			cache: {
				keys: ["getStatesFromCountryCode", "client","nationalityId"]
			},
			handler: masterWorker.getStatesFromCountryCode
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
		/**
		 * Get getAllStampingLocation Master Information
		 */
		getAllStampingLocation: {
			cache: {
				keys: ["getAllStampingLocation", "#details.user.client", "#details.user.cultureCode"]
			},
			handler: masterWorker.getAllStampingLocation
		},
		/**
		 * Get Nationality Master Information
		 */
		getNationality: {
			cache: {
				keys: ["getNationality", "client", "cultureCode"]
			},
			handler: masterWorker.getNationality
		},
		getOtherNationality: {
			cache: {
				keys: ["getOtherNationality", "client", "cultureCode"]
			},
			handler: masterWorker.getOtherNationality
		},
		getNationalityQatar: {
			cache: {
				keys: ["getNationality", "#details.user.client", "#details.user.cultureCode", "isQatarResident"]
			},
			handler: masterWorker.getNationalityQatar
		},
		/**
		 * Get Nationality Master Information
		 */
		getResidency: {
			cache: {
				keys: ["getResidency", "#details.user.client", "#details.user.cultureCode"]
			},
			handler: masterWorker.getResidency
		},
		/**
		 * Get Destination Countries
		 */
		getDestinationCountries: {
			cache: {
				keys: ["getDestinationCountries", "#details.user.client", "#details.user.cultureCode", "residencyId"]
			},
			handler: masterWorker.getDestinationCountries
		},
		/**
		 * Get countryCode Token
		 *
		 * @returns {Array} master Details
		 */
		getCountryCode: {
			cache: {
				keys: ["getCountryCode", "client", "cultureCode"]
			},
			handler: masterWorker.getCountryCode
		},
		/**
		 * Get Visa Types
		 *
		 * @returns {Array} Visa Types
		 */
		getVisaTypes: {
			cache: {
				keys: ["getVisaTypes", "nationalityId", "residencyId", "visaCategoryId", "destinationId", "#details.user.client", "#details.user.cultureCode"]
			},
			handler: masterWorker.getVisaTypes
		},
		getVisaTypesQatar: {
			cache: {
				keys: ["getVisaTypes", "nationalityId", "residencyId", "visaCategoryId", "destinationId", "#details.user.client", "#details.user.cultureCode","isQatarResident"]
			},
			handler: masterWorker.getVisaTypesQatar
		},
		/**
		 * Get Visa Types
		 *
		 * @returns {Array} Visa Types
		 */
		getThaiVisaTypes: {
			cache: {
				keys: ["getThaiVisaTypes", "getThaiVisaTypes", "passport_expiry_date", "nationalityId", "residencyId", "visaCategoryId", "destinationId", "#details.user.client", "#details.user.cultureCode"]
			},
			handler: masterWorker.getThaiVisaTypes
		},
		/**
		 * Get Visa Types
		 *
		 * @returns {Array} Visa Types
		 */
		getVisaCategories: {
			cache: {
				keys: ["getVisaCategories", "nationalityId", "residencyId", "destinationId", "#details.user.client", "#details.user.cultureCode"]
			},
			handler: masterWorker.getVisaCategories
		},

		getThaiVisaCategories: {
			cache: {
				keys: ["getThaiVisaCategories", "currentVisaCategoryId", "#details.user.client", "#details.user.cultureCode"]
			},
			handler: masterWorker.getThaiVisaCategories
		},

		getCurrentVisaCategories: {
			cache: {
				keys: ["getCurrentVisaCategories", "visaCategoryId", "nationalityId", "residencyId", "destinationId", "#details.user.client", "#details.user.cultureCode"]
			},
			handler: masterWorker.getCurrentVisaCategories
		},

		getCurrentVisaSubCategories: {
			cache: {
				keys: ["getCurrentVisaSubCategories", "currentVisaCategoryId", "#details.user.client", "#details.user.cultureCode"]
			},
			handler: masterWorker.getCurrentVisaSubCategories
		},

		getSubVisaCategories: {
			cache: {
				keys: ["getSubVisaCategories", "visaCategoryId", "currentVisaCategoryId", "nationalityId", "residencyId", "destinationId", "#details.user.client", "#details.user.cultureCode"]
			},
			handler: masterWorker.getSubVisaCategories
		},

		getSubDistrict: {
			cache: {
				keys: ["getSubDistrict", "districtId", "#details.user.client", "#details.user.cultureCode"]
			},
			handler: masterWorker.getSubDistrict
		},
		/**
		 * Get Clock Config
		 */
		getClockConfig: {
			cache: {
				keys: ["getClockConfig", "client"]
			},
			handler: masterWorker.getClockConfig
		},
		/**
		 * Get Image link
		 */
		getKeyFlag: {
			cache: {
				keys: ["getKeyFlag", "client", "keyName"]
			},
			handler: masterWorker.getKeyFlag
		},
		/**
		 * Get Pre Destination Countries
		 */
		getPreDestinationCountries: {
			cache: {
				keys: ["getPreDestinationCountries", "client", "cultureCode", "residencyCode"]
			},
			handler: masterWorker.getPreDestinationCountries
		},
		/**
		 * Get Pre Residency Countries
		 */
		getPreResidency: {
			cache: {
				keys: ["getPreResidency", "client", "cultureCode"]
			},
			handler: masterWorker.getPreResidency
		},
		/**
		 * Get Mapping
		 *
		 * @returns {Array} Mapping detailss
		 */
		getMapping: {
			handler: masterWorker.getMapping
		},
		/**
		 * Get Port of Entry
		 */
		getPortOfEntry: {
			cache: {
				keys: ["getPortOfEntry", "modeOfTransport", "#details.user.client", "#details.user.cultureCode"]
			},
			handler: masterWorker.getPortOfEntry
		},
		getApplyingLocation: {
			cache: {
				keys: ["getApplyingLocation", "visaCategoryId", "ImmigrationOffice", "#details.user.client", "#details.user.cultureCode"]
			},
			handler: masterWorker.getApplyingLocation
		},
		/**
		 * Get Permitted Before
		 */
		getPermittedBefore: {
			cache: {
				keys: ["getPermittedBefore", "enabledForField", "#details.user.client", "#details.user.cultureCode"]
			},
			handler: masterWorker.getPermittedBefore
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
