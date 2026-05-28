/**
 * Created by tejas shinde on 08/22/2018.
 */
"use strict";
const dbQueries = require("./queries");
const sqlProcess = require("../../database_adapters/mssql/index");
const constantNames = require("./constantNames");
const { encryption,commonUtility,notification } = require("./../../utility");
const utility = require("../visaForm/mofautility");
const response = {};

response.updatePostedApplication = (application, updateTrnVisa, status, comments) => {

	try {
		//first check for mfapplication exists if yes update else insert
		let updateObj = {};
		let whereObj = {};
		let insertObj = {};
		dbQueries.getStatusId(status).then(function(data) {
			application.statusId = data && data.recordsets[0].length > 0 ? data.recordset[0].Id : "";
			if(application.statusId) {
				if(updateTrnVisa) {
					if(application.MFAReferenceNumber === application.visaJobStatus.ministryAcknowlodgmentNumber) {

						updateObj = { "MFAReferenceNumber": application.visaJobStatus.ministryAcknowlodgmentNumber };
						whereObj = [{ key: "ApplicationId", value: application.ApplicationId }];
						dbQueries.updateTrnVisaStatus(updateObj, whereObj);
					} else {
						insertObj = { "ApplicationId": application.ApplicationId, "MFAReferenceNumber": application.visaJobStatus.ministryAcknowlodgmentNumber,
							"createdBy": "System" };
						dbQueries.insertTrnVisaStatus(insertObj);
					}
				}


				//step 2 update transation track
				updateObj = { "StatusId": application.statusId };
				whereObj = [{ key: "ApplicationId", value: application.ApplicationId }];
				dbQueries.updateTransactionTrack(updateObj, whereObj);

				//step 3 maintain application history
				insertObj = response.getHistoryObj(application.ApplicationId, application.statusId,
					constantNames.screenName.eVisaScheduler, comments);
				dbQueries.insertAssessmentHistory(insertObj);
			}
		});
	} catch (err) {
		response.error.APIError("update posted application failed with error : " + err);
		return false;
	}
};

response.getHistoryObj = function(appId, statusId, screen, comments) {
	return ({ "applicationNumId": appId, "AppraiseeId": null,
		"AppraiserId": null, "ScreenName": screen, "StatusId": statusId, "createdBy": "System", "Comments": comments });
};

response.updateVisaStatus = (visaUpdate, client) => {
	//update visa tran status
	let whereObj = {};
	const visaDetails = utility.getVisaUpdateObj(visaUpdate);
	whereObj = [{ key: "MFAReferenceNumber", value: visaUpdate.protocoloSCI[0] }];
	dbQueries.updateTrnVisaStatus(visaDetails, whereObj, client);
};

response.updateVisaApprovedDetails = async (visaUpdate, client) => {
	let objStatus = {};
	try {
		let updateObj = {};
		let whereObj = {};
		let insertObj = {};
		//get visa approved status
		const ministry_Visa_Approved_StatusId = await dbQueries.getStatusId(constantNames.offlineStatus.mofaVisaApproved, client);
		let objTrnVisaStatus = await dbQueries.getVisaStatusDetails(visaUpdate.protocoloSCI[0], client);
		if(objTrnVisaStatus) {
			//check for current status
			const currentStatusRes = await response.checkForCurrentStatus(objTrnVisaStatus.recordset[0].ApplicationId, ministry_Visa_Approved_StatusId.recordset[0].Id, client);
			if(!currentStatusRes) {
				//update transation track
				updateObj = { "StatusId": ministry_Visa_Approved_StatusId.recordset[0].Id };
				whereObj = [{ key: "applicationNumId", value: objTrnVisaStatus.recordset[0].ApplicationId }];
				dbQueries.updateTransactionTrack(updateObj, whereObj, client);

				//update transaction visa status
				response.updateVisaStatus(visaUpdate, client);

				//insert maintain application history
				insertObj = response.getHistoryObj(objTrnVisaStatus.recordset[0].ApplicationId, ministry_Visa_Approved_StatusId.recordset[0].Id,
					constantNames.screenName.vfsInboundServiceAPI, "eVisa Approved Successfully");
				dbQueries.insertAssessmentHistory(insertObj, client);

				objStatus.Status = constantNames.actionStatus.success;
				objStatus.Message = "SUCCESS";
			} else {
				objStatus.Status = constantNames.actionStatus.success;
				objStatus.Message = "SUCCESS";
			}
		} else {
			objStatus.Status = constantNames.actionStatus.noRecordsFound;
			objStatus.Message = "No Records Found.";
		}
	} catch (error) {
		objStatus.Status = constantNames.actionStatus.exception;
		objStatus.Message = "Error occured while updating";
		objStatus.exception = error;
	}
	return objStatus;
};

