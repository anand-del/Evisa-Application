const cron = require("./cron");

module.exports = async (data) => {    
    const clients = Object.keys(data);        
    if(clients.length){
        for(let index = 0; index<clients.length; index++){            
            const schedulerList = data[clients[index]];              
            for(let scheduler in schedulerList){                                
                if(schedulerList[scheduler].isNonGeneric) {
                    cron[scheduler](schedulerList[scheduler], clients[index]);
                }
            }
        }
    }
}