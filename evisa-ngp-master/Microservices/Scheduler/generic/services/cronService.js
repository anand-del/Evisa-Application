const _ = require("lodash");
const handlebar = require("handlebars");
const converter = require("number-to-words");
const THBText = require('thai-baht-text');
const pdf = require("html-pdf");
const xlsx = require('xlsx');
const fs = require("fs");
const axios = require('axios');
const bwipjs = require('bwip-js');
const AWS = require("aws-sdk");

const schedularModels = require("../models");
const { commonUtility, encryption, logger } = require("../../utility")
const config = require("../../configuration/configuration")();
const emailService = require("../../commonModels/emailService");
const commonModels = require("../../commonModels");
const decryptColumnArr = ["GivenName", "SurName", "MiddleName", "PassportNumber"];
const dateColumnArr = ["ExpiryDate", "DateOfBirth", "IssueDate", "TransactionDate", "visaIssueDate", "visaValidFrom", "visaExpiryDate", "ArrivalDate", "DepartureDate"];
const moment = require("moment");
const path = require('path');
const utility = require("../mofa/visaForm/mofautility");
const convert2xml = require('../mofa/visaForm/convertjson2xml');
const post2url = require('../mofa/visaForm/postdata2url');
const mofares = require('../mofa/visaForm/persistresponse');
const appConfig = require('../mofa/config/appconfig.json');
const rootPath = path.resolve();
const base64StaticStr = "data:image/jpeg;base64,";
// Decrypt - AWS SES ACCESS_KEY and SECRET_KEY
config.AWS_FILESTORAGE.accessKey = encryption.decrypt(config.AWS_FILESTORAGE.accessKey);
config.AWS_FILESTORAGE.secretKey = encryption.decrypt(config.AWS_FILESTORAGE.secretKey);

async function sendNonApprovedEmails(applicationArray, multitenancyId, client) {
    try {
        const auditEmails = [];
        const ApplicationIdArray = [];
        const getStatus = await commonModels.getStatusDetails([config.schedulars.status.NON_APPROVED_EMAIL_SENT], multitenancyId, client);

        for (let i = 0; i < applicationArray.length; i++) {
            let nonApprovedApplications = await schedularModels.getApprovedNonApprovedApplications(null, applicationArray[i].applicationAlphId, applicationArray[i].masterCode, multitenancyId, client);
            nonApprovedApplications = nonApprovedApplications[0];
            const addOns = {
                to: nonApprovedApplications.email,
                attachment: {
                    "filename": 'header-logo.png',
                    "path": 'assets/bra/images/header-logo.png',
                    "cid": 'vfsImg'
                }
            };
            const addOnsTemplateBindingData = {
                ...nonApprovedApplications,
                "WebRefNo": nonApprovedApplications.WebRefNo,
                "Name": nonApprovedApplications.FullName ? encryption.decrypt(nonApprovedApplications.FullName, config.PI_SALT) : null,
                "CopyRightDate": commonUtility.getCurrentDate(null),
                "cc": nonApprovedApplications.primaryEmail,
                "PostalAddress": nonApprovedApplications.PostalAddress
            };

            // Send Email
            await emailService.sendEmail(config.email.emailTemplates.MOFA_REJECTED_EMAIL, addOns, addOnsTemplateBindingData, multitenancyId, client, applicationArray[i].masterCode);
            auditEmails.push({
                "applicationAlphId": nonApprovedApplications.applicationAlphId
            });
            ApplicationIdArray.push(nonApprovedApplications.applicationAlphId);
            applicationArray[i].screenName = "NonApprovedMailSent";
            applicationArray[i].statusId = getStatus[0].statusId
        }

        // Bulk Update Status
        schedularModels.updateStatus(getStatus[0].statusId, ApplicationIdArray, multitenancyId, client);
        // Update Email Audit
        schedularModels.bulkInsertAuditEmail(auditEmails, multitenancyId, client);
        // Update Application History
        schedularModels.bulkInsertApplicationHistory(applicationArray, multitenancyId, client);
    } catch (err) {
        logger.error("Sending non approved email :- " + err);
    }
}

