const commonModels = require("../commonModels");
const scheduler = require("./scheduler");

module.exports = async (connections) => {
    const schedularList = {}
    if(connections.length){
        for(let i = 0; i<connections.length; i++){
            // Get Multitenancy Id
            const multitenancyId = await commonModels.getMultitenancyId(connections[i]);
            // Get Schedular Configuration
            let getSchedularConfiguration = await commonModels.getSchedularConfiguration("SchedulerConfiguration", multitenancyId, connections[i]);
           
            if(getSchedularConfiguration){
                getSchedularConfiguration = JSON.parse(getSchedularConfiguration.keyValue);
                schedularList[connections[i]] = getSchedularConfiguration
            }
        }        
        scheduler(schedularList)
    }
}