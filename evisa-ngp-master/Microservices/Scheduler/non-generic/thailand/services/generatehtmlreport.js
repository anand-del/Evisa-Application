/**
 * Created by tejas shinde on 08/21/2018.
 */
'use strict';
// const utility = require('./mofautility');
let stringBuilder = require('string-builder');
const { logger} = require("../../../utility");

const generateHTMLReport = {};

generateHTMLReport.getHTMLForKTBSchedular = (fileName, batchNumber, Applications ) => {
    try {
        let strBuilder = new stringBuilder();
        let count = Applications.length;
        if(Applications && Applications.length > 0) {
                strBuilder.appendLine('<html>');
                strBuilder.appendLine('<head>');
                strBuilder.appendLine('</head>');
                strBuilder.appendLine('<body>');
                strBuilder.appendLine('<br />');
                strBuilder.appendLine('<table border=\'1\' cellpadding=\'0\' cellspacing=\'0\' >');
                strBuilder.appendLine('<thead style=\'background: #003762;\'>');
                strBuilder.appendLine('<tr>');
                strBuilder.appendLine('<th style=\'font-size: 14px;padding:1%;min-width:5%;background: #003762;color:white;font-family: Tahoma, Geneva, sans-serif\'><b>Batch Number</b></th>');
                strBuilder.appendLine('<th style=\'font-size: 14px;padding:1%;min-width:5%;background: #003762;color:white;font-family: Tahoma, Geneva, sans-serif\'><b>File Name</b></th>');
                strBuilder.appendLine('<th style=\'font-size: 14px;padding:1%;min-width:5%;background: #003762;color:white;font-family: Tahoma, Geneva, sans-serif\'><b>Total Count</b></th>');
                strBuilder.appendLine('</tr>');
                strBuilder.appendLine('</thead>');
                strBuilder.appendLine('<tbody>');
                strBuilder.appendLine('<tr>');
                strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:5%;font-family: Tahoma, Geneva, sans-serif\'><b>'+batchNumber+'</b></td>');
                strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:5%;font-family: Tahoma, Geneva, sans-serif\'><b>'+fileName+'</b></td>');
                strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:5%;font-family: Tahoma, Geneva, sans-serif\'><b>' + count+ '</b></td>');
                strBuilder.appendLine('</tr>');
                strBuilder.appendLine('</tbody>');
                strBuilder.appendLine('</table>');
                strBuilder.appendLine('<br />');
                strBuilder.appendLine('<br />');
                strBuilder.appendLine('<table border=\'1\' cellpadding=\'0\' cellspacing=\'0\' style=\'width:100%\' >');
                strBuilder.appendLine('<thead style=\'background: #003762;\'>');
                strBuilder.appendLine('<tr>');
                strBuilder.appendLine('<th style=\'font-size: 14px;padding:5px;min-width:2%;background: #003762;color:white;font-family: Tahoma, Geneva, sans-serif\'><b>Sr.No</b></th>');
                strBuilder.appendLine('<th style=\'font-size: 14px;padding:5px;min-width:5%;background: #003762;color:white;font-family: Tahoma, Geneva, sans-serif\'><b>WebReferenNo</b></th>');
                strBuilder.appendLine('<th style=\'font-size: 14px;padding:5px;min-width:5%;background: #003762;color:white;font-family: Tahoma, Geneva, sans-serif\'><b>First Name</b></th>');
                strBuilder.appendLine('<th style=\'font-size: 14px;padding:5px;min-width:5%;background: #003762;color:white;font-family: Tahoma, Geneva, sans-serif\'><b>Last Name</b></th>');
                strBuilder.appendLine('<th style=\'font-size: 14px;padding:5px;min-width:5%;background: #003762;color:white;font-family: Tahoma, Geneva, sans-serif\'><b>Amount</b></th>');
                strBuilder.appendLine('</tr>');
                strBuilder.appendLine('</thead>');
                strBuilder.appendLine('<tbody>');
                for(let i=0;i<count;i++){
                    strBuilder.appendLine('<tr>');
                    strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:5%;font-family: Tahoma, Geneva, sans-serif\'><b>' + (i + 1) + '</b></td>');
                    strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:5%;font-family: Tahoma, Geneva, sans-serif\'><b>' + Applications[i].WebRefNo + '</b></td>');
                    strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:5%;font-family: Tahoma, Geneva, sans-serif\'><b>' + Applications[i].GivenName + '</b></td>');
                    strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:5%;font-family: Tahoma, Geneva, sans-serif\'><b>' + Applications[i].SurName + '</b></td>');
                    strBuilder.appendLine('<td style=\'font-size: 14px;padding:1%;min-width:5%;font-family: Tahoma, Geneva, sans-serif\'><b>' + Applications[i].amount + '</b></td>');
                    strBuilder.appendLine('</tr>');
                }
                strBuilder.appendLine('</tbody>');
                strBuilder.appendLine('</table>');
                strBuilder.appendLine('<br />');
                strBuilder.appendLine('<br />');
                strBuilder.appendLine('</tbody>');
                strBuilder.appendLine('</table>');
                strBuilder.appendLine('</div>');
                strBuilder.appendLine('</body>');
                strBuilder.appendLine('</html>');
        }
        return strBuilder.toString();
    } catch (err) {
      logger.error("Error in KTB HTML builder " + err.stack);
      return false;
    }
}

module.exports = generateHTMLReport;


