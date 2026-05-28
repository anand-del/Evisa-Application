/**
 * Created by tejas shinde on 09/01/2018.
 */
'use strict';
const emailService = require("../../../commonModels/emailService");
const encryptionService = require('../../../utility/encryption_manager');
const appConfig = require('../config/appconfig.json');
const constantNames = require('./constantNames');
const utils = require('../../../utility/common-utility_manager');
const dbQueries = require('./queries');

const sendEmail = {}

sendEmail.jobProcessingDetails = async (generatedHTML) => {
  const data = await dbQueries.getToMailId(appConfig.Offline_eVisaScheduler_JobStatus);
  const toMail = data.recordsets[0][0].ToMail;
  const addOns = {'email' : toMail, 'userId' : constantNames.screenName.eVisaScheduler};
  const addOnsTemplateBindingData = {'table' : generatedHTML};
  const emailResult = await emailService.sendEmail(appConfig.Offline_eVisaScheduler_JobStatus,
    addOns,addOnsTemplateBindingData);
  return emailResult;
}

sendEmail.sendRejectedApplicant = async (objRejectedApplicant) => {
  const addOns = {'email' : objRejectedApplicant.PrimaryEmailId, 'userId' : constantNames.screenName.vfsInboundServiceAPI};
  const addOnsTemplateBindingData = {'WebRefNo' : objRejectedApplicant.WebRefNo, 'Name' : objRejectedApplicant.fullName,
                    'CopyRightDate' : utils.getCurrentDate(utils.DATE_FORMAT_1)};
  const emailResult = await emailService.sendEmail(appConfig.MFA_VisaRejected,
    addOns,addOnsTemplateBindingData);
  return emailResult;
}

sendEmail.sendEvisaMail = async (applicantData, attachedFilePath) => {
  const addOns = {'email' : encryptionService.decrypt(applicantData.PrimaryEmailId), 'userId' : constantNames.screenName.eVisaPDFScheduler,
    'AttachmentPath' : attachedFilePath, 'fileName' : encryptionService.decrypt(applicantData.PassportNo) + '.pdf'};
  const addOnsTemplateBindingData = {'WebRefNumber' : applicantData.WebRefNo,
    'ApplicantName' : encryptionService.decrypt(applicantData.GivenName) + ' ' + encryptionService.decrypt(applicantData.SurName)};
  const emailResult = await emailService.sendEmailAttachment(appConfig.Online_EVisa_Email,
    addOns,addOnsTemplateBindingData);
  return emailResult;
}

module.exports = sendEmail;