response.updateVisaCanceledDetails = async (visaUpdate, client) => {
	let objStatus = {};
	try {
		let updateObj = {};
		let whereObj = {};
		let insertObj = {};
		//get visa canceled status
		const ministry_Visa_Cancled_StatusId = await dbQueries.getStatusId(constantNames.offlineStatus.mofaVisaCanceled, client);
		let objTrnVisaStatus = await dbQueries.getVisaStatusDetails(visaUpdate.protocoloSCI[0], client);
		if(objTrnVisaStatus) {

			//update transation track
			updateObj = { "StatusId": ministry_Visa_Cancled_StatusId.recordset[0].Id };
			whereObj = [{ key: "applicationNumId", value: objTrnVisaStatus.recordset[0].ApplicationId }];
			dbQueries.updateTransactionTrack(updateObj, whereObj, client);

			//update transaction visa status
			response.updateVisaStatus(visaUpdate, client);

			//insert maintain application history
			const comments = visaUpdate.reason ? visaUpdate.reason : "";
			insertObj = response.getHistoryObj(objTrnVisaStatus.recordset[0].ApplicationId, ministry_Visa_Cancled_StatusId.recordset[0].Id,
				constantNames.screenName.vfsInboundServiceAPI, comments);
			dbQueries.insertAssessmentHistory(insertObj, client);

			objStatus.Status = constantNames.actionStatus.success;
			objStatus.Message = "SUCCESS";
		} else {
			objStatus.Status = constantNames.actionStatus.noRecordsFound;
			objStatus.Message = "No Records Found.";
		}
	} catch (error) {
		objStatus.Status = constantNames.actionStatus.exception;
		objStatus.Message = "Error occured while updating";
		objStatus.exception = error;
	}
	return objStatus;
};

response.updateVisaRejectedDetails = async (visaUpdate, client) => {
	let objStatus = {};
	try {
		let updateObj = {};
		let whereObj = {};
		let insertObj = {};

		//get visa rejected status
		const ministry_Visa_Rejected_StatusId = await dbQueries.getStatusId(constantNames.offlineStatus.mofaRejected, client);
		let objTrnVisaStatus = await dbQueries.getVisaStatusDetails(visaUpdate.protocoloSCI[0], client);
		if(objTrnVisaStatus) {

			//check for current status
			const currentStatusRes = await response.checkForCurrentStatus(objTrnVisaStatus.recordset[0].ApplicationId, ministry_Visa_Rejected_StatusId.recordset[0].Id, client);

			if(!currentStatusRes) {
				//update transation track
				updateObj = { "StatusId": ministry_Visa_Rejected_StatusId.recordset[0].Id };
				whereObj = [{ key: "applicationNumId", value: objTrnVisaStatus.recordset[0].ApplicationId }];
				dbQueries.updateTransactionTrack(updateObj, whereObj, client);
				objStatus.applicantId = objTrnVisaStatus.recordset[0].ApplicationId;

				//update transaction visa status
				response.updateVisaStatus(visaUpdate, client);

				//insert maintain application history
				const comments = visaUpdate.reason ? visaUpdate.reason : "";
				insertObj = response.getHistoryObj(objTrnVisaStatus.recordset[0].ApplicationId, ministry_Visa_Rejected_StatusId.recordset[0].Id,
					constantNames.screenName.vfsInboundServiceAPI, comments);
				dbQueries.insertAssessmentHistory(insertObj, client);

				objStatus.Status = constantNames.actionStatus.success;
				objStatus.Message = "SUCCESS";
			} else {
				objStatus.Status = constantNames.actionStatus.success;
				objStatus.Message = "SUCCESS";
			}
		} else {
			objStatus.Status = constantNames.actionStatus.noRecordsFound;
			objStatus.Message = "No Records Found.";
		}
	} catch (error) {
		objStatus.Status = constantNames.actionStatus.exception;
		objStatus.Message = "Error occured while updating";
		objStatus.exception = error;
	}
	return objStatus;
};

