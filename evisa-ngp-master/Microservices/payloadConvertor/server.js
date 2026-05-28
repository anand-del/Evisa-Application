'use strict';
const express = require('express');
const app = express();
const xmlparser = require('express-xml-bodyparser');
const parserFunc = require("xml2js");
const apiCall = require("./callExternalApi");
const config = require('./config/apiconfig.json');

const port = 3000;

app.use(xmlparser({
  normalizeTags: false
}));

app.post('/evisa/notification', xmlparser({ trim: true, explicitArray: false }), async (request, response) => {
  let hostUrl = request.headers.host;
  let jsonData = request.body;
  console.log(jsonData.eVisaUpdate.idVFS[0]);
  if (!jsonData) {
    return response.send({
      data: {
        statusCode: config.actionStatus.invalidXml,
        msg: "Xml data missing in the current request for SCI identifier",
      },
    });
  } else if (!jsonData.eVisaUpdate.status[0] || jsonData.eVisaUpdate.status[0] < 0 || jsonData.eVisaUpdate.status[0] > 5) {
    return response.send({
      data: {
        statusCode: config.actionStatus.invalidXml,
        msg: "Xml data missing in the current request for SCI identifier " + jsonData.eVisaUpdate.protocoloSCI[0],
      }
    });
  } else if (!jsonData.eVisaUpdate.idVFS[0] && strictCompare(config.mofaResStatus.VisaGranted, jsonData.eVisaUpdate.status[0])) {
    return response.send({
      data: {
        statusCode: config.actionStatus.invalidXml,
        msg: "Xml data missing in the current request for SCI identifier " + jsonData.eVisaUpdate.protocoloSCI[0],
      },
    });
  } else {
    let res = await apiCall.callToExternalApi(jsonData);
    if (res == 'resolve') {
      response.send({ status: 200, message: "Success" });
    } else {
      response.send({ status: 204, message: "Failed" });
    }
  }
}); 

const strictCompare = (val1, val2) => (val1.toString().toLowerCase() === val2.toString().toLowerCase());

app.listen(port, () => {
  console.log("Server Listening on PORT:", port);
})