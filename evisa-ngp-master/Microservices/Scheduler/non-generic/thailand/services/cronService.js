const schedularModels = require("../models");
const uploadFTP = require("./uploadToFTP");
const commonModels = require("../../../commonModels");
const emailService = require("../../../commonModels/emailService");
const { commonUtility, encryption, logger} = require("../../../utility");
const config = require("../../../configuration/configuration")();
const transform = require('sharp');
const path = require('path');
const fs = require('fs');
let stringBuilder = require('string-builder');

const getMonth =  (month) =>{
  return ("0" + (month + 1)).slice(-2);
};
const getDate =  (month) =>{
  return ("0" + (month)).slice(-2);
};
const get2Digit = (val)=>{
  return ("0" + (val)).slice(-2)
};


module.exports.dataTransmittedToCDG = async (data, client) => {  
  logger.info("data transmission to CDG started");
    // Get Multitenancy Id	
    const multitenancyId = await commonModels.getMultitenancyId(client);	
    //get applications
    const applicationsData = await schedularModels.getApplications(config.schedulars.status.RECOMMENDED, config.schedulars.status.MISSING_DOCUMENT, multitenancyId, client);    
    if (applicationsData && applicationsData.length > 0) {
        let evoaPostedList = [];
        let ListCount = applicationsData.length;

        for (let index = 0; index < ListCount; index++) {

            let applicantObj = applicationsData[index];
            
            const applicationAlphId = applicantObj.applicationNumId;
            const webRefNo = applicantObj.webRefNo;
            const requestTime = commonUtility.getCurrentDate("MM/DD/YYYY HH:mm:ss a");      
            let statusCode = "";
            let jobStatus = "";
            let ministryServiceError = "";

            try {
                //generat JSON
                const JSON_DATA = await populateEvoaJson(applicantObj, multitenancyId, client);                
                //send data to CDG                
                const cdgResponse = await commonUtility.submit2url(JSON_DATA);                
                if (cdgResponse && cdgResponse.body) {
                    //parse cdg response
                    let responseObj = JSON.parse(cdgResponse.body);
                    if(responseObj.IsSuccess) {    
                        //update status
                        const getStatusDetails = await commonModels.getStatusDetails([config.schedulars.status.DATA_TRANSMITTED_TO_MOFA], multitenancyId, client);	
                        schedularModels.updateStatus(getStatusDetails[0].statusId, applicantObj.applicationAlphId, multitenancyId, client);	

                        //insert into TrnVisaStatus Table
                        schedularModels.insertVisaStatus(applicantObj.applicationNumId);

                        //insert into application History
                        schedularModels.insertApplicationHistory(applicantObj.applicationNumId, getStatusDetails[0].statusId, "eVOAScheduler", "EVOA data posted Successfully");

                         
                        statusCode = cdgResponse.statusCode ? cdgResponse.statusCode : "",
                        jobStatus = "SUCCESS",
                        ministryServiceError = "",
                        
                        evoaPostedList.push(schedularModels.getCDGResponseObj({applicationAlphId, webRefNo, requestTime, statusCode, jobStatus, ministryServiceError}));
                        logger.info("EVOA data posted successfully for webRefNo - " + webRefNo);
                        
                     } else {
                        const getStatusDetails = await commonModels.getStatusDetails([config.schedulars.status.DATA_TRANSMITTED_TO_MOFA_FAILED], multitenancyId, client);	
                        schedularModels.updateStatus(getStatusDetails[0].statusId, applicantObj.applicationAlphId, multitenancyId, client);	

                        //insert into application History
                        schedularModels.insertApplicationHistory(applicantObj.applicationNumId, getStatusDetails[0].statusId, "eVOAScheduler", "EVOA data posted but got validation errors - " + responseObj.ErrorDesc);

                                          
                        statusCode = cdgResponse.statusCode ? cdgResponse.statusCode : "",
                        jobStatus = "VALIDATIONERROR",
                        ministryServiceError = responseObj.ErrorDesc,
                        
                        evoaPostedList.push(schedularModels.getCDGResponseObj({applicationAlphId, webRefNo, requestTime, statusCode, jobStatus, ministryServiceError}));
                        logger.info("EVOA data posted but got validation errors for webRefNo - " + webRefNo);
                     }
                } else {
                    //no response from cdg
                    
                    statusCode = cdgResponse.statusCode ? cdgResponse.statusCode : "",
                    jobStatus = "INTERNALERROR",
                    ministryServiceError = "",
                    
                    evoaPostedList.push(schedularModels.getCDGResponseObj({applicationAlphId, webRefNo, requestTime, statusCode, jobStatus, ministryServiceError}));
                    logger.error("EVOA data posting failed for webRefNo - " + webRefNo);
                }
            } catch(err) {
                                        
                statusCode = "",
                jobStatus = "INTERNALERROR",
                ministryServiceError = err,
                
                evoaPostedList.push(schedularModels.getCDGResponseObj({applicationAlphId, webRefNo, requestTime, statusCode, jobStatus, ministryServiceError}));
                logger.error("EVOA data posting failed with error - " + err);
                continue;
            }
        }
                
        //send email
        const generatedHTML = getHTML(evoaPostedList);
        const addOnsTemplateBindingData = {'table': generatedHTML};
        emailService.sendEmail(config.email.emailTemplates.OFFLINE_EVISASCHEDULER_JOBSTATUS, {}, 
            addOnsTemplateBindingData, multitenancyId, client);
    }    
}   