async function sendApprovedEmails(applicationArray, data, multitenancyId, client) {
    try {
        const auditEmails = [];
        const ApplicationIdArray = [];
        let attachments;
	let applicationTrackstatusId;
        const getStatus = await commonModels.getStatusDetails([config.schedulars.status.EVOA_APPROVED], multitenancyId, client);

        for (let i = 0; i < applicationArray.length; i++) {
            let approvedApplications = await schedularModels.getApprovedNonApprovedApplications(data, applicationArray[i].applicationAlphId, applicationArray[i].masterCode, multitenancyId, client);
            let imagePath = 'file:///' + path.join(__dirname, "../..", "assets", client, 'images', 'header-logo' + ".png");
            
            if (approvedApplications.length > 0 && approvedApplications != undefined) {
                approvedApplications = approvedApplications[0];
                approvedApplications.CustomerLogo = imagePath;    
                const customerFilesList = getRFiles(path.join(__dirname, "../..", "assets", client));
                customerFilesList.forEach((x) => {
                    const pathObj = path.parse(x);
                    if (pathObj && pathObj.name) approvedApplications[pathObj.name] = 'file:///' + x;
                });
                approvedApplications.currentDate = moment(new Date()).format("DD MMM YYYY");
                approvedApplications.Words = (approvedApplications.Amount) ? converter.toWords(approvedApplications.Amount) : '';

                for (let id = 0; id < decryptColumnArr.length; id++) {
                    let key = decryptColumnArr[id];
                    approvedApplications[key] = approvedApplications[key] ? encryption.decrypt(approvedApplications[key], config.PI_SALT) : null;
                }

                for (let cd = 0; cd < dateColumnArr.length; cd++) {
                    let key = dateColumnArr[cd];
                    let keyDate = approvedApplications[key];
                    if (client =='bra' && key=='DateOfBirth') {
                        approvedApplications[key] = approvedApplications[key];
                    } else {                
                        approvedApplications[key] = approvedApplications[key] ? moment((keyDate.getMonth() + 1) + "." + keyDate.getDate() + "." + keyDate.getFullYear()).format("DD MMM YYYY") : null;
                    }
                }

                let receiptPDF = null;
                let evoaPDF = approvedApplications.fileContent;

                if (!approvedApplications.fileContent && client !=='bra') {
                    //generate evoa
                    const template = await commonModels.getTemplate("Online_PDF_EVOATemplate_Regular", multitenancyId, client, applicationArray[i].masterCode);
                    if (template) {
                        const hTemplate = handlebar.compile(template.body[0]);
                        const result = hTemplate(approvedApplications);
                        evoaPDF = await generatePDF(result);
                        const applicationAlphId = approvedApplications.applicationAlphId;
                        const fileContent = evoaPDF,
                            filename = applicationAlphId + "_evoa.pdf",
                            mimetype = "application/pdf",
                            extension = ".pdf";
                        approvedApplications.extension = extension;
                        schedularModels.uploadEVOA({
                            applicationAlphId,
                            multitenancyId,
                            fileContent,
                            filename,
                            mimetype,
                            extension,
                            client
                        });
                    }
                }
                if (data.immReceipt) {
                    const immReceiptData = await commonModels.getSchedularConfiguration("IMMReceiptTemplate", multitenancyId, client);
                    const immReceiptTemplate = handlebar.compile(immReceiptData.keyValue);
                    const immReceiptResult = immReceiptTemplate(approvedApplications);
                    receiptPDF = await generatePDF(immReceiptResult);
                }

                if (client !== 'mt' && client !== 'ner' && client !=='bra') {
                    attachments = [{
                        "filename": (approvedApplications.PassportNumber) ? `${approvedApplications.PassportNumber} ${approvedApplications.extension}` : approvedApplications.applicationAlphId + "_evoa" + approvedApplications.extension,
                        "content": evoaPDF
                    }];
                }

                if (client =='bra') {
                    const template = await commonModels.getTemplate("Online_PDF_EVOATemplate_Regular", multitenancyId, client, applicationArray[i].masterCode);
                    if (template) {
                        const hTemplate = handlebar.compile(template.body[0]);
                        approvedApplications.visaSticker = base64StaticStr.concat(approvedApplications.visaSticker);
                        let encFullName = approvedApplications.FullName;
                        approvedApplications.FullName = approvedApplications.FullName ? encryption.decrypt(approvedApplications.FullName, config.PI_SALT) : null;
                        const result = hTemplate(approvedApplications);
                        evoaPDF = await generateCustPDF(result);
                        const applicationAlphId = approvedApplications.applicationAlphId;
                        const fileContent = evoaPDF,
                            filename = applicationAlphId + "_evoa.pdf",
                            mimetype = "application/pdf",
                            extension = ".pdf";
                        approvedApplications.extension = extension;
                        approvedApplications.FullName = encFullName;
                        schedularModels.uploadEVOA({
                            applicationAlphId,
                            multitenancyId,
                            fileContent,
                            filename,
                            mimetype,
                            extension,
                            client
                        });
                    }
                    
                    attachments = [{
                        "filename": (approvedApplications.PassportNumber) ? `${approvedApplications.PassportNumber} ${approvedApplications.extension}` : approvedApplications.applicationAlphId + "_evoa" + approvedApplications.extension,
                        "content": evoaPDF
                    }];
                }
                
                (data.immReceipt) ? attachments.push({
                    "filename": "receipt.pdf",
                    "content": receiptPDF
                }) : '';
                if (!approvedApplications.VisaNumber || approvedApplications.VisaNumber == undefined) {
                    approvedApplications.primaryEmail = ['VijeshD@vfsglobal.com', 'GauriP@vfsglobal.com'];
                    approvedApplications.email = 'DXC_VFS_EVISASUPPORT@dxc.com';
                    logger.error("VisaNumber null for=> " + approvedApplications.applicantGroupAlphId);
                }
                const addOns = {
                    "to": approvedApplications.email,
                    "attachment": attachments
                };
                const addOnsTemplateBindingData = {
                    'WebRefNumber': approvedApplications.WebRefNo,
                    'ApplicantName': approvedApplications.FullName ? encryption.decrypt(approvedApplications.FullName, config.PI_SALT) : null,
                    'TM6NO': approvedApplications.VisaNumber,
                    "cc": approvedApplications.primaryEmail,
                    "PostalAddress": approvedApplications.PostalAddress,
                    "VfsLogo": approvedApplications.CustomerLogo,
                    "VisaNumber": approvedApplications.VisaNumber,
                    "PostalAddress": approvedApplications.PostalAddress
                };

                await emailService.sendEmail(config.email.emailTemplates.ONLINE_EVISA_EMAIL, addOns, addOnsTemplateBindingData, multitenancyId, client, applicationArray[i].masterCode);
                auditEmails.push({
                    "applicationAlphId": approvedApplications.applicationAlphId
                });
                ApplicationIdArray.push(approvedApplications.applicationAlphId);
                applicationArray[i].screenName = "EVOAMailSent";
                if (client == 'bra') {
                    //status send email to customer
                    applicationTrackstatusId = applicationArray[i].statusId = 17;
                } else {
                    applicationTrackstatusId = applicationArray[i].statusId = getStatus[0].statusId;
                }

            }
        }
        // Bulk Update Status
        schedularModels.updateStatus(applicationTrackstatusId, ApplicationIdArray, multitenancyId, client);
        // Update Email Audit
        schedularModels.bulkInsertAuditEmail(auditEmails, multitenancyId, client);
        // Update Application History
        schedularModels.bulkInsertApplicationHistory(applicationArray, multitenancyId, client);
    } catch (err) {
        logger.error("Sending approved email error : - " + client + err);
    }
}

