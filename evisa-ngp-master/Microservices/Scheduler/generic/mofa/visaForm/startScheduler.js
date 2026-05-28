/**
 * Created by tejas shinde on 08/13/2018.
 */
'use strict';
const postapplicationdata = require('./postapplicantdata');
const generateHTML = require('./generatehtmlreport');
const resservice = require('../../../../utility/responseService');
const appConfig = require('../config/appconfig.json');
const sendEmail = require('./sendemail');

const startScheduler = {};

startScheduler.start = async () => {
  try {
      // resservice.logError({'message' : 'data transmission to mofa started'});
      const data = await postapplicationdata.getPostedApplicantList();
    if(data) {
      if(appConfig.key_EmailNotificationRequiredOnJobCompleted) {
        //first generateHTML
        const generatedHTML = generateHTML.getHTML(data);
        if(generatedHTML) {
          //send email
            sendEmail.jobProcessingDetails(generatedHTML).then(function(emailResult) {
              // resservice.logError({'message' : 'Result after sending email : ' + emailResult});
          })
        }
      }
    }
  } catch (error) {
    resservice.logError({'message' : 'posting applicant data failed with error : ' + error});
  }
}

module.exports = startScheduler;