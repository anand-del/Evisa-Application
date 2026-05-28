/**
 * Created by tejas shinde on 08/10/2018.
 */
'use strict';

const parseString = require('xml2js').parseString;
const { utils } = require("../../../utility/common-utility_manager");
const seproinformation = require('../config/seprofieldinformation.json');

const utility = {};

utility.groupDocumentList = (applicantDataList) => {
      let listCount = applicantDataList.length;
      let formattedArr = [];
      for(let i = 0; i < listCount; i++) {
          let applicantObj = applicantDataList[i];
          if(formattedArr.filter(e => e.ApplicantId === applicantObj.ApplicantId).length > 0){
            let filteredObj = formattedArr.filter(e => e.ApplicantId === applicantObj.ApplicantId)[0];
            utility.getDocumentObj(filteredObj, applicantObj);
          } else {
              //create empty document list;
              applicantObj.documentList = [];
            utility.getDocumentObj(applicantObj, applicantObj);
            formattedArr.push(applicantObj);
          }
      }
      return formattedArr;
}

utility.getDocumentObj = (obj, objappend) => {
    if(obj.documentList.filter(e => e.ApplicantDocId === objappend.ApplicantDocId).length == 0) {
        obj.documentList.push({"DocumentListId" : objappend.DocumentListId, "Document": objappend.Document,
            "Extension" : objappend.Extension, "DocumentFileName" : objappend.DocumentFileName,
            "FileContent" : objappend.FileContent, "width" : objappend.Width, "height" : objappend.Height,
            "SharepointLink": objappend.SharepointLink, "ApplicantDocId" : objappend.ApplicantDocId});
    }
}

utility.getMimeType = (fileName) => {
  const extension = fileName.split('.').pop();
  let mimeType = '';
  if(extension.toLowerCase() === 'jpeg' || extension.toLowerCase() === 'jpg' || extension.toLowerCase() === 'png' ||
      extension.toLowerCase() === 'jfif') {
    mimeType = 'image/jpeg';
  }

  if(extension.toLowerCase() === 'pdf') {
    mimeType = "application/pdf";
  }

  return mimeType;
}

utility.changeFileExtension = (fileName) => {
  const extension = fileName.split('.').pop();
  if(extension.toLowerCase() === 'jpeg' || extension.toLowerCase() === 'jpg' || extension.toLowerCase() === 'png' ||
      extension.toLowerCase() === 'jfif') {
      return fileName.replace(extension, 'jpeg');
  } else {
    return fileName;
  }
}

utility.convertDate2String = (date) => {
    return utils.convertDateInUTC(date).toString().substring(0, 10);
}

utility.parseMofaRes = (response, applicantObj) => {
  let mofaRes = {};
  try {
    let responseXML = response.body;
    parseString(responseXML, function(err, result) {
      if(!err && result) {
        if(result['eVisaCRUResponse']['status'] && result['eVisaCRUResponse']['status'][0] === '0') {
          mofaRes = {'res' : 0, 'resObj' : utility.buildMofaResponseObj(result['eVisaCRUResponse']['protocolo'],
            result['eVisaCRUResponse']['status'],applicantObj, response, 'SUCCESS', '')};
        } else {
          let errorMsg = result['eVisaCRUResponse']['error'];
          mofaRes = {'res' : 1 , 'resObj' : utility.buildMofaResponseObj('','',
            applicantObj, response, 'VALIDATIONERROR', errorMsg)};
        }
      }
    })
  } catch (err) {
    mofaRes = {'res' : -1 , 'resObj' :''};
  }
  return mofaRes;
}

utility.buildMofaResponseObj = (protocolNo, status, applicantObj, response, jobStatus, errorArr) => {
  try {
    applicantObj.visaJobStatus = {
      'applicantId' : applicantObj.ApplicantId ? applicantObj.ApplicantId : '',
      'WebRefNo' : applicantObj.WebRefNo ? applicantObj.WebRefNo : '',
      'ministryAcknowlodgmenStatus': status,
      'ministryAcknowlodgmentNumber': protocolNo,
      'responseTime': utils.getCurrentDate('MM/DD/YYYY HH:mm:ss a'),
      'requestTime' : applicantObj.requestTime ? applicantObj.requestTime : '',
      'httpStatusCode' : response ? response.statusCode : '',
      'httpStatusCodeDetails' : response ? response.statusCode.toString() : jobStatus,
      'ministryServiceResponse' : response.body ? response.body : '',
      'jobStatus' : jobStatus,
      'ministryServiceError' :errorArr
    };
    return applicantObj;
  } catch(err) {
    return '';
  }
}