async function sendApprovedNonApprovedEmailsForThaiExt(masterCode, data, multitenancyId, client) {
    try {
        const auditEmails = [];
        const ApplicationIdArray = [];
        const getStatus = await commonModels.getStatusDetails([config.schedulars.status.EVOA_SENT, config.schedulars.status.EXT_REVIEWED_SENT, config.schedulars.status.NON_APPROVED_EMAIL_SENT], multitenancyId, client);
        let approvedApplicationList = await schedularModels.getApprovedThaiExtApplications(masterCode, client);
        if (approvedApplicationList.length > 0) {
            let imagePath = 'file:///' + path.join(__dirname, "../..", "assets/images", client, 'header-logo' + ".png");
            console.log("imagePath", imagePath);
            for (let i = 0; i < approvedApplicationList.length; i++) {
                approvedApplications = approvedApplicationList[i];
                let imagePath = 'file:///' + path.join(__dirname, "../..", "assets/images", client, 'header-logo' + ".png");
                approvedApplications.CustomerLogo = 'file:///' + path.join(__dirname, "../..", "assets/images", client, 'header-logo' + ".png");
                const customerFilesList = getRFiles(path.join(__dirname, "../..", "assets", client));
                customerFilesList.forEach((x) => {
                    const pathObj = path.parse(x);
                    if (pathObj && pathObj.name) approvedApplications[pathObj.name] = 'file:///' + x;
                });
                approvedApplications.currentDate = moment(new Date()).format("DD MMM YYYY");
                approvedApplications.Words = (approvedApplications.Amount) ? converter.toWords(approvedApplications.Amount) : '';
                approvedApplications.QRCode = config.BASE64_STATIC_STR.concat(await generateBarcode(encryption.decrypt(approvedApplications['PassportNumber'], config.PI_SALT)));

                for (let id = 0; id < decryptColumnArr.length; id++) {
                    let key = decryptColumnArr[id];
                    approvedApplications[key] = approvedApplications[key] ? encryption.decrypt(approvedApplications[key], config.PI_SALT) : null;
                }

                for (let cd = 0; cd < dateColumnArr.length; cd++) {
                    let key = dateColumnArr[cd];
                    let keyDate = approvedApplications[key];
                    approvedApplications[key] = approvedApplications[key] ? moment((keyDate.getMonth() + 1) + "." + keyDate.getDate() + "." + keyDate.getFullYear()).format("DD MMM YYYY") : null;
                }

                let receiptPDF = null;
                let evoaPDF = approvedApplications.fileContent;
                if (!approvedApplications.fileContent) {
                    //generate evoa
                    const template = await commonModels.getTemplate("TM7_Form", multitenancyId, client, masterCode);
                    let image = approvedApplicationList[0].Photograph
                    const passportPhoto = image.toString('base64')
                    approvedApplications.passportPhoto = passportPhoto
                    if (template) {
                        const hTemplate = handlebar.compile(template.body[0]);
                        const result = hTemplate(approvedApplications);
                        evoaPDF = await generatePDF(result);
                        const applicationAlphId = approvedApplications.applicationAlphId;
                        const fileContent = evoaPDF,
                            filename = "TM7Form.pdf",
                            mimetype = "application/pdf",
                            extension = ".pdf";
                        approvedApplications.extension = extension;
                        schedularModels.uploadEVOA({
                            applicationAlphId,
                            multitenancyId,
                            fileContent,
                            filename,
                            mimetype,
                            extension,
                            client
                        });
                    }
                }
                if (data.immReceipt) {
                    const immReceiptData = await commonModels.getSchedularConfiguration("IMMReceiptTemplate", multitenancyId, client);
                    const immReceiptTemplate = handlebar.compile(immReceiptData.keyValue);
                    const immReceiptResult = immReceiptTemplate(approvedApplications);
                    receiptPDF = await generatePDF(immReceiptResult);
                    await s3Upload(approvedApplications.webRefNo, receiptPDF, client);
                }

                // Attach appointment letter
                const appLetterTemplate = await commonModels.getTemplate("Appointment_Letter", multitenancyId, client, masterCode);
                if (appLetterTemplate) {
                    const hTemplate = handlebar.compile(appLetterTemplate.body[0]);
                    const result = hTemplate(approvedApplications);
                    appLetterPDF = await generatePDF(result);
                }

                // Attach TM2 Form
                const tm2Form = await commonModels.getTemplate("TM2_Form", multitenancyId, client, masterCode);
                if (tm2Form) {
                    const hTemplate = handlebar.compile(tm2Form.body[0]);
                    const result = hTemplate(approvedApplications);
                    tm2PDF = await generatePDF(result);
                }

                // Acknowledgement Form
                const acknowledgementLetter = await commonModels.getTemplate("Acknowledgement_Form", multitenancyId, client, masterCode);
                if (acknowledgementLetter) {
                    const hTemplate = handlebar.compile(acknowledgementLetter.body[0]);
                    const result = hTemplate(approvedApplications);
                    acknowledgementPDF = await generatePDF(result);
                }

                const tm2Template = await commonModels.getTemplate("TM2_Form", multitenancyId, client, masterCode);
                if (tm2Template) {
                    const hTemplate = handlebar.compile(tm2Template.body[0]);
                    const result = hTemplate(approvedApplications);
                    tm2PDF = await generatePDF(result);
                }

                const ackTemplate = await commonModels.getTemplate("Acknowledgement_Form", multitenancyId, client, masterCode);
                if (ackTemplate) {
                    const hTemplate = handlebar.compile(ackTemplate.body[0]);
                    const result = hTemplate(approvedApplications);
                    ackPDF = await generatePDF(result);
                }

                let attachments = [{
                    "filename": "TM7Form.pdf",
                    "content": evoaPDF
                }];
                (data.immReceipt) ? attachments.push({
                    "filename": "receipt.pdf",
                    "content": receiptPDF
                }) : '';

                attachments.push({
                    "filename": "appointmentLetter.pdf",
                    "content": appLetterPDF
                });

                attachments.push({
                    "filename": "STM_2_FORM.pdf",
                    "content": tm2PDF
                });

                attachments.push({
                    "filename": "Acknowledegment.pdf",
                    "content": ackPDF
                });

                const addOns = {
                    "to": approvedApplications.email,
                    "attachment": attachments
                };
                const addOnsTemplateBindingData = {
                    'WebRefNumber': approvedApplications.webRefNo,
                    'ApplicantName': approvedApplications.GivenName + ' ' + (approvedApplications.MiddleName ? approvedApplications.MiddleName + ' ' : '') + approvedApplications.SurName,
                    'TM6NO': approvedApplications.VisaNumber,
                    "cc": approvedApplications.primaryEmail,
                    'age': approvedApplications.age,
                    'nationality': approvedApplications.nationality,
                    'visaCategory': approvedApplications.visaCategoryId,
                    'date': approvedApplications.date,
                    'PassportNumber': approvedApplications.passportNumber,
                };

                await emailService.sendEmail((approvedApplications.statusName != 'EVOANONapproved') ? config.email.emailTemplates.ONLINE_EVISA_EMAIL : config.email.emailTemplates.MOFA_REJECTED_EMAIL, addOns, addOnsTemplateBindingData, multitenancyId, client, masterCode);
                auditEmails.push({
                    "applicationAlphId": approvedApplications.applicationAlphId,
                    "to": approvedApplications.email,
                    "subject": (approvedApplications.statusName != 'EVOANONapproved') ? config.email.emailTemplates.ONLINE_EVISA_EMAIL : config.email.emailTemplates.MOFA_REJECTED_EMAIL,
                    "attachments": JSON.stringify(commonUtility.valueOrNull(attachments)),
                });
                ApplicationIdArray.push(approvedApplications.applicationAlphId);
                approvedApplications.screenName = "EVOAMailSent";
                const status = approvedApplications.statusName == 'EVOAApproved' ? getStatus[0].statusId : getStatus[1].statusId;
                approvedApplications.statusId = status;
                schedularModels.updateStatus(status, [approvedApplications.applicationAlphId], multitenancyId, client);
                // Update Application History
                schedularModels.bulkInsertApplicationHistory([approvedApplications], multitenancyId, client);
            }
            // Update Email Audit
            schedularModels.bulkInsertAuditEmail(auditEmails, multitenancyId, client);
        }
    } catch (err) {
        logger.error("Sending approved email error for thai : - " + err);
    }
}

