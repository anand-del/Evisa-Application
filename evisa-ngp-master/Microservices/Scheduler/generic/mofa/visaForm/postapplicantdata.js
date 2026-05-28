  /**
   * Created by tejas shinde on 08/22/2018.
   */
  'use strict';

  const utility = require('./mofautility');
  const dbQueries = require('./queries');
  const convert2xml = require('./convertjson2xml');
  const post2url = require('./postdata2url');
  const resservice = require('../../../../utility/responseService');
  const mofares = require('./persistresponse');
  const appConfig = require('../config/appconfig.json');
  const mapJuridiction = require('./mapjuridiction');
  const fs = require('fs');
  // const    = require('../../../../utility/utils');

  const postapplicantdata = {};

  postapplicantdata.getPostedApplicantList = async () => {
          let groupedApplicantDataList = [];
          let eVisaPostedList = [];
          let mofaResObj = {};
            //first get applicant data
            //get Recommended and missing documents id
            const recommendedId = await dbQueries.getStatusId(appConfig.status_Recommended);
            const missingDocId = await dbQueries.getStatusId(appConfig.stauts_MissingDocuments);// need to remove
            const data = await dbQueries.getApplicantDetails(recommendedId.recordset[0].Id, missingDocId.recordset[0].Id);

              //group applicant data
              if(data && data.recordsets[0].length > 0) {
                groupedApplicantDataList = utility.groupDocumentList(data.recordsets[0]);
              }

              //generate xml for each applicant data
              if(groupedApplicantDataList && groupedApplicantDataList.length > 0) {
                let groupedListCount = groupedApplicantDataList.length;

                  for (let i = 0; i < groupedListCount ; i++) {

                    let applicantObj = groupedApplicantDataList[i];
                    let response = '';
                    let xml_data = '';
                    try {
                      //map juridiction for each applicant
                      if(!applicantObj.MFA_JurisdictionId) {
                        applicantObj.MFA_JurisdictionId = await mapJuridiction.mapjuridiction(applicantObj);

                        if(applicantObj.MFA_JurisdictionId) {
                          //update TrnVAF juridiction id
                          const updateObj = {'JurisdictionId' : applicantObj.MFA_JurisdictionId};
                          const whereObj = [{key : 'ApplicationId' , value : applicantObj.ApplicationId}];

                          await dbQueries.updateJuridictionId(updateObj, whereObj);
                        }
                      }

                      //generate xml
                      xml_data = await convert2xml.getxml(applicantObj);

                      //now post data to specified url
                        if(xml_data) {
                            applicantObj.requestTime = utils.getCurrentDate('MM/DD/YYYY HH:mm:ss a');
                            response = await post2url.submit2url(xml_data, applicantObj);
                            if(response && response.body) {
                                //if response is success update successful posted list
                                mofaResObj = utility.parseMofaRes(response, applicantObj);

                                if(utils.strictCompare(mofaResObj.res, 0)) {
                                    eVisaPostedList.push(mofaResObj.resObj);
                                    //persist successful response
                                    mofares.updatePostedApplication(mofaResObj.resObj, true, appConfig.data_transmitted_2MOFA,
                                        'eVisa data posted to MFA Successfully');
                                    // resservice.logError({'message' : 'eVisa data posted to MFA Successfully with webRefNo :'
                                    //     + applicantObj.WebRefNo});
                                } else if(utils.strictCompare(mofaResObj.res, 1)) {
                                    eVisaPostedList.push(mofaResObj.resObj);
                                    //persist validation errors
                                    mofares.updatePostedApplication(mofaResObj.resObj, false, appConfig.data_transmission_failed,
                                       'eVisa data posted but got validation errors - ' + utility.getMofaResolution(applicantObj.visaJobStatus.ministryServiceError));
                                   /* resservice.logError({'message' : 'eVisa data posted but got validation errors with webRefNo :'
                                        + applicantObj.WebRefNo + ' with validation errors : ' + utility.getMofaResolution(applicantObj.visaJobStatus.ministryServiceError)});
  */                              } else {
                                    utility.persistVisaJobStatus(eVisaPostedList, response, applicantObj, 'INTERNALERROR');
                                    // resservice.logError({'message' : 'eVisa data parsing failed with webRefNo : ' + applicantObj.WebRefNo});
                                }
                            } else {
                                utility.persistVisaJobStatus(eVisaPostedList, response, applicantObj, 'EMPTYRES');
                                // resservice.logError({'message' : 'Empty response received and WebRefNo :' + applicantObj.WebRefNo});
                            }
                        } else {
                            utility.persistVisaJobStatus(eVisaPostedList, response, applicantObj, 'INTERNALERROR');
                            // resservice.logError({'message' : 'eVisa data parsing failed with webRefNo : ' + applicantObj.WebRefNo});
                        }
                    } catch (error) {
                      utility.persistVisaJobStatus(eVisaPostedList, response, applicantObj, 'INTERNALERROR');
                      resservice.logError({'message' : 'eVisa posting data failed : ' + error + ' and WebRefNo :' + applicantObj .WebRefNo});
                      continue;
                    }
                  }
                return eVisaPostedList;
              } else {
                  resservice.logError({'message' : 'No data found to push to mofa'});
              }

  }

  module.exports = postapplicantdata;