module.exports.createFileAndSendToBank = async (data, client) => {
  try {
    logger.info("IN KTB Scheduler"+JSON.stringify(data));
    let transmittedData = await schedularModels.getDataTrasmittedToEvoa(client);
logger.info(JSON.stringify(transmittedData));
    if ( transmittedData && transmittedData.length > 0 ) { 
        let  batchNumber = await schedularModels.getBatchNumber(client);
        const date = new Date();
        let expectedBatchNumber = getDate(date.getDate())+getMonth(date.getMonth())+date.getFullYear();
        if ( batchNumber.length > 0 && batchNumber[0]['BatchNumber'] ){
          let prevBatchNumber = batchNumber[0]['BatchNumber'];
          if ( !!commonUtility.strictCompare(prevBatchNumber.substring(0,8),expectedBatchNumber) ){
              let batchCycle = prevBatchNumber.substring(8);
              batchCycle = get2Digit(parseInt(batchCycle)+1);
              batchNumber = prevBatchNumber.substring(0,8)+batchCycle;
          } else {
              batchNumber = expectedBatchNumber + '01';
          };
          await schedularModels.addBatchNumber(client, batchNumber);
        } else {
            batchNumber = getDate(date.getDate()) + getMonth(date.getMonth()) + date.getFullYear() + '01';
            await schedularModels.addBatchNumber(client, batchNumber);
        }
        const dateOfFile = date.getFullYear() + '-'+getMonth(date.getMonth()) + '-'+getDate(date.getDate()) + ' ' +
            get2Digit(date.getHours()) + ':' + get2Digit(date.getMinutes()) + ':' + get2Digit(date.getSeconds());
        const FileUploadDirectory = config.ktb.KTB_UPLOAD_DIRECTORY_PREFIX;//+"/"+date.getFullYear()+"/"+date.getMonth()+"/"+date.getDay();
        
        const KTBFileName = config.ktb.BANKFILE_STANDARD + date.getFullYear() + getMonth(date.getMonth()) + getDate(date.getDate()) + '_'+get2Digit(date.getHours()) + get2Digit(date.getMinutes());
        let Total = 0, Applicant = 0;
        transmittedData = transmittedData.map(record =>{
            record.GivenName = encryption.decrypt(record.GivenName, config.PI_SALT);
            record.SurName = encryption.decrypt(record.SurName, config.PI_SALT);
            record.MiddleName = record.MiddleName ? encryption.decrypt(record.MiddleName, config.PI_SALT) : '';
            record.PassportNumber = encryption.decrypt(record.PassportNumber, config.PI_SALT);
            record.amount = record.VisaFee;
            record.amount = record.amount.toString()+'00';
            Total = Total + record.VisaFee;
            Applicant = Applicant + 1;
            record.ArrivalDate = record.ArrivalDate.getFullYear() + '-' + getMonth(record.ArrivalDate.getMonth()) + '-' +
                getDate(record.ArrivalDate.getDate());
            return record;
        });

        let BANKFile = "";
        Total = Total.toString() + '00';
        BANKFile = dateOfFile + '|' + Applicant + '|' + Total + "\r\n";//File Header Record
        for (let i=0; i < transmittedData.length; i++) {
            BANKFile += 
                transmittedData[i].ApplicationNumber+'|'+
                transmittedData[i].Nationality+'|'+
                transmittedData[i].Salutation+'|'+
                transmittedData[i].GivenName+'|'+
                transmittedData[i].MiddleName+'|'+
                transmittedData[i].SurName+'|'+
                transmittedData[i].ArrivalAirport +'|'+
                transmittedData[i].amount+'|'+
                transmittedData[i].WebRefNo+'|'+
                transmittedData[i].PassportNumber+'|'+
                config.ktb.BANK_FILE_SEND_STATUS+'|'+
                '|'+
                transmittedData[i].ArrivalDate+
                "\r\n";
        }

        //fs.writeFileSync(KTBFileName + '.txt', BANKFile);

        let SwitchFile = "";
        SwitchFile += 'UPLD_SERVICE_NAME=' + config.ktb.UPLD_SERVICE_NAME + '\r\n';
        SwitchFile += 'UPLD_COMP_ID=' + config.ktb.UPLD_COMP_ID + '\r\n';
        SwitchFile += 'UPLD_USER_NAME=' + config.ktb.UPLD_USER_NAME + '\r\n';
        SwitchFile += 'UPLD_NTFD_EMAIL=' + config.ktb.UPLD_NTFD_EMAIL + '\r\n';
        SwitchFile += 'UPLD_NTFD_SMS=' + config.ktb.UPLD_NTFD_SMS + '\r\n';
        SwitchFile += 'UPLD_ENCRYPT=' + config.ktb.UPLD_ENCRYPT + '\r\n';
        SwitchFile += 'FILE_NAME=' + KTBFileName + '.txt';

        //fs.writeFileSync("SW_" + KTBFileName + '.txt', SwitchFile);
        
        // Write switch file code ends here
        // Call to Upload File to SFTP
        uploadFTP.checkDirectory(FileUploadDirectory, Buffer.from(BANKFile), Buffer.from(SwitchFile), KTBFileName, batchNumber, transmittedData, client);

    } else {
      logger.error("KTB data not found");  
    }
  } catch (err) {
    logger.error("KTB send Error: " + err.stack);
  }
}