let s3Upload = async (webRefNo, buffer, client) => {
    const s3 = new AWS.S3({
        accessKeyId: config.AWS_FILESTORAGE.accessKey,
        secretAccessKey: config.AWS_FILESTORAGE.secretKey,
        region: config.AWS_FILESTORAGE.region
    });
    const param = {
        Bucket: config.FILE_UPLOAD_BUCKET[client],
        Key: `${webRefNo}/immiReceipt_${webRefNo}.pdf`,
        Body: buffer
    };
    await s3.putObject(param).promise()
        .then(data => {
            return data;
        })
        .catch(err => { return err });
};

module.exports.sendReminderMail = async (data, client) => {
	logger.error("Send reminder email function sendReminderMail: - ");
    // Get Multitenancy Id
    const multitenancyId = await commonModels.getMultitenancyId(client);
    // Get Data From Schedular Configuration
    try {
        const reminderData = await schedularModels.getReminderData(data, multitenancyId, client);

        if (multitenancyId && reminderData && reminderData.length) {
            let AppGroupIdArray = [];
            const ApplicationIdArray = [];
            const auditEmails = [];
            _.each(reminderData, async (eachSet) => {
                AppGroupIdArray.push(eachSet.applicantGroupAlphId);
            })
            AppGroupIdArray = _.uniq(AppGroupIdArray);
            const bookedEmails = await schedularModels.getBookingEmails(AppGroupIdArray, multitenancyId, client);
            _.each(bookedEmails, async (eachObj) => {
                _.filter(reminderData, function (o) {
                    if (o.applicantGroupAlphId === eachObj.applicantGroupAlphId) return o.BookingEmail = eachObj.email
                });
            })
            const emailArray = [];
            for (let i = 0; i < reminderData.length; i++) {
                const eachReminderData = reminderData[i];
                if (_.some(emailArray, {
                    "webRefNo": eachReminderData.webRefNo
                })) {
                    const index = _.findIndex(emailArray, {
                        "webRefNo": eachReminderData.webRefNo
                    });
                    const getObj = emailArray[index];
                    getObj.description.push(eachReminderData.description);
                } else {
                    eachReminderData.description = [eachReminderData.description];
                    emailArray.push(eachReminderData);
                }
            }

            for (let p = 0; p < emailArray.length; p++) {
                const token = await schedularModels.generateTokenForEmployee({
                    userId: emailArray[p].userId,
                    client: client,
                    cultureCode: emailArray[p].cultureCode,
                    multitenancyId,
                    applicationAlphId: emailArray[p].applicationAlphId,
                    applicantGroupAlphId: emailArray[p].applicantGroupAlphId,
                    isTravelAgent: emailArray[p].travelAgentId
                });

                const getHoldDeadLimeTime = await commonModels.getSchedularConfiguration("vfsHold_deadLine_time", multitenancyId, client);
                const deadLineTime = getHoldDeadLimeTime ? JSON.parse(getHoldDeadLimeTime.keyValue).filter(e => e.type === data.visaType) : null;

                const addOns = {
                    to: emailArray[p].email
                };
                const addOnsTemplateBindingData = {
                    WebRefNo: emailArray[p].webRefNo,
                    ApplicantName: emailArray[p].applicantName ? encryption.decrypt(emailArray[p].applicantName, config.PI_SALT) : null,
                    ReminderCount: `${++emailArray[p].reminderCount} ${data.subjectLabel ? data.subjectLabel : ''}`,
                    reminder: "Reminder",
                    Comments: emailArray[p].comments ? emailArray[p].comments : "",
                    Description: emailArray[p].description,
                    cc: emailArray[p].BookingEmail,
                    link: config.angular.rootUrl + `${client}/${emailArray[p].languageCode}/user/additional-document?key=${token}`,
                    Days: deadLineTime ? deadLineTime[0]["deadline_time"][`Reminder${(data.reminder + 1)}`] : null
                }

                // Send Mail
                await emailService.sendEmail(config.email.emailTemplates.OFFLINE_REMINDER_EMAIL, addOns, addOnsTemplateBindingData, multitenancyId, client, emailArray[p].cultureCode);
                auditEmails.push({
                    "applicationAlphId": emailArray[p].applicationAlphId
                });
                ApplicationIdArray.push(emailArray[p].applicationAlphId);
                emailArray[p].screenName = "ReminderJob";
            }

            // Bulk Update Reminder Count
            schedularModels.bulkUpdateReminderCount(ApplicationIdArray, multitenancyId, client);
            // Update Email Audit
            schedularModels.bulkInsertAuditEmail(auditEmails, multitenancyId, client);
            // Update Application History
            schedularModels.bulkInsertApplicationHistory(emailArray, multitenancyId, client)
        }
    } catch (err) {
        logger.error("Send reminder email error : - " + err);
    }
}

