/**
 * Created by tejas shinde on 08/22/2018.
 */
'use strict';
const dbQueries = require('./queries');
const appConfig = require('../config/appconfig.json');
const constantNames = require('./constantNames');
const encryption = require('../../../utility/encryption_manager');
const sendEmail = require('../visaForm/sendemail');
const { commonUtility } = require("../../../utility/common-utility_manager");
const utility = require('./mofautility');
const logger = require("../../../utility/logger_manager");
const response = {};

response.updatePostedApplication = (application, updateTrnVisa, status, comments, client) => {

  try {
    //first check for mfapplication exists if yes update else insert
    let updateObj = {};
    let whereObj = {};
    let insertObj = {};
    dbQueries.getStatusId(status, client).then(function(data) {
      console.log("=======>",application.statusId);
      console.log( data.recordset[0].Id);
      application.statusId = data && data.recordsets[0].length > 0 ? data.recordset[0].Id : '';
      if(application.statusId) {
        if(updateTrnVisa) {
          if(application.MFAReferenceNumber === application.visaJobStatus.ministryAcknowlodgmentNumber) {

            updateObj = {'MFAReferenceNumber' : application.visaJobStatus.ministryAcknowlodgmentNumber};
            whereObj = [{key : 'ApplicationId', value : application.ApplicationId}];
            dbQueries.updateTrnVisaStatus(updateObj, whereObj, client);
          } else {
            insertObj = {'ApplicationId' : application.ApplicationId, 'MFAReferenceNumber' : application.visaJobStatus.ministryAcknowlodgmentNumber,
              'createdBy' : 'System'};
            dbQueries.insertTrnVisaStatus(insertObj, client)
          }
        }


        //step 2 update transation track
        updateObj = {'StatusId' : application.statusId};
        whereObj = [{key : 'ApplicationId', value : application.ApplicationId}];
        dbQueries.updateTransactionTrack(updateObj, whereObj, client);

        //step 3 maintain application history
        insertObj = response.getHistoryObj(application.ApplicationId, application.statusId,
          constantNames.screenName.eVisaScheduler, comments);
        dbQueries.insertAssessmentHistory(insertObj);
      }
    });

  } catch (err) {
    logger.error('update posted application failed with error : ' + err);
    return false;
  }
}

response.insertClientIntegrationLog = (application,client) => {

  try {
    let insertObj = {"Message": application.Message,"RequestId":application.RequestId,"RequestPath" : application.RequestPath};
            dbQueries.insertClientIntegrationLog(insertObj,client)

  } catch (err) {
    logger.error('update posted application failed with error : ' + err);
    return false;
  }
}

response.getHistoryObj = function(appId, statusId, screen, comments) {
  return ({'ApplicationId' : appId, 'AppraiseeId': null,
    'AppraiserId' : null, 'ScreenName' : screen, 'StatusId' : statusId, 'createdBy' : 'System', 'Comments' : comments});
}

response.updateVisaStatus = (visaUpdate) => {
  //update visa tran status
  let whereObj = {};
  const visaDetails = utility.getVisaUpdateObj(visaUpdate);
  whereObj = [{key : 'MFAReferenceNumber', value : visaUpdate.protocolosci}];
  dbQueries.updateTrnVisaStatus(visaDetails, whereObj);
}

response.updateVisaApprovedDetails = async (visaUpdate) => {
  let objStatus = {};
  try {
    let updateObj = {};
    let whereObj = {};
    let insertObj = {};
    //get visa approved status
    const ministry_Visa_Approved_StatusId = await dbQueries.getStatusId(constantNames.offlineStatus.mofaVisaApproved);
    let objTrnVisaStatus = await dbQueries.getVisaStatusDetails(visaUpdate.protocolosci);
    if(objTrnVisaStatus) {

      //check for current status
      const currentStatusRes = await response.checkForCurrentStatus(objTrnVisaStatus.recordset[0].ApplicationId, ministry_Visa_Approved_StatusId.recordset[0].Id);

      if(!currentStatusRes) {
          //update transation track
          updateObj = {'StatusId' : ministry_Visa_Approved_StatusId.recordset[0].Id};
          whereObj = [{key : 'ApplicationId', value : objTrnVisaStatus.recordset[0].ApplicationId}];
          dbQueries.updateTransactionTrack(updateObj, whereObj);

          //update transaction visa status
          response.updateVisaStatus(visaUpdate);

          //insert maintain application history
          insertObj = response.getHistoryObj(objTrnVisaStatus.recordset[0].ApplicationId, ministry_Visa_Approved_StatusId.recordset[0].Id,
              constantNames.screenName.vfsInboundServiceAPI, 'eVisa Approved Successfully');
          dbQueries.insertAssessmentHistory(insertObj);

          objStatus.Status = constantNames.actionStatus.success;
          objStatus.Message = 'SUCCESS';
      } else {
          objStatus.Status = constantNames.actionStatus.success;
          objStatus.Message = 'SUCCESS';
      }
    } else {
        objStatus.Status = constantNames.actionStatus.noRecordsFound;
        objStatus.Message = 'No Records Found.';
    }
  } catch (error) {
    objStatus.Status = constantNames.actionStatus.exception;
    objStatus.Message = 'Error occured while updating';
    objStatus.exception = error;
  }
  return objStatus;
}