const populateEvoaJson = async (applicationObj, multitenancyId, client) => {
    try {
        let evoaJSON = {};
        evoaJSON.SendDateTime = commonUtility.getCurrentDate('YYYY-MM-DD HH:mm:ss').replace(/-/g,'').replace(/:/g, '').replace(/ /g,''); //change format
        evoaJSON.TOKEN = applicationObj.webRefNo;
        evoaJSON.eVOARequest = applicationObj.IsPriority ? 'U' : 'N';
        evoaJSON.eVOARPT = applicationObj.InwardNo;
        evoaJSON.SUFFIX = applicationObj.Salutation;
        evoaJSON.EFIRSTNM = applicationObj.GivenName ? encryption.decrypt(applicationObj.GivenName) : '';
        evoaJSON.EMIDDLENM = applicationObj.MiddleName ? encryption.decrypt(applicationObj.MiddleName) : '';
        evoaJSON.EFAMILYNM = applicationObj.SurName ? encryption.decrypt(applicationObj.SurName) : '';
        evoaJSON.DOB = applicationObj.DateOfBirth ? commonUtility.convertDate2Str(applicationObj.DateOfBirth) : '';
        evoaJSON.GENDER = applicationObj.NonMinorGender;
        evoaJSON.NATIONALITY = applicationObj.NationalityMFAKey;

        evoaJSON.PASSPORTNO = applicationObj.PassportNumber ? encryption.decrypt(applicationObj.PassportNumber) : '';
        evoaJSON.PASSPORT_ISSUEDATE = applicationObj.IssueDate ? commonUtility.convertDate2Str(applicationObj.IssueDate) : '';
        evoaJSON.PASSPORT_EXPDATE = applicationObj.ExpiryDate ? commonUtility.convertDate2Str(applicationObj.ExpiryDate) : '';
        evoaJSON.PASSPORT_PLACE = applicationObj.PlaceOfIssue;
        evoaJSON.ARRIVAL_DATE = applicationObj.ArrivalDate ? commonUtility.convertDate2Str(applicationObj.ArrivalDate) : '';
        evoaJSON.FLIGHT_NO = applicationObj.ArrivalFlightNumber;

        evoaJSON.OCCUPATION = applicationObj.OccupationMFAKey;
        evoaJSON.PERMANENTADDR = applicationObj.PermanentAddress ? applicationObj.PermanentAddress : '';
        evoaJSON.ADDR_NAME = applicationObj.AccommodationOrOwnerName;
        evoaJSON.ADDR_NO = applicationObj.StreetAddress ? applicationObj.StreetAddress : '';
     
        evoaJSON.PROVINCE = applicationObj.CityMFAKey;
        evoaJSON.AMPUR = applicationObj.DistrictMFAKey;
        evoaJSON.TAMBON = applicationObj.SubDistrictMFAKey;
        evoaJSON.POSTCODE = applicationObj.PinCode;
        evoaJSON.THAIREF = applicationObj.ReferenceDetails ? applicationObj.ReferenceDetails : '';

        //get document list
        const documentList = await schedularModels.getDocuments(applicationObj.applicationAlphId, multitenancyId, client);                

        //passport cover page
        evoaJSON.PASS_COVER_PAGE = await getResizedImg(getDocumentByType(documentList, "passportCoverPage"));
        //passport bio page
        evoaJSON.PASS_BIO_PAGE = await getResizedImg(getDocumentByType(documentList, "passportBioPage"));
        //photo
        evoaJSON.PHOTO = await getResizedImg(getDocumentByType(documentList, "photo"));
        //AF_TICKET
        evoaJSON.AF_TICKET = await getResizedImg(getDocumentByType(documentList, "arrivalFlightTicket"));
        //DF_TICKET
        evoaJSON.DF_TICKET = await getResizedImg(getDocumentByType(documentList, "departureFlightTicket"));
        //ACCOM
        evoaJSON.ACCOM = await getResizedImg(getDocumentByType(documentList, "accomodation"));
        //ADDITIONAL_DOC1
        evoaJSON.ADDITIONAL_DOC1 = await getResizedImg(getDocumentByType(documentList, "additionalDocument-1"));
        //ADDITIONAL_DOC2
        evoaJSON.ADDITIONAL_DOC2 = await getResizedImg(getDocumentByType(documentList, "additionalDocument-2"));

        evoaJSON.APPLY_DATE = applicationObj.TransactionDate ? commonUtility.convertDate2Str(applicationObj.TransactionDate) : '';
        evoaJSON.DEST_PORT = applicationObj.ArrivalAirportMFAKey;
        evoaJSON.CHILDSAMEPASS = applicationObj.IsMinorTravelingOnSamePassport ? "Y" : "N";
        evoaJSON.CHILDEFIRSTNM = applicationObj.MinorGivenName ? applicationObj.MinorGivenName : '';
        evoaJSON.CHILDEMIDDLENM = '';
        evoaJSON.CHILDEFAMILYNM = applicationObj.MinorFamilyName ? applicationObj.MinorFamilyName : '';
        evoaJSON.CHILDDOB = applicationObj.MinorDateOfBirth ? commonUtility.convertDate2Str(applicationObj.MinorDateOfBirth) : '';
        evoaJSON.CHILDGENDER = applicationObj.MinorGender ? applicationObj.MinorGender : '';
        evoaJSON.CHILDPBIRTH = applicationObj.MinorPlaceOfBirth ? applicationObj.MinorPlaceOfBirth : '';
        evoaJSON.LENGTHSTAY = parseInt(applicationObj.LengthOfStay);
        evoaJSON.PERMANENTCITY = applicationObj.StateOrCityName ? applicationObj.StateOrCityName : '';
        evoaJSON.TELEPHONE = applicationObj.Mobile;
        evoaJSON.EMAIL = applicationObj.Email;
        evoaJSON.OUTFLIGHT_NO = applicationObj.DepartureFlightNumber;
        evoaJSON.TYPEFLIGHT = applicationObj.FlightType;
        evoaJSON.FIRSTTRIP = applicationObj.FirstTimeTraveller ? "Y" : "N";
        evoaJSON.TOURGROUP = applicationObj.CategoryId ? "Y" : "N";
        evoaJSON.ACCOMTYPE = applicationObj.PlaceOfStay;
        evoaJSON.PURPOSEVISIT = applicationObj.PurposeOfVisit;
        evoaJSON.YEARINCOME = applicationObj.YearlyIncome;
        evoaJSON.NEXTCITY = applicationObj.NextCity;
        evoaJSON.RESCOUNTRY = applicationObj.Residency;
        evoaJSON.COUNTRYBOARD = applicationObj.BoardedCountry;
        evoaJSON.DEPARTURE_DATE = applicationObj.DepartureDate ? commonUtility.convertDate2Str(applicationObj.DepartureDate) : '';
        evoaJSON.ARRIVAL_HOUR = applicationObj.ArrivalTime ? applicationObj.ArrivalTime.split(':')[0] : '';
        evoaJSON.ARRIVAL_MINUTE = applicationObj.ArrivalTime ? applicationObj.ArrivalTime.split(':')[1] : '';
        evoaJSON.DEPARTURE_HOUR = applicationObj.DepartureTime ? applicationObj.DepartureTime.split(':')[0] : '';
        evoaJSON.DEPARTURE_MINUTE = applicationObj.DepartureTime ? applicationObj.DepartureTime.split(':')[1] : '';

        return evoaJSON;
    } catch (err) {        
        console.log(err) //eslint-disable-line
        return null;
    }    
}