module.exports.vfsHoldToDocMissingStatusChange = async (data, client) => {
    try {
        // Get Multitenancy Id
        const multitenancyId = await commonModels.getMultitenancyId(client);

        // Get StatusId and StatusName
        const getStatusDetails = await commonModels.getStatusDetails([config.schedulars.status.MISSING_DOCUMENT], multitenancyId, client);

        // Get Data From Schedular Configuration
        const statusChangeData = await schedularModels.getReminderData(data, multitenancyId, client);

        if (statusChangeData.length && getStatusDetails.length) {
            // Update Status
            const applicationAlphIdArray = [];
            for (let p = 0; p < statusChangeData.length; p++) {
                applicationAlphIdArray.push(statusChangeData[p].applicationAlphId)
                statusChangeData[p].statusId = getStatusDetails[0].statusId
                statusChangeData[p].screenName = "ReminderJob";
                statusChangeData[p].comments = "Autogenerated by system";
            }

            await schedularModels.updateStatus(getStatusDetails[0].statusId, applicationAlphIdArray, multitenancyId, client);
            schedularModels.bulkInsertApplicationHistory(statusChangeData, multitenancyId, client)
        }
    } catch (err) {
        logger.error("Missing document status change error : - " + err);
    }
}

module.exports.sendApprovedNonApprovedApplicationEmail = async (data, client) => {
    try {
        // Get Multitenancy Id
        const multitenancyId = await commonModels.getMultitenancyId(client);

        // Get Approved, Non-Approved Ids
        const getMofaApprovedRejectedIds = await commonModels.getStatusDetails([config.schedulars.status.EVOA_APPROVED, config.schedulars.status.EVOA_NON_APPROVED, config.schedulars.status.EXT_REVIEWED], multitenancyId, client);
       
        if (getMofaApprovedRejectedIds.length) {
            const applicationArray = await schedularModels.getApplicantCultureCode(getMofaApprovedRejectedIds.map(x => x.statusId), multitenancyId, client);
            
            if (applicationArray && applicationArray.length) {

                const approvedApplications = [];
                const nonApprovedApplications = [];
                for (let p = 0; p < applicationArray.length; p++) {
                    if (applicationArray[p].statusName === config.schedulars.status.EVOA_APPROVED) {
                        approvedApplications.push(applicationArray[p])
                    }
                    if (applicationArray[p].statusName === config.schedulars.status.EVOA_NON_APPROVED) {
                        nonApprovedApplications.push(applicationArray[p])
                    }
                }
                
                if (client == 'thai') {
                    sendApprovedNonApprovedEmailsForThaiExt(applicationArray[0].masterCode, data, multitenancyId, client)
                } else {
                    if (nonApprovedApplications.length) {
                        // Non Approved Applications Functionality
                        sendNonApprovedEmails(nonApprovedApplications, multitenancyId, client)
                    }
                    if (approvedApplications.length) {
                        // Approved Applications Functionality
                        sendApprovedEmails(approvedApplications, data, multitenancyId, client)
                    }
                }
            }
        }

    } catch (err) {
        logger.error(`send approved and non approved error : ${client} : ` + err);
    }

}

const getRFiles = function (dirPath, arrayOfFiles) {
    const files = fs.readdirSync(dirPath);

    arrayOfFiles = arrayOfFiles || []

    files.forEach(function (file) {
        if (fs.statSync(dirPath + "/" + file).isDirectory()) {
            arrayOfFiles = getRFiles(dirPath + "/" + file, arrayOfFiles)
        } else {
            arrayOfFiles.push(path.join(dirPath, "/", file))
        }
    })

    return arrayOfFiles;
}

const generatePDFLandscape = (html) => {
    const options = {
        childProcessOptions: {
            env: {
                OPENSSL_CONF: '/dev/null',
            },
        },
        format: 'A4', orientation: 'landscape'
    }
    return new Promise((resolve, reject) => {
        pdf.create(html, options).toBuffer(async function (err, buffer) {
            if (err) {
                reject(err);
            } else {
                resolve(buffer);
            }
        });
    });
};

const generatePDF = (html, orientation, batch) => {
    const options = {
        childProcessOptions: {
            env: {
                OPENSSL_CONF: '/dev/null',
            },
        },
        orientation: orientation ? orientation : "portrait", format: "A4"
    }
    return new Promise((resolve, reject) => {
        pdf.create(html, options)
            .toFile(filename, function (err, res) {
                if (err) {
                    reject(err);
                } else {
                    resolve(res.filename);
                }
            });
    });
};

const generateBarcode = (PassportNumber) => {
    try {
        return new Promise((resolve, reject) => {
            bwipjs.toBuffer({
                bcid: 'code128',       // Barcode type
                text: PassportNumber,
                scale: 2,
                height: 10
            }, (err, buffer) => {
                if (err) {
                    logger.error('eVisa barcode geneation failed for visa number ' + PassportNumber + ' with error : ' + err);
                    reject('');
                } else {
                    const base64data = buffer.toString('base64');
                    resolve(base64data);
                }
            })
        });
    } catch (err) {
        logger.error('eVisa barcode geneation failed for visa number ' + webRefNo + ' with error : ' + err);
        return '';
    }
};

module.exports.paymentStatusUpdateManual = async (data, client) => {
    try {
        // Get Multitenancy Id
        const multitenancyId = await commonModels.getMultitenancyId(client);

        const paymentApplications = await schedularModels.getPendingPGApps(multitenancyId, client);
        if (paymentApplications.length) {
            for (let i = 0; i < paymentApplications.length; i++) {
                trackPaymentStatus(paymentApplications[i], multitenancyId, client);
            }
        }
    } catch (e) {
        logger.error('Payment status error :' + e);
    }
}

