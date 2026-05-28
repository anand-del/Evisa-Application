const CronJob = require("node-cron");
const cronService = require("./cronService");
const config = require("../../configuration/configuration")();

const visaStatusUpdateByMofa = async (data, client) => {
    if (data.length) {
        for (let i = 0; i < data.length; i++) {
            if (data[i].isEnable) {
                CronJob.schedule(`${data[i].runsAtMinute} ${data[i].runsAtHour} ${data[i].runsAtDate} ${data[i].runsAtMonth} ${data[i].runsAtDay}`, () => {
                    cronService.sendApprovedNonApprovedApplicationEmail(data[i], client);
                });
            }
        }
    }
}

const reminder = async (data, client) => {
    if (data.length) {
        for (let i = 0; i < data.length; i++) {
            if (data[i].isEnable) {
                CronJob.schedule(`${data[i].runsAtMinute} ${data[i].runsAtHour} ${data[i].runsAtDate} ${data[i].runsAtMonth} ${data[i].runsAtDay}`, () => {
                    cronService.sendReminderMail(data[i], client);
                });
            }
        }
    }
}

const vfsHoldToDocMissingStatusChange = async (data, client) => {
    if (data.length) {
        for (let i = 0; i < data.length; i++) {
            if (data[i].isEnable) {
                CronJob.schedule(`${data[i].runsAtMinute} ${data[i].runsAtHour} ${data[i].runsAtDate} ${data[i].runsAtMonth} ${data[i].runsAtDay}`, () => {
                    cronService.vfsHoldToDocMissingStatusChange(data[i], client);
                });
            }
        }
    }
}



const PGScheduler = async (data, client) => {
    if (data.length) {
        for (let i = 0; i < data.length; i++) {
            if (data[i].isEnable) {
                CronJob.schedule(`${data[i].runsAtMinute} ${data[i].runsAtHour} ${data[i].runsAtDate} ${data[i].runsAtMonth} ${data[i].runsAtDay}`, () => {
                    cronService.paymentStatusUpdateManual(data[i], client);
                });
            }
        }
    }
}

const dailyThaiEReport = async (data, client) => {
    if (data != undefined && data.length) {
        for (let i = 0; i < data.length; i++) {
            if (data[i].isEnable) {
                CronJob.schedule(`${data[i].runsAtMinute} ${data[i].runsAtHour} ${data[i].runsAtDate} ${data[i].runsAtMonth} ${data[i].runsAtDay}`, () => {
                    cronService.sendDailyReport(data[i], client);
                });
            }
        }
    }
}
const postedApplicantToBrizal = async (data, client) => {
    if(data != undefined && data.length){
        for(let i = 0; i < data.length; i++){
            if(data[i].isEnable){
                CronJob.schedule(`${data[i].runsAtMinute} ${data[i].runsAtHour} ${data[i].runsAtDate} ${data[i].runsAtMonth} ${data[i].runsAtDay}`, () => {
                    cronService.getPostedApplicantList(data[i], client);                    
               });
            }
        }
    }
}

const dailyThaiAppointmentReport1 = async (data, client) => {
    for (let i = 0; i < data.length; i++) {
        if (data[i].isEnable) {
            CronJob.schedule(`${data[i].runsAtMinute} ${data[i].runsAtHour} ${data[i].runsAtDate} ${data[i].runsAtMonth} ${data[i].runsAtDay}`, () => {
                cronService.generateAppointmentReports(data[i], client);
            }, { timezone: 'Asia/Bangkok' });
        }
    }
}

const dailyThaiAppointmentReport2 = async (data, client) => {

    if (data != undefined && data.length) {
        for (let i = 0; i < data.length; i++) {
            if (data[i].isEnable) {
                CronJob.schedule(`${data[i].runsAtMinute} ${data[i].runsAtHour} ${data[i].runsAtDate} ${data[i].runsAtMonth} ${data[i].runsAtDay}`, () => {
                    cronService.generateAppointmentReports(data[i], client);
                }, { timezone: 'Asia/Bangkok' });
            }
        }
    }
}

const dailyThaiAppointmentEmail1 = async (data, client) => {
    if (data != undefined && data.length) {
        for (let i = 0; i < data.length; i++) {
            if (data[i].isEnable) {
                CronJob.schedule(`${data[i].runsAtMinute} ${data[i].runsAtHour} ${data[i].runsAtDate} ${data[i].runsAtMonth} ${data[i].runsAtDay}`, () => {
                    cronService.sendDailyAppointmentEmails(data[i], client);
                }, { timezone: 'Asia/Bangkok' });
            }
        }
    }
};

const dailyThaiAppointmentEmail2 = async (data, client) => {
    if (data != undefined && data.length) {
        for (let i = 0; i < data.length; i++) {
            if (data[i].isEnable) {
                CronJob.schedule(`${data[i].runsAtMinute} ${data[i].runsAtHour} ${data[i].runsAtDate} ${data[i].runsAtMonth} ${data[i].runsAtDay}`, () => {
                    cronService.sendDailyAppointmentEmails(data[i], client);
                }, { timezone: 'Asia/Bangkok' });
            }
        }
    }
};

module.exports = {
    reminder,
    vfsHoldToDocMissingStatusChange,
    visaStatusUpdateByMofa,
    PGScheduler,
    dailyThaiEReport,
    postedApplicantToBrizal,
    dailyThaiAppointmentReport1,
    dailyThaiAppointmentReport2,
    dailyThaiAppointmentEmail1,
    dailyThaiAppointmentEmail2
}