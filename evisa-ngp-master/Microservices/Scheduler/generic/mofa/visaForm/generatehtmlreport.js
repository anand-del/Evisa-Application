/**
 * Created by tejas shinde on 08/21/2018.
 */
'use strict';
const seproinformation = require('../config/seprofieldinformation.json');
const utility = require('./mofautility');
let stringBuilder = require('string-builder');

const generateHTMLReport = {};

generateHTMLReport.getStatusCount = (eVisaPostedList) => {
    let counts = eVisaPostedList.reduce ((p, c) => {
        var status = c.visaJobStatus.jobStatus;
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

generateHTMLReport.getJobStatusString = (status) => {
    switch (status) {
      case 'SUCCESS' : return  'Data Transmitted To MOFA Successfully'; break;
      case 'VALIDATIONERROR' : return 'Validation/Operational Error'; break;
      case 'BADREQUEST' : return 'Technical Error'; break;
      case 'INTERNALERROR' : return 'Technical Error'; break;
      case 'EMPTYRES' : return 'Forbidden'; break;
      default : return '';
    }
}

generateHTMLReport.getHTML = (eVisaPostedList) => {
  try {
    let strBuilder = new stringBuilder();
    if(eVisaPostedList && eVisaPostedList.length > 0) {
      //first get status count
      let statusCount = generateHTMLReport.getStatusCount(eVisaPostedList);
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
            statusCount[i].status = generateHTMLReport.getJobStatusString(statusCount[i].status);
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
      const validationErrorList = eVisaPostedList.filter(e => e.visaJobStatus.jobStatus === 'VALIDATIONERROR');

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
          if(validationErrorList[k].visaJobStatus.ministryServiceError) {
            for(let l =0; l < validationErrorList[k].visaJobStatus.ministryServiceError.length ; l++) {
              let validationErr = validationErrorList[k].visaJobStatus.ministryServiceError[l];
              //get resolutions
              try {
                const resolutionObj = utility.filterResolution(seproinformation.SerproFieldInformation.Field,
                                      {'Name' : validationErr['field'], 'SerproError' : validationErr['message']});

                strBuilder.appendLine('<li>' + resolutionObj[0].Resolution + '</li>');
              } catch (err) {
                strBuilder.appendLine('<li>' + 'Error occured while parsing the auto resolution.' + '</li>');
                strBuilder.appendLine('<li>' + 'Error Deails--> ' + err.toString() + '</li>');
              }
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
      strBuilder.appendLine('<th style=\'font-size: 14px;padding:1%;min-width:8%;background: #003762;color: white;font-family: Tahoma, Geneva, sans-serif\'><b>Ministry Acknowlodgment Number</b></th>');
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
        let statusStr = generateHTMLReport.getJobStatusString(eVisaPostedList[n].visaJobStatus.jobStatus);
        strBuilder.appendLine('<tr>');
        strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:5%;font-family: Tahoma, Geneva, sans-serif\'><b>' + (n + 1) + '</b></td>');
        strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:8%;font-family: Tahoma, Geneva, sans-serif\'><b>' + eVisaPostedList[n].visaJobStatus.WebRefNo + '</b></td>');
        strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:8%;font-family: Tahoma, Geneva, sans-serif\'>' + eVisaPostedList[n].visaJobStatus.ministryAcknowlodgmentNumber + '</td>');
        strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:5%;font-family: Tahoma, Geneva, sans-serif\'>' + eVisaPostedList[n].visaJobStatus.httpStatusCode + '</td>');
        strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:10%;font-family: Tahoma, Geneva, sans-serif\'>' + eVisaPostedList[n].visaJobStatus.jobStatus + '</td>');
        strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:10%;font-family: Tahoma, Geneva, sans-serif\'>' + statusStr + '</td>');
        strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:7%;font-family: Tahoma, Geneva, sans-serif\'>' + eVisaPostedList[n].visaJobStatus.requestTime + '</td>');
        strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:7%;font-family: Tahoma, Geneva, sans-serif\'>' + eVisaPostedList[n].visaJobStatus.responseTime + '</td>');
        strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:65%;font-family: Tahoma, Geneva, sans-serif\'>' + eVisaPostedList[n].visaJobStatus.ministryServiceResponse.split("<").join("(").split(">").join(")") + '</td>');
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

module.exports = generateHTMLReport;