const trackPaymentStatus = async (paymentDetails, multitenancy, client) => {
    let pgStatus = await commonUtility.externalAPICall({
        method: "GET",
        uri: config.PGComponent.domain + config.PGComponent.trackstatus + "?RequestRefNo=" + paymentDetails.paymentReceiptRefNumber,
        strictSSL: false,
        json: true
    });
    if (pgStatus && commonUtility.strictCompare(pgStatus.Status, "SUCCESS")) {
        let paymentNotificationResponse = await commonUtility.externalAPICall({
            method: "POST",
            uri: `${config.ONLINE_API_URL}v1/api/payment/notification`,
            body: {
                "pgStatus": pgStatus,
                "RequestRefNo": paymentDetails.paymentReceiptRefNumber,
                "applicantGroupAlphId": paymentDetails.applicantGroupAlphId,
                "client": client,
                "multitenancyId": multitenancy,
                "cultureCode": "en-US"

            },
            headers: {
                "content-type": "application/json"
            },
            strictSSL: false,
            json: true
        });
    } else {
        // throw new response.error.APIError(statusCode.HttpStatus[424].PAYMENT_FAILED);
    }
}

module.exports.sendDailyReport = async (data, client) => {
    try {
        const multitenancyId = await commonModels.getMultitenancyId(client);
        const listValues = {
            "multitenancyId": multitenancyId,
            "client": client
        }
        logger.error("sendDailyReport :- " + client);
        let visaFeeList = await schedularModels.getVisaFeeReportList(listValues);
        let totalVisaFee = 0;
        for (row in visaFeeList) {
            let { "Name - Surname / ชื่อ - นามสกุล": nameSurname, "Passport no / หมายเลขพาสปอร์ต": passportNumber, "Date of Apply / วันที่สมัคร": dateOfApply, ...restRow } = visaFeeList[row];
            visaFeeList[row] = {
                ...restRow, ["Name - Surname / ชื่อ - นามสกุล"]: encryption.decrypt(nameSurname, config.PI_SALT), ["Passport no / หมายเลขพาสปอร์ต"]: encryption.decrypt(passportNumber, config.PI_SALT),
                ["Date of Apply / วันที่สมัคร"]: moment(dateOfApply).format("DD/MM/YYYY"),
            }
            totalVisaFee = totalVisaFee + visaFeeList[row]["Visa Extension Fee / ค่าธรรมเนียม"];
        }

        const visa = await commonModels.getTemplate("VisaFee_Receipt", multitenancyId, client, "en-US");
        if (visa) {
            const hTemplate = handlebar.compile(visa.body[0]);
            const result = hTemplate({ visaFeeList, totalVisaFee });
            visaFeePdf = await generatePDFLandscape(result);
        }

        let attachments = [{
            "filename": "VisaFeeTally.pdf",
            "content": visaFeePdf
        }];

        const ImmigrationOfficeData = await schedularModels.getImmigrationOfficeList(client);

        for (let i = 0; i < ImmigrationOfficeData.length; i++) {

            listValues.immigrationOfficeId = ImmigrationOfficeData[i].id;
            let ImmigrationListFile = "ImmigrationList_" + ImmigrationOfficeData[i].masterCode + ".pdf";

            var yearForThai = moment().add(543, 'year').format("DD/MM/YYYY")
            let immigrationReceipt = await schedularModels.getImmigrationReportList(listValues);
            let totalCountSentReviews = {};
            immigrationReceipt.forEach(function (item) {
                totalCountSentReviews[item.สถานะใบสมัคร] ?
                    totalCountSentReviews[item.สถานะใบสมัคร]++ :
                    totalCountSentReviews[item.สถานะใบสมัคร] = 1;
            });
            let countOfSentStatus = totalCountSentReviews.รับคำร้อง || 0
            let countOfPendingStatus = totalCountSentReviews.อยู่ระหว่างพิจารณา || 0
            let Total = parseInt(countOfSentStatus) + parseInt(countOfPendingStatus);
            Total = Total || 0

            let totalImmFee = 0;
            let amountInWords = '';
            for (row in immigrationReceipt) {
                let { "ชื่อ-นามสกุลผู้ชำระเงิน": applicantName, "วันที่รับเงิน": transactionDate, ...restRow } = immigrationReceipt[row];
                immigrationReceipt[row] = {
                    ...restRow, ["ชื่อ-นามสกุลผู้ชำระเงิน"]: encryption.decrypt(applicantName, config.PI_SALT),
                    ["วันที่รับเงิน"]: moment(transactionDate).format("DD/MM/YYYY"),
                }
                totalImmFee = totalImmFee + immigrationReceipt[row].จำนวนเงินค่าธรรมเนียม;
                amountInWords = THBText(totalImmFee);
            }

            const Imm = await commonModels.getTemplate("Immigration_Receipt", multitenancyId, client, "en-US");
            if (Imm) {
                const hTemplate = handlebar.compile(Imm.body[0]);
                const result = hTemplate({ immigrationReceipt, yearForThai, Total, countOfSentStatus, countOfPendingStatus, amountInWords, totalImmFee });
                immPdf = await generatePDF(result);
            }

            attachments.push({
                "filename": ImmigrationListFile,
                "content": immPdf
            });
        }

        const addOns = {
            "attachment": attachments
        };

        const addOnsTemplateBindingData = {
            "Date": moment(new Date()).format("DD/MM/YYYY")
        }

        await emailService.sendEmail(config.email.emailTemplates.Daily_Report, addOns, addOnsTemplateBindingData, multitenancyId, client, "en-US");
    } catch (err) {
        logger.error("Send Daily Report Error :- " + err);
    }
}

