'use strict';

const request = require('request'),
  path = require('path'),
  // fs = require('fs'),
  // encryption = require('../../../../utility/encryption'),
  config = require('../config/appconfig.json');

const postdata = {};

postdata.submit2url = (xml_data) => {
  //   //check for mfarefnumber and mfastatus
  let ministry_url = config.key_MFA_API_URL;
  let request_method_type = 'POST';
  // let pfxFilePath = path.resolve(__dirname, '../cert/' + config.key_certificate_name);

  // if(applicationObj.MFAReferenceNumber) {
  //     request_method_type = 'PUT';
  //     ministry_url = ministry_url + '/' + applicationObj.MFAReferenceNumber;
  // }
  
  return new Promise((resolve, reject) => {
    request({
      url: ministry_url,
      method: request_method_type , // Default to POST if method is not provided
      headers: {
        'Content-Type': 'application/xml',
      },
      body: xml_data,
    }, (error, response, body) => {
      if (error) {
        reject(error);
      } else {
        resolve({ response, body });
      }
    });
  });

//   return new Promise((resolve, reject) => {
//       request({
//         rejectUnauthorized: false,
//         url: ministry_url,
//         method: request_method_type,
//         headers: {
//           'content-type': 'application/xml',  // <--Very important!!!
//         },
//         agentOptions: {
//           pfx: fs.readFileSync(pfxFilePath),
//           passphrase: encryption.decrypt(config.key_CertificatePassword),
//         },
//         body: xml_data,
//         timeout :60000
//       }, function (error, response){
//         if(error) {
//           reject(error);
//         } else {
//           resolve(response);
//         }
//       })
//     })
 }

module.exports = postdata;