response.updateVisaCanceledDetails = async (visaUpdate) => {
  let objStatus = {};
  try {
    let updateObj = {};
    let whereObj = {};
    let insertObj = {};
    //get visa canceled status
    const ministry_Visa_Cancled_StatusId = await dbQueries.getStatusId(constantNames.offlineStatus.mofaVisaCanceled);
    let objTrnVisaStatus = await dbQueries.getVisaStatusDetails(visaUpdate.protocolosci);
    if(objTrnVisaStatus) {

        //update transation track
        updateObj = {'StatusId' : ministry_Visa_Cancled_StatusId.recordset[0].Id};
        whereObj = [{key : 'ApplicationId', value : objTrnVisaStatus.recordset[0].ApplicationId}];
        dbQueries.updateTransactionTrack(updateObj, whereObj);

        //update transaction visa status
        response.updateVisaStatus(visaUpdate);

        //insert maintain application history
        const comments = visaUpdate.reason ? visaUpdate.reason : '';
        insertObj = response.getHistoryObj(objTrnVisaStatus.recordset[0].ApplicationId, ministry_Visa_Cancled_StatusId.recordset[0].Id,
            constantNames.screenName.vfsInboundServiceAPI, comments);
        dbQueries.insertAssessmentHistory(insertObj);

        objStatus.Status = constantNames.actionStatus.success;
        objStatus.Message = 'SUCCESS';
    } else {
      objStatus.Status = constantNames.actionStatus.noRecordsFound;
      objStatus.Message = 'No Records Found.';
    }
  } catch (error) {
    objStatus.Status = constantNames.actionStatus.exception;
    objStatus.Message = 'Error occured while updating';
    objStatus.exception = error;
  }
  return objStatus;
}

response.updateVisaRejectedDetails = async (visaUpdate) => {
  let objStatus = {};
  try {
    let updateObj = {};
    let whereObj = {};
    let insertObj = {};
    //get visa rejected status
    const ministry_Visa_Rejected_StatusId = await dbQueries.getStatusId(constantNames.offlineStatus.mofaRejected);
    let objTrnVisaStatus = await dbQueries.getVisaStatusDetails(visaUpdate.protocolosci);
    if(objTrnVisaStatus) {

        //check for current status
        const currentStatusRes = await response.checkForCurrentStatus(objTrnVisaStatus.recordset[0].ApplicationId, ministry_Visa_Rejected_StatusId.recordset[0].Id);

        if(!currentStatusRes) {
            //update transation track
            updateObj = {'StatusId' : ministry_Visa_Rejected_StatusId.recordset[0].Id};
            whereObj = [{key : 'ApplicationId', value : objTrnVisaStatus.recordset[0].ApplicationId}];
            dbQueries.updateTransactionTrack(updateObj, whereObj);
            objStatus.applicantId = objTrnVisaStatus.recordset[0].ApplicationId;

            //update transaction visa status
            response.updateVisaStatus(visaUpdate);

            //insert maintain application history
            const comments = visaUpdate.reason ? visaUpdate.reason : '';
            insertObj = response.getHistoryObj(objTrnVisaStatus.recordset[0].ApplicationId, ministry_Visa_Rejected_StatusId.recordset[0].Id,
                constantNames.screenName.vfsInboundServiceAPI, comments);
            dbQueries.insertAssessmentHistory(insertObj);

            objStatus.Status = constantNames.actionStatus.success;
            objStatus.Message = 'SUCCESS';
        } else {
            objStatus.Status = constantNames.actionStatus.success;
            objStatus.Message = 'SUCCESS';
        }
    } else {
      objStatus.Status = constantNames.actionStatus.noRecordsFound;
      objStatus.Message = 'No Records Found.';
    }
  } catch (error) {
    objStatus.Status = constantNames.actionStatus.exception;
    objStatus.Message = 'Error occured while updating';
    objStatus.exception = error;
  }
  return objStatus;
}