module.exports.getPostedApplicantList = async (reqData, client) => {
    logger.error('calling getPostedApplicantList===>');
    let groupedApplicantDataList = [];
    let eVisaPostedList = [];
    let mofaResObj = {};

    const data = await schedularModels.getApplicantDetails(client);
    logger.error('getApplicantDetails===>',data);
    if (data && data.length > 0) {
        groupedApplicantDataList = utility.groupDocumentList(data);
    }

    if (groupedApplicantDataList && groupedApplicantDataList.length > 0) {
        let groupedListCount = groupedApplicantDataList.length;

        for (var i = 0; i < groupedListCount; i++) {

            let applicantObj = groupedApplicantDataList[i];
            let response = '';
            let xml_data = '';
            var RequestId = 0;
            try {
                xml_data = await convert2xml.getxml(applicantObj,client);
                logger.error('xml_data===>',xml_data);
                if (xml_data) {
                    applicantObj.requestTime = commonUtility.getCurrentDate('MM/DD/YYYY HH:mm:ss a');
                    RequestId = Math.floor(Math.random() * 1000000);
                    await commonModels.insertIntoClientIntegrationLog(["Client Integration Log inserted before API",`Request : `+xml_data,null,RequestId,appConfig.key_MFA_API_URL,applicantObj.WebRefNo], client);
                    response = await post2url.submit2url(xml_data);
                    logger.error('External API call response===>',xml_dresponseata);
                    if (response && response.body) {
                        await commonModels.insertIntoClientIntegrationLog(["Client Integration Log inserted before API",`Response : `+ response.body,null,RequestId,appConfig.key_MFA_API_URL,applicantObj.WebRefNo], client);
                        mofaResObj = utility.parseMofaRes(response, applicantObj);
                        if (commonUtility.strictCompare(mofaResObj.res, 0)) {
                            eVisaPostedList.push(mofaResObj.resObj);
                            await schedularModels.submitPostedData(mofaResObj.resObj.ApplicantId,mofaResObj.resObj.visaJobStatus.ministryAcknowlodgmentNumber[0],1,null,client);
                        } else if (commonUtility.strictCompare(mofaResObj.res, 1)) {
                            eVisaPostedList.push(mofaResObj.resObj);
                            let errorMofa = utility.getMofaResolution(applicantObj.visaJobStatus.ministryServiceError);
                            let errorMsg = 'eVisa data posted but got validation errors - ' + errorMofa;
                            await schedularModels.submitPostedData(mofaResObj.resObj.ApplicantId,mofaResObj.resObj.visaJobStatus.ministryAcknowlodgmentNumber[0],0,errorMsg,client);
                        //    await mofares.updatePostedApplication(mofaResObj.resObj, false, appConfig.data_transmission_failed,
                        //         'eVisa data posted but got validation errors - ' + utility.getMofaResolution(applicantObj.visaJobStatus.ministryServiceError), client);
                        } else {
                            utility.persistVisaJobStatus(eVisaPostedList, response, applicantObj, 'INTERNALERROR');

                        }
                    } else {
                        utility.persistVisaJobStatus(eVisaPostedList, response, applicantObj, 'EMPTYRES');
                    }
                } else {
                    utility.persistVisaJobStatus(eVisaPostedList, response, applicantObj, 'INTERNALERROR');
                }
            } catch (error) {
                utility.persistVisaJobStatus(eVisaPostedList, response, applicantObj, 'INTERNALERROR');
                await commonModels.insertIntoClientIntegrationLog(["Client Integration Log inserted after API",null,`Exception : `+ error,RequestId,appConfig.key_MFA_API_URL,applicantObj.WebRefNo], client);
                logger.error('eVisa posting data failed : ' + error + ' and WebRefNo :' + applicantObj.WebRefNo);
                continue;
            }
        }
        return eVisaPostedList;
    } else {
        logger.error('No data found to push to mofa');
    }

}

const generateAPPDF = (html, orientation, batch) => {


    const filename = './files/visa/AppointmentReport' + batch + '.pdf';
    const options = {
        childProcessOptions: {
            env: {
              OPENSSL_CONF: '/dev/null',
            },
          },
          orientation: orientation ? orientation : "portrait", format: "A4"
    }
    return new Promise((resolve, reject) => {
        pdf.create(html, options)
            .toFile(filename, function (err, res) { //toBuffer(async function (err, buffer) {
                if (err) {
                    reject(err);
                } else {
                    resolve(res.filename);
                }
            });
    });
};

/**
 * This function generate pdf report
 * @param {String} name Report Name
 * @param {Object} result Db result
 * @returns {Promise<ReadStream>} Returns read stream
 */
const generateAppointmentReportPDF = async ({ name, result, orientation, header, batch }) => {
    const template = rootPath + "/assets/thai/template/report.hbs";
    return new Promise((resolve, reject) => {
        fs.readFile(template, "utf-8", async (err, file) => {
            if (err) reject(err);
            const hTemplate = handlebar.compile(file);
            const html = hTemplate({
                reportName: name.toUpperCase(),
                header: header,
                rows: result,
                tdate: commonUtility.convertDate2Str(new Date())
            });
            const pdf = await generateAPPDF(html, orientation, batch);
            resolve(pdf);
        });
    });
};

/**
 * This function generates excel report
 *
 * @param {String} name Report Name
 * @param {Object} result Db result
 * @param {Object} ctx Context
 * @returns {Promise<ReadStream>} Returns create read stream
 */
let generateAppointmentReportXLSX = async ({ name, result, batch }) => {
    const ws = xlsx.utils.json_to_sheet(result);
    const wb = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(wb, ws, name);
    xlsx.writeFile(wb, './files/visa/AppointmentReport' + batch + '.xlsx');
};

