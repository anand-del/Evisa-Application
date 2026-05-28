/**
 * Created by tejas shinde on 08/27/2018.
 */

const fs = require('fs'),
  path = require('path'),
  pfxFilePath = path.resolve(__dirname, '../cert/UAT_Certificate_VFS-Brazil.pfx'),
  config = require('../config/appconfig.json');

const pfxdetails = {};

pfxdetails.readCertificate = () => {
  let certificatePath = pfxFilePath;
  return new Promise(function(resolve, reject) {
    fs.readFile(certificatePath, function(err, certificate) {
      if(err) {
        reject(err)
      } else {
        resolve(certificate);
      }
    })
  })
}

pfxdetails.readPfx = (passphrase) => {
  if(passphrase === config.key_CertificatePassword) {
    return pfxdetails.readCertificate().then(pfx => ({ pfx, passphrase }))
  } else {
    return false;
  }
}

module.exports = pfxdetails;

