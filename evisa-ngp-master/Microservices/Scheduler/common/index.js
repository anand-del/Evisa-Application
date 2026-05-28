const { encryption } = require('../utility');
const { getTemplate } = require('../commonModels');


module.exports.sendEvisaMail = async (applicantData, attachedFilePath) => {
    const addOns = {
        'email': encryption.decrypt(applicantData.PrimaryEmailId), 
        'userId': constantNames.screenName.eVisaPDFScheduler,
        'AttachmentPath': attachedFilePath, 
        'fileName': encryption.decrypt(applicantData.passportNumber) + '.pdf'
    };
    const addOnsTemplateBindingData = {
        'WebRefNumber': applicantData.webRefNo,
        'ApplicantName': encryption.decrypt(applicantData.givenName) + ' ' + encryption.decrypt(applicantData.surName)
    };
    const emailResult = await sendEmailAttachment(
                                                appConfig.Online_EVisa_Email,
                                                addOns, 
                                                addOnsTemplateBindingData);
    return emailResult;
}

const sendEmailAttachment = async (templateName, addOnsData, addOnsTemplateBindingData) => {
    let templateResult = {};
    await getTemplate({ templateName: templateName }).then((result) => {
        templateResult = result.recordsets[0];
    }).catch(err => {
        return [err];
    });
    if (!utils.isArrayEmpty(templateResult)) {
        let genericTemplateBindingData = {
            Date: utils.getCurrentDate(utils.DATE_FORMAT_1),
            Faq: emailUtils.emailUtils.FAQ_LINK,
            ContactUs: emailUtils.emailUtils.CONTACT_US_LINK,
            MissionLogo: emailUtils.emailUtils.MISSION_LOGO,
            VfsLogo: emailUtils.emailUtils.VFS_LOGO,
            CopyRightDate: utils.getCurrentDate().split('-')[0],
            NotEligibleLink: emailUtils.emailUtils.NOT_ELIGIBLE_LINK,
            AboutUs: emailUtils.emailUtils.ABOUT_US_LINK,
            FeedBack: emailUtils.emailUtils.FEEDBACK_LINK
        };
        const template = handlebars.compile(templateResult[0].Body);
        let emailOptions = {
            from: `${templateResult[0].DisplayName} ${templateResult[0].FromMail}`,
            subject: templateResult[0].Subject,
            to: addOnsData.email,
            html: template(Object.assign(genericTemplateBindingData, addOnsTemplateBindingData)),
            cc: templateResult[0].CC,
            bcc: templateResult[0].Bcc
        };
        let promise = await new Promise((resolve, reject) => {
            fs.readFile(addOnsData.AttachmentPath, (err, data) => {
                emailOptions['attachments'] = [{
                    filename: addOnsData.fileName, content: Buffer.from(data, 'base64'), contentType: 'application/pdf', path: addOnsData.AttachmentPath,
                    disposition: 'attachment'
                }];

                mailer.sendEmail(emailOptions, function (err) {
                    let auditEmailData = {
                        emailtriggersid: templateResult[0].Id,
                        attachmentpath: addOnsData.AttachmentPath ? addOnsData.AttachmentPath : templateResult[0].AttachmentPath,
                        createdby: addOnsData.userId,
                        createddatetime: utils.getCurrentDate()
                    };
                    auditEmailData.errormessage = (err ? err : '');
                    Object.assign(auditEmailData, emailOptions);
                    insertAuditEmail(auditEmailData).then((result) => {
                        let auditEmailResult = result.rowsAffected[0];
                        if (err || auditEmailResult < 0) {
                            reject(err || auditEmailResult);
                        } else {
                            resolve(result);
                        }
                    }).catch((err) => {
                        reject(err);
                    });
                })
            })
        }).catch(err => {
            throw err
        });
        return promise
    } else {
        return templateResult;
    }
};
