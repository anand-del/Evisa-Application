/**
 * @module ApplicationService
 * @description Application Service of the Online
 * @author Yogesh Nishad
 */
"use strict";

const { applicationWorker } = require("../workers");
const { accommodationWorker } = require("../workers");
const { applicantDetailsWorker } = require("../workers");
const { additionalDetailsWorker } = require("../workers");
const { dashboardWorker } = require("../workers");
const { evoaWorker } = require("../workers");
const { passportWorker } = require("./../workers");
const { travelWorker } = require("./../workers");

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
		 * submit Eligibility Information
		 */
		submitEligibility: {
			handler: applicationWorker.submitEligibility
		},
		/**
		 * submit draft of Eligibility
		 */
		submitEligibilityDraft: {
			handler: applicationWorker.submitEligibility
		},
		/**
		 * get Eligibility Information
		 */
		getEligibility: {
			handler: applicationWorker.getEligibility
		},
		/**
				 * get Eligibility Information
				 */
		getSlots: {
			handler: applicationWorker.getSlots
		},
		/**
		 * Get appointment list
		 */
		bookAppointment: {
			handler: applicationWorker.bookAppointment
		},
		/**
		 * Schedule appointment
		 */
		scheduleAppointment: {
			handler: applicationWorker.scheduleAppointment
		},
		/**
		 * Re-Schedule appointment
		 */
		rescheduleAppointment: {
			handler: applicationWorker.rescheduleAppointment
		},
		/**
		 * confirm appointment
		 */
		confirmAppointment: {
			handler: applicationWorker.confirmAppointment
		},
		/**
		 * Get approved status
		 */
		getApprovedStatus: {
			handler: applicationWorker.getApprovedStatus
		},
		/**
		 * Get applicants list
		 */
		getApplicantsList: {
			handler: applicationWorker.getApplicantsList
		},
		/**
		 * delete Application
		 */
		deleteApplication: {
			handler: applicationWorker.deleteApplication
		},

		/**
		 * get Schema
		 */
		getSchema: {
			cache: {
				keys: ["getSchema", "#details.user.client", "destinationId", "residencyId"]
			},
			handler: applicationWorker.getSchema
		},
		/**
		 * get Track status
		 */
		preTrackStatus: {
			handler: applicationWorker.preTrackStatus
		},
		/**
		 * get Track status
		 */
		trackStatus: {
			handler: applicationWorker.trackStatus
		},
		/**
		 * get Track status EG
		 */
		trackStatusEG: {
			handler: applicationWorker.trackStatusEG
		},
		/**
		 * get review details
		 */
		saveDraft: {
			handler: applicationWorker.saveDraft
		},
		/**
		 * get visa expected date
		 */
		visaExpectedDate: {
			handler: applicationWorker.visaExpectedDate
		},
		/**
		 * get values required for validation
		 */
		getValidationValues: {
			handler: applicationWorker.getValidationValues
		},
		/**
		 * update the applicant details
		 */
		updateApplicantDetails: {
			handler: applicationWorker.updateApplicantDetails
		},
		/**
		 * get application features
		 */
		getFeatures: {
			cache: {
				keys: ["getFeatures", "keyName", "#details.user.client"]
			},
			handler: applicationWorker.getFeatures
		},
		/**
		 * save form
		 */
		saveForm: {
			handler: applicationWorker.saveFrom
		},
		/**
		 * update the applicant flow sequence module details
		 */
		updateApplicantFlowSequence: {
			handler: applicationWorker.updateApplicantFlowSequence
		},
		/**
		 * Get Visa Duration Years
		 */
		visaDuration: {
			cache: {
				keys: ["visaDuration","client"]
			},
			handler: applicationWorker.visaDuration
		},
		/* accomodation */
		/**
		 * submit Accommodation Information
		 */
		submitAccommodation: {
			handler: accommodationWorker.submitAccommodation
		},
		/**
		 * submit Accommodation Information as Draft
		 */
		submitAccommodationDraft: {
			handler: accommodationWorker.submitAccommodation
		},
		/**
		 * get Accommodation Information
		 */
		getAccommodation: {
			handler: accommodationWorker.getAccommodation
		},
		/*acoomodation*/
		/*applicantDetails */
		/**
				 * submit applicantDetails Information
				 */
		submitApplicantDetails: {
			handler: applicantDetailsWorker.submitApplicantDetails
		},
		/**
		 * submit draft of applicantDetails Information
		 */
		submitApplicantDetailsDraft: {
			handler: applicantDetailsWorker.submitApplicantDetails
		},
		/**
		 * get applicantDetails Information
		 */
		getApplicantDetails: {
			handler: applicantDetailsWorker.getApplicantDetails
		},
		/*applicantDetails */
		/*AdditionalDetails*/
		/**
		 * submit AdditionalDetails Information
		 */
		submitAdditionalDetails: {
			handler: additionalDetailsWorker.submitAdditionalDetails
		},
		/**
		 * submit AdditionalDetails Information as Draft
		 */
		submitAdditionalDetailsDraft: {
			handler: additionalDetailsWorker.submitAdditionalDetails
		},
		/**
		 * get AdditionalDetails Information
		 */
		getAdditionalDetails: {
			handler: additionalDetailsWorker.getAdditionalDetails
		},
		/*AdditionalDetails*/
		/*Dashboard*/
		/**
		 * get Application Information
		 */
		getApplications: {
			handler: dashboardWorker.getApplications,
		},
		/**
		 * get Application status
		 */
		getApplicationsStatus: {
			handler: dashboardWorker.getApplicationsStatus,
		},
		/**
		 * delete Application
		 */
		deleteApplicationGroup: {
			handler: dashboardWorker.deleteApplicationGroup,
		},
		/**
		 * Download all document
		 */
		downloadDocument: {
			handler: dashboardWorker.downloadDocument,
		},
		/*Dashboard*/
		/*EVOA*/
		/**
		 * Download EVOA
		 */
		getApplicationEvisa: {
			handler: evoaWorker.getApplicationEvisa
		},
		/**
         * get evisa details
         */
		downloadEvisa: {
			handler: evoaWorker.downloadEvisaDoc
		},
		/*EVOA*/
		/*Passport*/
		/**
         * upsert Passport Information
         */
		upsertPassport: {
			handler: passportWorker.upsertPassport
		},
		/**
         * submit Passport Information as Draft
         */
		upsertPassportDraft: {
			handler: passportWorker.upsertPassport
		},
		/**
         * Get Passport Information
         */
		getPassport: {
			handler: passportWorker.getPassport
		},
		/**
         * upsert family member Information
         */
		addFamilyMember: {
			handler: passportWorker.addFamilyMember
		},
		/**
         * get Family Member
         */
		getFamilyMember: {
			handler: passportWorker.getFamilyMember
		},
		/**
		 * update Family member details
		 *
		 * @returns {Object} family details object
		 */
		updateFamilyMember: {
			handler: passportWorker.updateFamilyMember
		},
		/*Passport*/
		/*Travel*/
		upsertTravel: {
			handler: travelWorker.upsertTravel
		},
		/**
		 * submit Travel Information as Draft
		 */
		upsertTravelDraft: {
			handler: travelWorker.upsertTravel
		},
		getTravel: {
			handler: travelWorker.getTravel
		},
		/*Travel*/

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