const getResizedImg = async (document) => {

    let RESIZED_BASE64_STRING = '';
    try {
        if(document) {          
            //get kb size from bytes
            const fileSize = bytesTokb(document.DocSize);
            let buffer = new Buffer.from(document.FileContent);
            if(fileSize > 100 && !commonUtility.strictCompare(document.MimeType,'application/pdf')) {              
                //resize image as per specified 7:9 ratio
                const newImage_width = 413;
                const newImage_height = 531;
  
                const data = await transformImage(buffer, newImage_width , newImage_height);
                RESIZED_BASE64_STRING = 'data:' + document.MimeType + ';base64,' + data.toString('base64');
            } else {              
              if(document.TaigerKeyvalue && document.CompressedFile && document.DocumentListId.toString() !== '2' && fileSize > 100) {                
                  buffer = new Buffer.from(document.CompressedFile);
                  RESIZED_BASE64_STRING = 'data:' + document.MimeType + ';base64,' + buffer.toString('base64');    
              } else {                
                  RESIZED_BASE64_STRING = 'data:' + document.MimeType + ';base64,' + buffer.toString('base64');    
              }              
            }
        }
    } catch (err) {
      RESIZED_BASE64_STRING = '';
    }
    return RESIZED_BASE64_STRING;
}

const bytesTokb = (bytes) => {
    return (bytes / 1024).toFixed(3);
};