module.exports.generateAppointmentReports = async (data, client) => {
    try {

        const multitenancyId = await commonModels.getMultitenancyId(client);

        let fromDate = '';
        let toDate = '';
        if (data.runsAtHour === 7) {
            fromDate = moment().subtract(60, 'days').hour(11).minute(0).second(1).format('YYYY-MM-DD HH:mm:ss');
            toDate = moment().subtract(5, 'days').hour(7).minute(30).second(59).format('YYYY-MM-DD HH:mm:ss');
        } else {
            fromDate = moment().subtract(60, 'days').hour(7).minute(0).second(1).format('YYYY-MM-DD HH:mm:ss');
            toDate = moment().subtract(5, 'days').hour(11).minute(30).second(59).format('YYYY-MM-DD HH:mm:ss');
        }
        // fromDate = moment('2023-09-01').format('YYYY-MM-DD'); 
        // toDate = moment('2023-10-13').format('YYYY-MM-DD'); 

        const dates = {
            client,
            fromDate,
            toDate
        };

        let allreport = await schedularModels.getAppointmentReport(dates, multitenancyId);

        let responseData = {
            columnsHeader: [],
            data: []
        };

        let result = [];
        if (allreport && allreport.length > 0) {
            result = commonUtility.formatArrayForWorksheet(allreport);

            responseData.columnsHeader = result[0];
            const temp = result.slice(1);
            responseData.data = temp.map(r => {
                r["Full Name"] = encryption.decrypt(r["Full Name"], config.PI_SALT);
                return r;
            });
        }

        const batch = data.runsAtHour === 7 ? 1 : 2;

        const pdfFile = await generateAppointmentReportPDF({
            name: 'Appointment Report',
            result: responseData.data,
            header: responseData.columnsHeader,
            orientation: 'landscape',
            batch
        });

        await generateAppointmentReportXLSX({
            name: 'Appointment Report',
            result: responseData.data,
            batch
        });

    } catch (err) {
        logger.error('Appointment Report Generation Error:', err);
    }
}

module.exports.sendDailyAppointmentEmails = async (data, client) => {
    try {

        const multitenancyId = await commonModels.getMultitenancyId(client);

        let pdffilename = '';
        let pdfpath = '';
        let xlfilename = '';
        let xlpath = '';
        let batch = 0;
        if (data.runsAtHour === 8) {
            pdffilename = 'AppointmentReport1.pdf';
            pdfpath = './files/visa/AppointmentReport1.pdf';
            xlfilename = 'AppointmentReport1.xlsx';
            xlpath = './files/visa/AppointmentReport1.xlsx';
            batch = 1;
        } else {
            pdffilename = 'AppointmentReport2.pdf';
            pdfpath = './files/visa/AppointmentReport2.pdf';
            xlfilename = 'AppointmentReport2.xlsx';
            xlpath = './files/visa/AppointmentReport2.xlsx';
            batch = 2;
        }

        let attachments = [{
            "filename": pdffilename,
            "path": pdfpath
        }];

        attachments.push({
            "filename": xlfilename,
            "path": xlpath
        });

        const addOns = {
            "attachment": attachments
        };

        const addOnsTemplateBindingData = {
            "Date": moment(new Date()).format("DD/MM/YYYY")
        }

        await emailService.sendAppointmentReportEmail(
            config.email.emailTemplates.APPOINTMENT_REPORT_EMAIL,
            addOns,
            addOnsTemplateBindingData,
            multitenancyId,
            client,
            "en-US",
            batch);

    } catch (err) {
        logger.error("Send Daily Report Error :- " + err);
    }
}

// auditEmailService.sendEmailAttachment = async (templateName, addOnsData, addOnsTemplateBindingData) => {
//     let templateResult = {};
//     await emailModel.getEmailTemplateByName({ templateName: templateName }).then((result) => {
//         templateResult = result.recordsets[0];
//     }).catch(err => {
//         return [err];
//     });
//     if (!utils.isArrayEmpty(templateResult)) {
//         let genericTemplateBindingData = {
//             Date: utils.getCurrentDate(utils.DATE_FORMAT_1),
//             Faq: emailUtils.emailUtils.FAQ_LINK,
//             ContactUs: emailUtils.emailUtils.CONTACT_US_LINK,
//             MissionLogo: emailUtils.emailUtils.MISSION_LOGO,
//             VfsLogo: emailUtils.emailUtils.VFS_LOGO,
//             CopyRightDate: utils.getCurrentDate().split('-')[0],
//             NotEligibleLink: emailUtils.emailUtils.NOT_ELIGIBLE_LINK,
//             AboutUs: emailUtils.emailUtils.ABOUT_US_LINK,
//             FeedBack: emailUtils.emailUtils.FEEDBACK_LINK
//         };
//         const template = handlebars.compile(templateResult[0].Body);
//         let emailOptions = {
//             from: `${templateResult[0].DisplayName} ${templateResult[0].FromMail}`,
//             subject: templateResult[0].Subject,
//             to: addOnsData.email,
//             html: template(Object.assign(genericTemplateBindingData, addOnsTemplateBindingData)),
//             cc: templateResult[0].CC,
//             bcc: templateResult[0].Bcc
//         };
//         let promise = await new Promise((resolve, reject) => {
//             fs.readFile(addOnsData.AttachmentPath, (err, data) => {
//                 emailOptions['attachments'] = [{
//                     filename: addOnsData.fileName, content: Buffer.from(data, 'base64'), contentType: 'application/pdf', path: addOnsData.AttachmentPath,
//                     disposition: 'attachment'
//                 }];

//                 mailer.sendEmail(emailOptions, function (err) {
//                     let auditEmailData = {
//                         emailtriggersid: templateResult[0].Id,
//                         attachmentpath: addOnsData.AttachmentPath ? addOnsData.AttachmentPath : templateResult[0].AttachmentPath,
//                         createdby: addOnsData.userId,
//                         createddatetime: utils.getCurrentDate()
//                     };
//                     auditEmailData.errormessage = (err ? err : '');
//                     Object.assign(auditEmailData, emailOptions);
//                     insertAuditEmail(auditEmailData).then((result) => {
//                         let auditEmailResult = result.rowsAffected[0];
//                         if (err || auditEmailResult < 0) {
//                             reject(err || auditEmailResult);
//                         } else {
//                             resolve(result);
//                         }
//                     }).catch((err) => {
//                         reject(err);
//                     });
//                 })
//             })
//         }).catch(err => {
//             throw err
//         });
//         return promise
//     } else {
//         return templateResult;
//     }
// };

const deleteFiles = (path) => {
    if (fs.existsSync(path)) {
        fs.unlinkSync(path);
    }
};

const generateCustPDF = (html, options) => {
    options.childProcessOptions = {
        env: {
          OPENSSL_CONF: '/dev/null',
        },
      }
      
      return new Promise((resolve, reject) => {
		pdf.create(html, options).toBuffer(async function (err, buffer) {
			if (err) {
				reject(err);
			} else {
				resolve(buffer);
			}
		});
	});
};
