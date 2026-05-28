const CronJob = require("node-cron");
const missionCronService = require("./mission/services/cronService");
const thailandCronService = require("./thailand/services/cronService");
const precheckCronService = require("./precheck/services/cronService");
const azerbijanCronService = require("./azerbijan/services/cronService");
const southAfricaCronService = require('./southafrica/services/cronService');

//data transmission to mofa for suriname
const dataTransmittedToMofa = async (data, client) => {    
    if(data.isEnable){        
        CronJob.schedule(`${data.runsAtMinute} ${data.runsAtHour} ${data.runsAtDate} ${data.runsAtMonth} ${data.runsAtDay}`, () => {
            missionCronService.dataTransmittedToMofa(data, client);
        });
    }
}

//data transmission to cdg for thailand
const dataTransmittedToCDG = async (data , client) => {        
    if(data.isEnable){
        CronJob.schedule(`${data.runsAtMinute} ${data.runsAtHour} ${data.runsAtDate} ${data.runsAtMonth} ${data.runsAtDay}`, () => {
            thailandCronService.dataTransmittedToCDG(data, client);
        });
    }
}

//data transmission to cdg for thailand
const dataSendToKTB = async (data , client) => {        
    if(data.isEnable){
        CronJob.schedule(`${data.runsAtMinute} ${data.runsAtHour} ${data.runsAtDate} ${data.runsAtMonth} ${data.runsAtDay}`, () => {
            thailandCronService.createFileAndSendToBank(data, client);
        });
    }
}

//data purging precheck
const purgeData = async (data, client) => {
    if(data.isEnable){
        CronJob.schedule(`${data.runsAtMinute} ${data.runsAtHour} ${data.runsAtDate} ${data.runsAtMonth} ${data.runsAtDay}`, () => {
            precheckCronService.purgeData(client);
        });
    }
}

const checkStatus = async (data, client) => {
    if(data.isEnable){
        CronJob.schedule(`${data.runsAtMinute} ${data.runsAtHour} ${data.runsAtDate} ${data.runsAtMonth} ${data.runsAtDay}`, () => {
            azerbijanCronService.checkStatusAndDecision(data, client);
        });
    }
}

const notifyAboutPayment = async (data, client) => {
    if(data.isEnable){
        CronJob.schedule(`${data.runsAtMinute} ${data.runsAtHour} ${data.runsAtDate} ${data.runsAtMonth} ${data.runsAtDay}`, () => {
            azerbijanCronService.processNotifyPayment(data, client);
        });
    }
}

const syncMasterTables = async (data, client) => {
    if(data.isEnable){ 
        CronJob.schedule(`${data.runsAtMinute} ${data.runsAtHour} ${data.runsAtDate} ${data.runsAtMonth} ${data.runsAtDay}`, () => {
            azerbijanCronService.collectandupdatetables(data, client);
        });
    } 
}

const bmcsAppUpload = async (data, client) => {
    if(data.isEnable){ 
        CronJob.schedule(`${data.runsAtMinute} ${data.runsAtHour} ${data.runsAtDate} ${data.runsAtMonth} ${data.runsAtDay}`, () => {
            southAfricaCronService.BMCSAPPUpload(data, client);
        });
    }
}

module.exports = {
    dataTransmittedToMofa,
    dataTransmittedToCDG,
    purgeData,
    checkStatus,
    syncMasterTables,
    notifyAboutPayment,
    bmcsAppUpload,
    dataSendToKTB
}
