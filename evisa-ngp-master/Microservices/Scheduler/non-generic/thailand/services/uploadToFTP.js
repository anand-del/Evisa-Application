let Client = require('ssh2-sftp-client');
const { commonUtility, encryption, logger} = require("../../../utility");
const config = require("../../../configuration/configuration")();
const schedularModels = require("../models");
const generateHtml = require("./generatehtmlreport");
const emailService = require("../../../commonModels/emailService");


const checkDirectory = (directory, KTBBuffer, swapBuffer, fileName, batchNumber, Applications, client)=>{
    let sftp = new Client();
    // console.log('SFTP connection : ', config);
    sftp.connect(config.ktb.FTP).then(() => {
        logger.info('Uploading File to KTB');
        return sftp.put(KTBBuffer, directory + "/" + fileName + '.txt');
    }).then(() => {
        logger.info('Bank File Uploaded to KTB Successfully: ' + fileName);
        return sftp.put(swapBuffer, directory + "/SW_" + fileName + '.txt');
    }).then(() => {
        logger.info('Switch File Uploaded to KTB Successfully : ' + fileName);
        StoreKTBDetails(fileName, LocalFileDirectory, batchNumber, Applications, client);
        sftp.end();
    }).catch((err) => {
        logger.error("GOT ERROR WHILE LISTING  DIRECTORY AND UPLOADING FILE " + err.stack);
        // resservice.logError({'message': 'GOT ERROR WHILE LISTING  DIRECTORY AND UPLOADING FILE '+err});
        // DownloadSFTP.sendErrorEmail('GOT ERROR WHILE LISTING  DIRECTORY AND UPLOADING FILE '+err, 'Upload');
    });
};

const StoreKTBDetails = async(fileName, batchNumber, Applications, client) =>{
    try {
        fileName = fileName + '.txt';
        const result = await schedularModels.storeKTBDetails(fileName, batchNumber, Applications, client);
        if ( result ) {
            logger.info("Store KTB details success");
            // const html = generateHtml.getHTMLForKTBSchedular(fileName,batchNumber,Applications);
            // if ( html ) {
            //     emailService.KTBProcessingDetails(LocalFileDirectory,fileName,html,'Upload');
            // }
        }    
    } catch ( err ) {
        logger.error({'message': 'GOT ERROR WHILE STORING KTB UPLOAD FILE DETAILS ' + err.stack});
        // DownloadSFTP.sendErrorEmail('GOT ERROR WHILE STORING KTB UPLOAD FILE DETAILS '+err, 'Upload');
    }
};



module.exports = {
    checkDirectory:checkDirectory
};
