const schedularModels = require("../models");
const commonModels = require("../../../commonModels");
const moment = require("moment");
let Client = require('ssh2-sftp-client');
const { logger, encryption } = require("../../../utility")
const decryptColumnArr = ["FirstName", "LastName", "MiddleName", "PassportNo"];
const config = require("../../../configuration/configuration")();

module.exports = {
    BMCSAPPUpload: async function(data, client) {
        try {
            logger.info("STEP 1: BMCS_APP ftp file upload started on " + new Date().toString());
            // Get Multitenancy Id
            const multitenancyId = await commonModels.getMultitenancyId(client);        
            // Get BMCS File Format
            let bmcsFormatConfig = await commonModels.getSchedularConfiguration("BMCS_APP_FORMAT", multitenancyId, client);            
            const spInputDate = {
                multitenancyId,
                client,
                currentDate: new Date()
            };

            if (!bmcsFormatConfig && !bmcsFormatConfig.keyValue) {
                logger.error("STEP 1 ERROR: BMCS config not found");
            } else {
                bmcsFormatConfig = JSON.parse(bmcsFormatConfig.keyValue);
            }

            // Collect the application details
            let applicationDetails = await schedularModels.collectAppDetails(spInputDate);

            const configKeys = Object.keys(bmcsFormatConfig);
            if(applicationDetails && applicationDetails.length > 0) {
                for (let a=0; a<applicationDetails.length; a++) {
                    let appDetails = applicationDetails[a];
                    appDetails.CurrentTime = moment().format("HHmmss");
                    appDetails.lineBreak = "\n";
                    logger.info("STEP 2: Processing application for " + appDetails.applicationAlphId);
                    for (let f=0; f<configKeys.length; f++) {
                        let processName = configKeys[f];
                        let configObj = bmcsFormatConfig[processName];
                        if (configObj.template) {
                            
                            logger.info("STEP 3: Building the " + processName + " file using template for " + appDetails.applicationAlphId);                            
                            let fileValue = processTemplate(configObj.template, appDetails, configObj);
                            let fileName = processTemplate(configObj.fileName, appDetails, "");
                            logger.info("STEP 4: " + processName + " FTP Upload started for " + appDetails.applicationAlphId);
                            fileName  = fileName + configObj.fileExt;                            
                            
                            await ftpUploadFile({
                                processName: processName,
                                fileBuffer: Buffer.from(fileValue),
                                remotePath: configObj.remotePath + fileName
                            }, Object.assign({}, configObj.ftp.config));

                            logger.info("STEP 5: " + processName + " updating status in track table " + appDetails.applicationAlphId);
                            let resOthers = JSON.parse(appDetails.trackothers);
                            resOthers[processName + "Upload"] = "success";
                            resOthers = JSON.stringify(resOthers);
                            appDetails.trackothers = resOthers;
                            let applicationObj = {
                                others: resOthers,
                                applicationAlphId: appDetails.applicationAlphId,
                                multitenancyId
                            };
                            let dbResult = await schedularModels.updateTrackStatus(applicationObj, client);
                            if (dbResult){
                                logger.info("STEP 6: " + processName + " Updating track table success for " + appDetails.applicationAlphId);
                            }

                            let ftpTableResult = await schedularModels.insertIntoFTPTable({
                                applicationNumId : appDetails.applicationNumId,
                                fileName: fileName,
                                fileContent: fileValue
                            }, client);
                            
                            if (ftpTableResult){
                                logger.info("STEP 7: " + processName + " Updating FTP table success for " + appDetails.applicationAlphId);
                            }

                        } else {
                            logger.error("STEP 3 ERROR: Template not found in config to upload");
                        }
                    }
                }
            } else {
                logger.info("Applications not found to upload");
            }
        } catch (err) {
            logger.error("BMCS upload file process failed: " + err.stack + "\n" + err.message );
        }
    }
}

/**
 * Process the config template and create a text file value
 * @param {*} template file template
 * @param {*} inputObj applicant details
 * @param {*} configObj config 
 * @returns return text
 */
const processTemplate = function (template, inputObj, configObj) {
    let tempKeys = template.split('|');
    tempKeys = tempKeys.map((x) => {
        let fieldValue = inputObj[x] || ((x.match(/\\n/gi)) ? x : '');
        fieldValue = (decryptColumnArr.indexOf(x) >= 0 && fieldValue) ? encryption.decrypt(fieldValue, config.PI_SALT):fieldValue;
        if (x.match(/date/ig) && fieldValue && configObj) {
            fieldValue = moment(fieldValue).format(configObj.dateFormat);
        }
        if (configObj && configObj.spaceJustify && configObj.spaceJustify[x]) {
            fieldValue = justifiedValue(fieldValue, configObj.spaceJustify[x]);
        }
        return fieldValue || ''
    });
    const delimiter = (configObj && configObj.delimiter) ? configObj.delimiter : "";
    let returnValue = tempKeys.join(delimiter);
    return returnValue;
}

/**
 * justify the space based on the config
 * @param {*} valueString String
 * @param {*} configObj config details
 * @returns return text
 */
const justifiedValue = function(valueString, configObj) {    
    let spaceAmout = 0;
    if (valueString != undefined && valueString != null && configObj.right) {
        spaceAmout = configObj.right - valueString.length;
        valueString = (spaceAmout > 0) ? valueString + " ".repeat(spaceAmout) : valueString;
    }
    if (valueString != undefined && valueString != null && configObj.left) {
        spaceAmout = configObj.left - valueString.length;
        valueString = (spaceAmout > 0) ? " ".repeat(spaceAmout) + valueString : valueString;
    }
    return valueString;
}

/**
 * Upload file to ftp
 * @param {*} uploadFilesObj upload details with buffer and remote path 
 * @param {*} config ftp connection config 
 */
const ftpUploadFile = async function (uploadFilesObj, config) {
	let sftp = new Client();
	const processName = uploadFilesObj.processName.toUpperCase();  
    logger.info('Uploading file for ' + processName);
    config.password = (config.password) ? encryption.decrypt(config.password, config.PI_SALT): "";
	await sftp.connect(config);    
    await sftp.put(uploadFilesObj.fileBuffer, uploadFilesObj.remotePath);
    logger.info(processName + ' File uploaded successfully : ' + uploadFilesObj.remotePath);
    sftp.end();
}