const transformImage = (buffer, width, heigth) => {
  return transform(buffer).resize(width, heigth)
    .toBuffer()
    .then((data) => {
      return data;
    });
};

const getDocumentByType = (documentList, type) => {
    if(documentList.filter(e => e.logicalName === type).length > 0) {
        return documentList.filter(e => e.logicalName === type)[0];
    } else {
        return '';
    }
}

const getHTML = (eVisaPostedList) => {
    try {
      let strBuilder = new stringBuilder();
      if(eVisaPostedList && eVisaPostedList.length > 0) {
        //first get status count
        let statusCount = getStatusCount(eVisaPostedList);
        //draw first table of status count
        if (statusCount && statusCount.length > 0) {
          strBuilder.appendLine('<html>');
          strBuilder.appendLine('<head>');
          strBuilder.appendLine('</head>');
          strBuilder.appendLine('<body>');
          strBuilder.appendLine('<br />');
          strBuilder.appendLine('<table border=\'1\' cellpadding=\'0\' cellspacing=\'0\' >');
          strBuilder.appendLine('<thead style=\'background: #003762;\'>');
          strBuilder.appendLine('<tr>');
          strBuilder.appendLine('<th style=\'font-size: 14px;padding:1%;min-width:5%;background: #003762;color:white;font-family: Tahoma, Geneva, sans-serif\'><b>Scheduler Status</b></th>');
  
          for(let i = 0; i< statusCount.length; i++) {
            if(statusCount[i].status) {
              statusCount[i].status = getJobStatusString(statusCount[i].status);
            } else {
              statusCount[i].status = '';
            }
  
            strBuilder.appendLine('<th style=\'font-size: 14px;padding:1%;min-width:5%;background: #003762;color:white;font-family: Tahoma, Geneva, sans-serif\'><b>' + statusCount[i].status + '</b></th>');
          }
          strBuilder.appendLine('<th style=\'font-size: 14px;padding:1%;min-width:5%;background: #003762;color:white;font-family: Tahoma, Geneva, sans-serif\'><b>Total Count</b></th>');
          strBuilder.appendLine('</tr>');
          strBuilder.appendLine('</thead>');
          strBuilder.appendLine('<tbody>');
          strBuilder.appendLine('<tr>');
          strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:5%;font-family: Tahoma, Geneva, sans-serif\'><b>Count</b></td>');
          for (let j = 0; j < statusCount.length; j++) {
            strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:5%;font-family: Tahoma, Geneva, sans-serif\'><b>' + statusCount[j].count + '</b></td>');
          }
          strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:5%;font-family: Tahoma, Geneva, sans-serif\'><b>' + statusCount.map(item => item.count).reduce((prev, next) => prev + next) + '</b></td>');
          strBuilder.appendLine('</tr>');
          strBuilder.appendLine('</tbody>');
          strBuilder.appendLine('</table>');
          strBuilder.appendLine('<br />');
        }
  
        //get validation error list
        const validationErrorList = eVisaPostedList.filter(e => e.jobStatus === 'VALIDATIONERROR');
  
        if(validationErrorList && validationErrorList.length > 0) {
          //second table for validation errors
          strBuilder.appendLine('<br />');
          strBuilder.appendLine('<table border=\'1\' cellpadding=\'0\' cellspacing=\'0\' style=\'width:100%\' >');
          strBuilder.appendLine('<thead style=\'background: #003762;\'>');
          strBuilder.appendLine('<tr>');
          strBuilder.appendLine('<th style=\'font-size: 14px;padding:5px;min-width:2%;background: #003762;color:white;font-family: Tahoma, Geneva, sans-serif\'><b>Sr.No</b></th>');
          strBuilder.appendLine('<th style=\'font-size: 14px;padding:5px;min-width:5%;background: #003762;color:white;font-family: Tahoma, Geneva, sans-serif\'><b>WebReferenNo</b></th>');
          strBuilder.appendLine('<th style=\'font-size: 14px;padding:5px;min-width:93%;background: #003762;color:white;font-family: Tahoma, Geneva, sans-serif\'><b>Resolutions</b></th>');
          strBuilder.appendLine('</tr>');
          strBuilder.appendLine('</thead>');
          strBuilder.appendLine('<tbody>');
  
          for(let k = 0; k < validationErrorList.length; k++) {
            strBuilder.appendLine('<tr>');
            strBuilder.appendLine('<td style=\'font-size: 14px;padding:5px;min-width:2%;font-family: Tahoma, Geneva, sans-serif\'><b>' +  (k +1)  +'</b></td>');
            strBuilder.appendLine('<td style=\'font-size: 14px;padding:5px;min-width:5%;font-family: Tahoma, Geneva, sans-serif\'>' + validationErrorList[k].visaJobStatus.WebRefNo + '</td>');
            strBuilder.appendLine('<td style=\'font-size: 14px;padding:5px;min-width:93%;font-family: Tahoma, Geneva, sans-serif\'>');
            strBuilder.appendLine('<ul>');
            if(validationErrorList[k].ministryServiceError) {
                try {
                  strBuilder.appendLine('<li>' + validationErrorList[k].ministryServiceError + '</li>');
                } catch (err) {
                  strBuilder.appendLine('<li>' + 'Error occured while parsing the auto resolution.' + '</li>');
                  strBuilder.appendLine('<li>' + 'Error Deails--> ' + err.toString() + '</li>');
                }
            }
  
            strBuilder.appendLine('<li>Please check with support team on this issue</li>');
            strBuilder.appendLine('</ul>');
            strBuilder.appendLine('</td>');
            strBuilder.appendLine('</tr>');
          }
  
          strBuilder.appendLine('</tbody>');
          strBuilder.appendLine('</table>');
          strBuilder.appendLine('<br />');
          strBuilder.appendLine('<br />');
        }
  
  
        //third table for detailed response
        strBuilder.appendLine('<div style=\' width: 100%; border: 1px solid #c6dce6;font-family: Tahoma, Geneva, sans-serif;\'>');
        strBuilder.appendLine('<table border=\'1\' cellpadding=\'0\' cellspacing=\'0\' >');
        strBuilder.appendLine('<thead style=\'background: #003762;\'>');
        strBuilder.appendLine('<tr>');
        strBuilder.appendLine('<th style=\'font-size: 14px;padding:1%;min-width:5%;background: #003762;color:white;font-family: Tahoma, Geneva, sans-serif\'><b>Sr.No</b></th>');
        strBuilder.appendLine('<th style=\'font-size: 14px;padding:1%;min-width:8%;background: #003762;color:white;font-family: Tahoma, Geneva, sans-serif\'><b>WebRefNo</b></th>');
        strBuilder.appendLine('<th style=\'font-size: 14px;padding:1%;min-width:5%;background: #003762;color: white;font-family: Tahoma, Geneva, sans-serif\'><b>HTTP Status Code</b></th>');
        strBuilder.appendLine('<th style=\'font-size: 14px;padding:1%;min-width:10%;background: #003762;color: white;font-family: Tahoma, Geneva, sans-serif\'><b>HTTP Status Code Details</b></th>');
        strBuilder.appendLine('<th style=\'font-size: 14px;padding:1%;min-width:10%;background: #003762;color: white;font-family: Tahoma, Geneva, sans-serif\'><b>Scheduler Status</b></th>');
        strBuilder.appendLine('<th style=\'font-size: 14px;padding:1%;min-width:7%;background: #003762;color: white;font-family: Tahoma, Geneva, sans-serif\'><b>Request Time</b></th>');
        strBuilder.appendLine('<th style=\'font-size: 14px;padding:1%;min-width:7%;background: #003762;color: white;font-family: Tahoma, Geneva, sans-serif\'><b>Response Time</b></th>');
        strBuilder.appendLine('<th style=\'font-size: 14px;padding:1%;min-width:65%;background: #003762;color: white;font-family: Tahoma, Geneva, sans-serif\'><b>Ministry Service Response</b></th>');
        strBuilder.appendLine('</tr>');
        strBuilder.appendLine('</thead>');
        strBuilder.appendLine('<tbody>');
  
        for(let n = 0; n < eVisaPostedList.length; n++) {
          let statusStr = getJobStatusString(eVisaPostedList[n].jobStatus);
          strBuilder.appendLine('<tr>');
          strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:5%;font-family: Tahoma, Geneva, sans-serif\'><b>' + (n + 1) + '</b></td>');
          strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:8%;font-family: Tahoma, Geneva, sans-serif\'><b>' + eVisaPostedList[n].WebRefNo + '</b></td>');
          strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:5%;font-family: Tahoma, Geneva, sans-serif\'>' + eVisaPostedList[n].httpStatusCode + '</td>');
          strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:10%;font-family: Tahoma, Geneva, sans-serif\'>' + eVisaPostedList[n].jobStatus + '</td>');
          strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:10%;font-family: Tahoma, Geneva, sans-serif\'>' + statusStr + '</td>');
          strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:7%;font-family: Tahoma, Geneva, sans-serif\'>' + eVisaPostedList[n].requestTime + '</td>');
          strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:7%;font-family: Tahoma, Geneva, sans-serif\'>' + eVisaPostedList[n].responseTime + '</td>');
          strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:65%;font-family: Tahoma, Geneva, sans-serif\'>' + eVisaPostedList[n].ministryServiceError + '</td>');
          strBuilder.appendLine('</tr>');
        }
        strBuilder.appendLine('</tbody>');
        strBuilder.appendLine('</table>');
        strBuilder.appendLine('</div>');
        strBuilder.appendLine('</body>');
        strBuilder.appendLine('</html>');
      }
      return strBuilder.toString();
    } catch (err) {        
      return '';
    }
}

const getStatusCount = (eVisaPostedList) => {
    let counts = eVisaPostedList.reduce ((p, c) => {        
        var status = c.jobStatus;
        if(!p.hasOwnProperty(status)) {
          p[status] = 0;
        }
      p[status]++;
      return p;
    }, {});

  let countsExtended = Object.keys(counts).map(k => {
    return {status: k, count: counts[k]}; });

  return countsExtended;
}

const getJobStatusString = (status) => {
    switch (status) {
      case 'SUCCESS' : return  'Data Transmitted To EVOA Successfully'; break;
      case 'VALIDATIONERROR' : return 'Validation/Operational Error'; break;
      case 'BADREQUEST' : return 'Technical Error'; break;
      case 'INTERNALERROR' : return 'Technical Error'; break;
      case 'EMPTYRES' : return 'Forbidden'; break;
      default : return '';
    }
}
