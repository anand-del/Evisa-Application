/**
 * Created by tejas shinde on 08/13/2018.
 */
'use strict';
// const parseString = require('xml2js').parseString;
const convert = require('data2xml')({ 'undefined' : 'empty', 'null'  : 'closed', 'pretty' : true});
const populatevisajson = require('./populatevisajson');

const convert2xml = {};
function sanitizeObject(obj) {
    for (const key in obj) {
      if (typeof obj[key] === 'function') {
        delete obj[key];
      } else if (typeof obj[key] === 'object') {
        sanitizeObject(obj[key]);
      }
    }
  }

convert2xml.getxml = async (applicantObj,client) => {
    try {
        if(applicantObj) {
            //get converted JSON
            let convertedJson = await populatevisajson.getVisaJson(applicantObj,client);
            const sanitizedJson = convertedJson;
            sanitizeObject(sanitizedJson);
            //return generated XML;
            let convertedXML = '';
            if(convertedJson) {
                convertedXML = convert('eVisaDTO', sanitizedJson);
            }
            return convertedXML.replace(/\n/g, "");;
        }
    } catch (err) {
        return '';
    }
}
module.exports = convert2xml;