response.updateVFSIncompleteDetails = async (visaUpdate, client) => {
	let objStatus = {};
	try {
		let updateObj = {};
		let whereObj = {};
		let insertObj = {};
		//get visa rejected status
		const VFS_Incomplte_StatusId = await dbQueries.getStatusId(constantNames.offlineStatus.vfsIncomplete, client);
		let objTrnVisaStatus = await dbQueries.getVisaStatusDetails(visaUpdate.protocoloSCI[0], client);
		if(objTrnVisaStatus) {

			//check for current status
			const currentStatusRes = await response.checkForCurrentStatus(objTrnVisaStatus.recordset[0].ApplicationId, VFS_Incomplte_StatusId.recordset[0].Id, client);

			if(!currentStatusRes) {
				//update transation track
				updateObj = { "StatusId": VFS_Incomplte_StatusId.recordset[0].Id };
				whereObj = [{ key: "applicationNumId", value: objTrnVisaStatus.recordset[0].ApplicationId }];
				dbQueries.updateTransactionTrack(updateObj, whereObj, client);

				//update transaction visa status
				response.updateVisaStatus(visaUpdate, client);

				//insert maintain application history
				const comments = visaUpdate.reason ? visaUpdate.reason : "";
				insertObj = response.getHistoryObj(objTrnVisaStatus.recordset[0].ApplicationId, VFS_Incomplte_StatusId.recordset[0].Id,
					constantNames.screenName.vfsInboundServiceAPI, comments);
				dbQueries.insertAssessmentHistory(insertObj, client);

				objStatus.Status = constantNames.actionStatus.success;
				objStatus.Message = "SUCCESS";
			} else {
				objStatus.Status = constantNames.actionStatus.success;
				objStatus.Message = "SUCCESS";
			}
		} else {
			objStatus.Status = constantNames.actionStatus.noRecordsFound;
			objStatus.Message = "No Records Found.";
		}
	} catch (error) {
		objStatus.Status = constantNames.actionStatus.exception;
		objStatus.Message = "Error occured while updating";
		objStatus.exception = error;
	}
	return objStatus;
};

response.getRejectedApplicant = async (applicantId, client) => {
	let objRejectedApplicant = {};
	try {
		const ministry_Visa_Rejected_StatusId = await dbQueries.getStatusId(constantNames.offlineStatus.mofaRejected, client);
		const objRejected = await dbQueries.getRejectedApplicantDetails(ministry_Visa_Rejected_StatusId.recordset[0].Id, applicantId, client);
		if(objRejectedApplicant) {
			objRejectedApplicant.WebRefNo = objRejected.recordset[0].WebRefNo;
			objRejectedApplicant.GivenName = objRejected.recordset[0].GivenName ?  encryption.decrypt(objRejected.recordset[0].GivenName) : "";
			objRejectedApplicant.MiddleName = objRejected.recordset[0].MiddleName ? encryption.decrypt(objRejected.recordset[0].MiddleName) : "";
			objRejectedApplicant.SurName = objRejected.recordset[0].SurName ? encryption.decrypt(objRejected.recordset[0].SurName) : "";
			objRejectedApplicant.PrimaryEmailId = objRejected.recordset[0].PrimaryEmailId ? encryption.decrypt(objRejected.recordset[0].PrimaryEmailId) : "";
			objRejectedApplicant.fullName = objRejectedApplicant.GivenName + " " + objRejectedApplicant.MiddleName + " " + objRejectedApplicant.SurName;
		}
	} catch (error) {
		return "";
	}
	return objRejectedApplicant;
};

response.checkresponse = async (visaUpdate, client) => {
	let objStatus = null;
	try {
		if(commonUtility.strictCompare(constantNames.mofaResStatus.VisaGranted, visaUpdate.status[0])) {
			objStatus = await response.updateVisaApprovedDetails(visaUpdate, client);
			return objStatus;
		} else if(commonUtility.strictCompare(constantNames.mofaResStatus.VisaCanceled, visaUpdate.status[0])) {
			objStatus = await response.updateVisaCanceledDetails(visaUpdate, client);
			return objStatus;
		} else if(commonUtility.strictCompare(constantNames.mofaResStatus.visaNonGranted, visaUpdate.status[0])) {
			objStatus = await response.updateVisaRejectedDetails(visaUpdate, client);
			//get rejected applicant
			const objRejectedApplicant = await response.getRejectedApplicant(objStatus.applicantId, client);
			// if(objRejectedApplicant) {
			// 	//then send email

			// 	sendEmail.sendRejectedApplicant(objRejectedApplicant);
			// }
			return objStatus;
		} else if(commonUtility.strictCompare(constantNames.mofaResStatus.VFSIncomplete, visaUpdate.status[0])) {
			objStatus = await response.updateVFSIncompleteDetails(visaUpdate, client);
			return objStatus;
		}
	} catch (error) {
		return objStatus = null;
	}
};

response.currentStatus = async (applicationId, client) => {
	const currentStatus = await dbQueries.getCurrentStatus(applicationId, client);
	return currentStatus.recordset[0].StatusId;
};

response.checkForCurrentStatus = async (applicationId, passedStatus, client) => {
	const currentStatus = await response.currentStatus(applicationId, client);
	const eVisa_sent_status = await dbQueries.getStatusId(constantNames.offlineStatus.eVisaSent, client);
	if(commonUtility.strictCompare(currentStatus, passedStatus) || commonUtility.strictCompare(currentStatus, eVisa_sent_status.recordset[0].Id)) {
		return true;
	} else {
		return false;
	}
};

module.exports = response;
