const cron = require("./cron");
const config = require("../../configuration/configuration")();

module.exports = async (data) => {
    const clients = Object.keys(data);
    const genericSchedulars = config.schedulars.generic;
    
    if(clients.length){
        for(let i = 0; i<clients.length; i++){
            for(let p = 0; p < genericSchedulars.length; p++){
                cron[genericSchedulars[p]](data[clients[i]][genericSchedulars[p]], clients[i]);
            }
        }
    }
}