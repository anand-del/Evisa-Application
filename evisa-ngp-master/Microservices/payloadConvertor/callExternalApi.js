'use strict';
const request = require('request'),
  fs = require('fs'),
  config = require('./config/apiconfig.json');
 
const postdata = {};

postdata.callToExternalApi = (jsonData) => {

  let apiUrl = config.externalUatApiUrl;

  return new Promise(async(resolve, reject) => {
    await request({
        rejectUnauthorized: false,
        url: apiUrl,
        method: 'POST',
        headers: {
          'content-type': 'application/json',  // <--Very important!!!
        },
        body: jsonData,
        json: true,
          timeout :60000
      }, function (error){
        if(error) {
          reject(error);
        } else {
          resolve('resolve');
        }
      })
    })
}

module.exports = postdata;