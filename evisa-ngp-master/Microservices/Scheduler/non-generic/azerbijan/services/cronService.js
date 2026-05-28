const handlebar = require("handlebars");
const converter = require("number-to-words");
const pdf = require("html-pdf");

const emailService = require("../../../commonModels/emailService");

const schedularModels = require("../models");
const commonModels = require("../../../commonModels");
const { commonUtility, encryption, logger } = require("../../../utility");
const config = require("../../../configuration/configuration")();
const decryptColumnArr = ["GivenName", "SurName", "MiddleName", "PassportNumber"];
const dateColumnArr = ["ExpiryDate", "DateOfBirth"];
const moment = require("moment");
const path = require('path');

module.exports = {
    checkStatusAndDecision: async function(data, client) {
        // Get Multitenancy Id
        const multitenancyId = await commonModels.getMultitenancyId(client);
        // Get Schedular Configuration
        let apiDetails = await commonModels.getSchedularConfiguration("client_api_details", multitenancyId, client);
        if(apiDetails){
            apiDetails = JSON.parse(apiDetails.keyValue);            
        }else{
            logger.error('Scheduler check status: api details not found for azerbijan');
            return false;
        }

        var tokenRes = await this.getAuthToken(apiDetails);
        if(!tokenRes){
            logger.error('Scheduler check status: Getting authentication token API failed');
            return false;
        }

        var applicantDetails = await schedularModels.getApplicantValues(multitenancyId, client);
        var rejectedArray = [];
        var approvedArray = [];
        for (const element of applicantDetails){
            if(!element.sessionID){
                logger.error("Scheduler check status: Session Id not found for the application: " + element.applicationAlphId);
                continue;
            }
            var visitToKarabakh = parseInt(element.visitToKarabakh);
            visitToKarabakh = (visitToKarabakh != 1)? 0 : visitToKarabakh;
            var params = {
                url: apiDetails.Base_URL + apiDetails["check-status"].URL + "/" + element.sessionID,
                method: "GET",
                headers: {
                    "content-type": "application/json",
                    "Authorization": "Bearer " +  tokenRes
                }                
            };
    
            var applicationRes = await commonUtility.externalAPICall(params);
            logger.info("Scheduler check status: response:  " + applicationRes);
            applicationRes = (applicationRes)?JSON.parse(applicationRes):'';
            //Three is visa refused and 0 is accepted
            if(applicationRes && (applicationRes.statusid == 0 || applicationRes.statusid == 3)) {
                let resOthers = JSON.parse(element.trackothers);
                resOthers.checkStatus = applicationRes;
                resOthers = JSON.stringify(resOthers);
                let applicationObj = {
                    others: resOthers,
                    applicationAlphId: element.applicationAlphId,
                    multitenancyId,
                    userId: element.createdBy,
                    visaNumber: applicationRes.visaNumber,
                    stayDayCount: applicationRes.stayDayCount,
                    applicationNumId: element.applicationNumId,
                    comment: (applicationRes.statusid == 0) ? 'Approved' : 'Rejected'
                };
                let dbResult = await schedularModels.saveResponse(applicationObj, client);
                if (dbResult){                    
				    logger.info("Scheduler check status success for application " + element.applicationAlphId);
                    if(applicationRes.statusid == 0){                        
                        approvedArray.push(element);
                    }else if (applicationRes.statusid == 3){
                        rejectedArray.push(element);
                    }
                } else {
                    logger.error('Scheduler check status: response save failed.'  + element.applicationAlphId);
                }                
            }else{
                logger.info("Scheduler check status input:  " + element.applicationAlphId + ": " + JSON.stringify(element));
            }
        }
        
        if(rejectedArray.length > 0){            
            this.sendNonApprovedEmails(rejectedArray, multitenancyId, client);
        }
        if(approvedArray.length > 0){
            this.sendApprovedEmails(approvedArray, data, multitenancyId, client);
        }
    },
    getAuthToken: async function(apiConfig){
        let tokenParams = apiConfig["get-token"].params;
		tokenParams.password = encryption.decrypt(tokenParams.password, config.PI_SALT);
        var params = {
            url: apiConfig.Base_URL + apiConfig["get-token"].URL,
            method: "POST",
            headers: {
              'content-type': 'application/json',
            },
            body: JSON.stringify(tokenParams),
        };

        var tokenRes = await commonUtility.externalAPICall(params);
        tokenRes = (tokenRes)?JSON.parse(tokenRes):'';
        if(!tokenRes|| tokenRes.error || !tokenRes.token) {
            return false;
        } else {
            return tokenRes.token;
        }
    },    
    sendNonApprovedEmails: async function(applicationArray, multitenancyId, client) {
        try {
            const auditEmails = [];
            const ApplicationIdArray = [];
            const getStatus = await commonModels.getStatusDetails([config.schedulars.status.NON_APPROVED_EMAIL_SENT], multitenancyId, client);
    
            for (let i = 0; i < applicationArray.length; i++) {
              let  nonApprovedApplications= await schedularModels.getApprovedNonApprovedApplications(null,applicationArray[i].applicationAlphId, applicationArray[i].masterCode,multitenancyId, client);
                   nonApprovedApplications=nonApprovedApplications[0];
                const addOns = {
                    to: nonApprovedApplications.email
                };
                const addOnsTemplateBindingData = {
                    "WebRefNo": nonApprovedApplications.WebRefNo,
                    "Name": nonApprovedApplications.FullName ? encryption.decrypt(nonApprovedApplications.FullName, config.PI_SALT) : null,
                    "CopyRightDate": commonUtility.getCurrentDate(null),
                    "cc": nonApprovedApplications.primaryEmail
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
    },
    sendApprovedEmails: async function(applicationArray, data, multitenancyId, client){
        try {
            const auditEmails = [];
            const ApplicationIdArray = [];
            const getStatus = await commonModels.getStatusDetails([config.schedulars.status.EVOA_SENT], multitenancyId, client);
    
            for (let i = 0; i < applicationArray.length; i++) {
                let approvedApplications= await schedularModels.getApprovedNonApprovedApplications(null, applicationArray[i].applicationAlphId, applicationArray[i].masterCode,multitenancyId, client);
                approvedApplications=approvedApplications[0];
                                
                for(let id = 0;id<decryptColumnArr.length;id++){
                    let key = decryptColumnArr[id];
                    approvedApplications[key] = approvedApplications[key]? encryption.decrypt(approvedApplications[key], config.PI_SALT):null;
                }

                for(let cd = 0;cd<dateColumnArr.length;cd++){
                    let key = dateColumnArr[cd];
                    let keyDate = approvedApplications[key];
                    approvedApplications[key] = approvedApplications[key]? moment((keyDate.getMonth()+1) + "." + keyDate.getDate() + "." + keyDate.getFullYear()).format("DD.MM.YYYY"):null;
                }             

                approvedApplications.Words = (approvedApplications.Amount) ? converter.toWords(approvedApplications.Amount) : '';                
                approvedApplications.BannerImagePath1 = 'file:///' + path.join( __dirname,"../../..","images",client,"republic-of-azerbaijan.png" );
                approvedApplications.BannerImagePath2 = 'file:///' + path.join( __dirname,"../../..","images",client,"asan-visa.png" );

                let evoaPDF = approvedApplications.fileContent;    
                if (!approvedApplications.fileContent) {
                    //generate evoa
                    const template = await commonModels.getTemplate("Online_PDF_EVOATemplate_Regular", multitenancyId, client, applicationArray[i].masterCode);
                    if (template) {
                        const hTemplate = handlebar.compile(template.body[0]);
                        const result = hTemplate(approvedApplications);
                        evoaPDF = await generatePDF(result);
                        const applicationAlphId = approvedApplications.applicationAlphId;
                        const fileContent = evoaPDF,
                            filename = applicationAlphId + "_evoa.pdf",
                            mimetype = "application/pdf";
                            approvedApplications.extension = ".pdf";
                        schedularModels.uploadEVOA({
                            applicationAlphId,
                            multitenancyId,
                            fileContent,
                            filename,
                            mimetype,
                            extension: approvedApplications.extension,
                            client
                        });
                    }
                }
                
                let attachments = [{
                    "filename": (approvedApplications.PassportNumber) ? `${approvedApplications.PassportNumber}${approvedApplications.extension}` : approvedApplications.applicationAlphId + "_evoa" + approvedApplications.extension,
                    "content": evoaPDF
                }];
                
                const addOns = {
                    "to": approvedApplications.email,
                    "attachment": attachments
                };
                const addOnsTemplateBindingData = {
                    'WebRefNumber': approvedApplications.WebRefNo,
                    'ApplicantName': approvedApplications.FullName ? encryption.decrypt(approvedApplications.FullName, config.PI_SALT) : null,
                    'TM6NO': approvedApplications.VisaNumber,
                    "cc": approvedApplications.primaryEmail
                };
    
    
                await emailService.sendEmail(config.email.emailTemplates.ONLINE_EVISA_EMAIL, addOns, addOnsTemplateBindingData, multitenancyId, client, applicationArray[i].masterCode);
                auditEmails.push({
                    "applicationAlphId": approvedApplications.applicationAlphId
                });
                ApplicationIdArray.push(approvedApplications.applicationAlphId);
                applicationArray[i].screenName = "EVOAMailSent";
                applicationArray[i].statusId = getStatus[0].statusId;
            }
    
            // Bulk Update Status
            schedularModels.updateStatus(getStatus[0].statusId, ApplicationIdArray, multitenancyId, client);
            // Update Email Audit
            schedularModels.bulkInsertAuditEmail(auditEmails, multitenancyId, client);
            // Update Application History
            schedularModels.bulkInsertApplicationHistory(applicationArray, multitenancyId, client);
        } catch (err) {
            logger.error("Sending approved email error : - " + err.message);
        }
    },
    callGetAPIs: async function(token, apiURL){
        const params = {
            url: apiURL,
            method: "GET",
            headers: {
                "Authorization": "Bearer " +  token
            }
        };
        const res = await commonUtility.externalAPICall(params);
        if(res){
            return res;
        }
        return false;
    },
    collectandupdatetables: async function(data, client){
        try {
            // Get Multitenancy Id
            const multitenancyId = await commonModels.getMultitenancyId(client);
            // Get Schedular Configuration
            let apiDetails = await commonModels.getSchedularConfiguration("client_api_details", multitenancyId, client);
            if(apiDetails){
                apiDetails = JSON.parse(apiDetails.keyValue);            
            }else{
                logger.error('Scheduler master data sync: api details not found for azerbijan');
                return false;
            }

            const tokenRes = await this.getAuthToken(apiDetails);
            if(!tokenRes){
                logger.error('Scheduler master data sync: Getting authentication token API failed');
                return false;
            }

            const syncTableAPIs = apiDetails['sync-tables'];
            for(let s=0;s<syncTableAPIs.length;s++){
                const endPoint = apiDetails.Base_URL + syncTableAPIs[s].URL;
                const columnValues = Object.keys(syncTableAPIs[s].columns);
                const tablename = syncTableAPIs[s].table;
                logger.info('Scheduler master data sync started for table ' + tablename);
                var AVRes = await this.callGetAPIs(tokenRes, endPoint);
                var queryString = "";
                if(AVRes){
                    AVRes = JSON.parse(AVRes);
                    const existingTable = await schedularModels.getTabledata(tablename, multitenancyId, client);
                    let mastercodeList = existingTable.map((entries) => entries.masterCode); //collect the master codes
                    let dataList = AVRes.dataList;
                    dataList = (AVRes.visatypeList)?AVRes.visatypeList:dataList;
                    let seqNum = existingTable.length;
                    let proccessedArray = [];
                    let firstDataKey = syncTableAPIs[s].columns[columnValues[0]];
                    const dLength = dataList.length;
                    for(let d=0;d<dLength;d++){                        
                        let dataName = dataList[d][firstDataKey];
                        dataName = dataName.toLocaleUpperCase();
                        dataName = dataName.replace(/[\s\\\/]+/g, '_');
                        var valIndex = mastercodeList.indexOf(dataName);
                        proccessedArray.push(dataName);

                        //Check update needed
                        if(valIndex >= 0){
                            var setVal = "";
                            const cLength = columnValues.length;
                            for(let c=1;c<cLength;c++){
                                const tableColumn = columnValues[c];
                                const AVKey = syncTableAPIs[s].columns[tableColumn];
                                var AVVal = dataList[d][AVKey];
                                AVVal = (AVVal == true)?1:(AVVal == false)?0:AVVal;
                                var oldValue = existingTable[valIndex][tableColumn];
                                if(tableColumn == "displayName"){
                                    oldValue = JSON.parse(oldValue);
                                    oldValue = (oldValue.MultiLingual)?oldValue.MultiLingual['en-US']:oldValue;
                                }

                                if(AVVal != oldValue){
                                    if(tableColumn == "displayName"){
                                        AVVal = '{"MultiLingual":{"en-US":"' + AVVal + '"}}';
                                    }                                    
                                    setVal = setVal + tableColumn + "='" + AVVal + "',";
                                    logger.info("Azerbaijan master table " + tablename + " sync new update: " + setVal);
                                    logger.info("Azerbaijan master table " + tablename + " sync old value: " + existingTable[valIndex][tableColumn]);
                                }
                            }
                            setVal = setVal.replace(/\,$/, ''); //remove last comma
                            if(setVal){
                                queryString = queryString + "UPDATE " + tablename + " SET " + setVal + " WHERE multitenancyId = @multitenancyId and masterCode='" + dataName + "' \n";
                            }
                        }else{
                            //Check insert needed
                            logger.info("Azerbaijan master table " + tablename + " sync insert: " + dataName);
                            seqNum++;
                            let insertQuery = syncTableAPIs[s].insertQuery;
                            insertQuery = insertQuery.replace(/\{\$seqNum\}/g, seqNum);
                            insertQuery = insertQuery.replace(/\{\$mastercode\}/g, dataName);
                            insertQuery = insertQuery.replace(/\{\$([a-z0-9]+)\}/gi, function(match, g1){           
                                var AVVal = dataList[d][g1];
                                AVVal = (AVVal == true)?1:(AVVal == false)?0:AVVal;                 
                                return AVVal;
                            });                                                      
                            queryString = queryString + insertQuery + "\n";                  
                        }
                    }
                    
                    // Delete removed mastercodeList           
                    mastercodeList = mastercodeList.filter(x => !proccessedArray.includes(x));
                    if(mastercodeList.length > 0){
                        // To delete the items make deleted item to in active 
                        logger.info("Azerbaijan master table " + tablename + " making in active the following columns " + mastercodeList.join(","));
                        queryString = queryString + "UPDATE " + tablename + " SET isActive=0 WHERE multitenancyId = @multitenancyId and masterCode IN ('" + mastercodeList.join("','") + "');\n";
                    }
                    logger.info('Scheduler master data sync completed for table ' + tablename);
                    if(queryString){
                        var updaeRes = await schedularModels.excuteCustomQuery(queryString, multitenancyId, client);
                        if(!updaeRes){
                            logger.error("Azerbaijan master table " + tablename + " sync error. Query: " + queryString);
                        }
                    }
            
                }else{
                    logger.error('Scheduler master data sync: Getting information failed');
                }
            }   
        } catch (error) {
            logger.error('Scheduler master data error: ' + JSON.stringify(error));
        }        
    },
    processNotifyPayment: async function(data, client){
        // Get Multitenancy Id
        const multitenancyId = await commonModels.getMultitenancyId(client);
        // Get Schedular Configuration
        let apiDetails = await commonModels.getSchedularConfiguration("client_api_details", multitenancyId, client);
        if(apiDetails){
            apiDetails = JSON.parse(apiDetails.keyValue);            
        }else{
            logger.error('Notify Payment: API details not found for azerbijan');
            return false;
        }

        var tokenRes = await this.getAuthToken(apiDetails);
        if(!tokenRes){
            logger.error('Notify Payment: Getting authentication token API failed');
            return false;
        }

        var applicantDetails = await schedularModels.notifyPaymentApps(multitenancyId, client);
        for (const element of applicantDetails){
            if(!element.sessionID){
                logger.error("Notify Payment: Session Id not found for the application: " + element.applicationAlphId);
                continue;
            }            
            var params = {
                url: apiDetails.Base_URL + apiDetails["notify-payment"].URL,                
                method: "POST",
                headers: {
                    "content-type": "application/json",
                    "Authorization": "Bearer " +  tokenRes
                },
                body: {
                    "sessionID": element.sessionID                    
                },
                json: true
            };
        
            var applicationRes = await commonUtility.externalAPICall(params);
            logger.info("Notify Payment: response:  " + element.applicationAlphId + "; " + JSON.stringify(applicationRes));
            if(applicationRes) {
                let resOthers = JSON.parse(element.trackothers);
                resOthers.notifyPayment = applicationRes;
                resOthers.notifyPaymentTriggerCount = (!resOthers.notifyPaymentTriggerCount) ? 1 : resOthers.notifyPaymentTriggerCount + 1 ;
                resOthers = JSON.stringify(resOthers);
                let applicationObj = {
                    others: resOthers,
                    applicationAlphId: element.applicationAlphId,
                    multitenancyId,
                    userId: element.createdBy
                };
                let dbResult = await schedularModels.saveResponse(applicationObj, client);
                if (dbResult){                    
				    logger.info("Notify Payment process completed for application " + element.applicationAlphId);                    
                } else {
                    logger.error('Notify Payment process failed; response save failed.'  + element.applicationAlphId);
                }                
            }else{
                logger.info("Notify Payment failed. Request inputs:  " + element.applicationAlphId + ": " + JSON.stringify(element));
            }
        }
    }
};

const generatePDF = (html) => {
	return new Promise((resolve,reject) => {
        var options = { 
            format: 'A4', 
            border: {
                "top": "10mm",            // default is 0, units: mm, cm, in, px
                "right": "10mm",
                "bottom": "10mm",
                "left": "10mm"
            },
            childProcessOptions: {
				env: {
				  OPENSSL_CONF: '/dev/null',
				},
			  }
        };

		pdf.create(html, options).toBuffer(async function (err,buffer) {
			if(err){
				reject(err);
			}else{
				resolve(buffer);
			}
		});
	});
};