utility.persistVisaJobStatus = (eVisaPostedList, response, applicantObj, jobStatus) => {
  eVisaPostedList.push(utility.buildMofaResponseObj('', '', applicantObj, response, jobStatus, ''));
}

utility.getVisaUpdateObj = (visaUpdate) => {

    if(visaUpdate.visa) {
      return {
      'VisaNumber' : visaUpdate.visa.numerovisto ? visaUpdate.visa.numerovisto : '',
        'NumberOfEntries' : visaUpdate.visa.numeroentradas ? visaUpdate.visa.numeroentradas : '',
        'DateOfVisaIssue' : visaUpdate.visa.dataemissao ? utility.convertVisaDate(visaUpdate.visa.dataemissao) : '',
        'DateOfVisaExpiry' : visaUpdate.visa.datavalidade ? utility.convertVisaDate(visaUpdate.visa.datavalidade) : '',
        'TypeOfVisa' : visaUpdate.visa.tipovisto ? visaUpdate.visa.tipovisto : '',
        'VisaSticker' : visaUpdate.visa.imagem ? visaUpdate.visa.imagem : '',
        'StayDuration' : visaUpdate.visa.prazoestada ? visaUpdate.visa.prazoestada : '',
        'IssuingAuthority' : visaUpdate.visa.autoridadeemissora ? visaUpdate.visa.autoridadeemissora : '',
        'RealOuroSign' : visaUpdate.visa.simbolorealouro ? visaUpdate.visa.simbolorealouro : '',
        'RealOuroValue' : visaUpdate.visa.valorrealouro ? visaUpdate.visa.valorrealouro : '',
        'VisaTEC' : visaUpdate.visa.tec ? visaUpdate.visa.tec : '',
        'VisaMRZ' : visaUpdate.visa.mrz ? visaUpdate.visa.mrz : '',
        'strDateOfVisaIssue' : visaUpdate.visa.dataemissao ? visaUpdate.visa.dataemissao : '',
        //'strDateOfVisaExpiry' : visaUpdate.visa.datavalidade ? visaUpdate.visa.datavalidade : '',
        'Comments' : visaUpdate.reason ? visaUpdate.reason : ''
    }
  } else {
      return {
        'Comments': visaUpdate.reason ? visaUpdate.reason : ''
      }
    }
}

utility.convertVisaDate = (strVisaDate) => {
  let formatedDate = strVisaDate.substring(0,2) + '-' + strVisaDate.substring(7).substring(0,3) + '-' + strVisaDate.substring(11).substring(0,4);
  return utility.formatDate(formatedDate);
}

utility.formatDate = (date) => {
  let d = new Date(date),
    month = '' + (d.getMonth() + 1),
    day = '' + d.getDate(),
    year = d.getFullYear();

  if (month.length < 2) month = '0' + month;
  if (day.length < 2) day = '0' + day;

  return [year, month, day].join('-');
}

utility.filterResolution = (arr, criteria) => {
    return arr.filter(function(obj) {
        return Object.keys(criteria).every(function(c) {
            return obj[c] == criteria[c];
        });
    });
}

utility.getMofaResolution = (mofaResponse) => {
    try {
        let resolution = '';
        for(let i = 0; i < mofaResponse.length; i++) {
            let validationErr = mofaResponse[i];
            const resolutionObj = utility.filterResolution(seproinformation.SerproFieldInformation.Field,
                {'Name' : validationErr['field'], 'SerproError' : validationErr['message']});

            if(utils.strictCompare(i, mofaResponse.length-1)) {
                resolution = resolutionObj[0].Resolution;
            } else {
                resolution = resolutionObj[0].Resolution + ','
            }
        }

        return resolution;
    } catch (error) {
        return '';
    }
}

module.exports = utility;