response.updateVFSIncompleteDetails = async (visaUpdate) => {
  let objStatus = {};
  try {
    let updateObj = {};
    let whereObj = {};
    let insertObj = {};
    //get visa rejected status
    const VFS_Incomplte_StatusId = await dbQueries.getStatusId(constantNames.offlineStatus.vfsIncomplete);
    let objTrnVisaStatus = await dbQueries.getVisaStatusDetails(visaUpdate.protocolosci);
    if(objTrnVisaStatus) {

        //check for current status
        const currentStatusRes = await response.checkForCurrentStatus(objTrnVisaStatus.recordset[0].ApplicationId, VFS_Incomplte_StatusId.recordset[0].Id);

        if(!currentStatusRes) {
            //update transation track
            updateObj = {'StatusId' : VFS_Incomplte_StatusId.recordset[0].Id};
            whereObj = [{key : 'ApplicationId', value : objTrnVisaStatus.recordset[0].ApplicationId}];
            dbQueries.updateTransactionTrack(updateObj, whereObj);

            //update transaction visa status
            response.updateVisaStatus(visaUpdate);

            //insert maintain application history
            const comments = visaUpdate.reason ? visaUpdate.reason : '';
            insertObj = response.getHistoryObj(objTrnVisaStatus.recordset[0].ApplicationId, VFS_Incomplte_StatusId.recordset[0].Id,
                constantNames.screenName.vfsInboundServiceAPI, comments);
            dbQueries.insertAssessmentHistory(insertObj);

            objStatus.Status = constantNames.actionStatus.success;
            objStatus.Message = 'SUCCESS';
        } else {
            objStatus.Status = constantNames.actionStatus.success;
            objStatus.Message = 'SUCCESS';
        }
    } else {
      objStatus.Status = constantNames.actionStatus.noRecordsFound;
      objStatus.Message = 'No Records Found.';
    }
  } catch (error) {
    objStatus.Status = constantNames.actionStatus.exception;
    objStatus.Message = 'Error occured while updating';
    objStatus.exception = error;
  }
  return objStatus;
}

response.getRejectedApplicant = async (applicantId) => {
  let objRejectedApplicant = {};
  try {
    const ministry_Visa_Rejected_StatusId = await dbQueries.getStatusId(constantNames.offlineStatus.mofaRejected);
    const objRejected = await dbQueries.getRejectedApplicantDetails(ministry_Visa_Rejected_StatusId.recordset[0].Id, applicantId);
    if(objRejectedApplicant) {
      objRejectedApplicant.WebRefNo = objRejected.recordset[0].WebRefNo;
      objRejectedApplicant.GivenName = objRejected.recordset[0].GivenName ?  encryption.decrypt(objRejected.recordset[0].GivenName) : '';
      objRejectedApplicant.MiddleName = objRejected.recordset[0].MiddleName ? encryption.decrypt(objRejected.recordset[0].MiddleName) : '';
      objRejectedApplicant.SurName = objRejected.recordset[0].SurName ? encryption.decrypt(objRejected.recordset[0].SurName) : '';
      objRejectedApplicant.PrimaryEmailId = objRejected.recordset[0].PrimaryEmailId ? encryption.decrypt(objRejected.recordset[0].PrimaryEmailId) : '';
      objRejectedApplicant.fullName = objRejectedApplicant.GivenName + ' ' + objRejectedApplicant.MiddleName + ' ' + objRejectedApplicant.SurName;
    }
  } catch (error) {
    return '';
  }
  return objRejectedApplicant;
}

response.checkresponse = async (visaUpdate) => {
  let objStatus = null;
  try {
    if(commonUtility.strictCompare(constantNames.mofaResStatus.VisaGranted, visaUpdate.status)) {
      objStatus = await response.updateVisaApprovedDetails(visaUpdate);
      return objStatus;
    } else if(commonUtility.strictCompare(constantNames.mofaResStatus.VisaCanceled, visaUpdate.status)) {
      objStatus = await response.updateVisaCanceledDetails(visaUpdate);
      return objStatus;
    } else if(commonUtility.strictCompare(constantNames.mofaResStatus.visaNonGranted, visaUpdate.status)) {
      objStatus = await response.updateVisaRejectedDetails(visaUpdate);
      //get rejected applicant
      const objRejectedApplicant = await response.getRejectedApplicant(objStatus.applicantId);
      if(objRejectedApplicant) {
        //then send email
        sendEmail.sendRejectedApplicant(objRejectedApplicant);
      }
      return objStatus
    } else if(commonUtility.strictCompare(constantNames.mofaResStatus.VFSIncomplete, visaUpdate.status)) {
      objStatus = await response.updateVFSIncompleteDetails(visaUpdate);
      return objStatus;
    }
  } catch (error) {
    return objStatus = null;
  }
}

response.currentStatus = async (applicationId) => {
    const currentStatus = await dbQueries.getCurrentStatus(applicationId);
    return currentStatus.recordset[0].StatusId;
}

response.checkForCurrentStatus = async (applicationId, passedStatus) => {
    const currentStatus = await response.currentStatus(applicationId);
    const eVisa_sent_status = await dbQueries.getStatusId(constantNames.offlineStatus.eVisaSent);
    if(commonUtility.strictCompare(currentStatus, passedStatus) || commonUtility.strictCompare(currentStatus, eVisa_sent_status.recordset[0].Id)) {
        return true;
    } else {
            return false;
    }
}

module.exports = response;
