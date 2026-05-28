const commonModels = require("../commonModels");
const services = require("./services");

module.exports = async (connections) => {
    // Create Schedular
    const schedularList = {}
    if(connections.length){
        for(let i = 0; i<connections.length; i++){
            console.log(connections[i]) //eslint-disable-line
            // Get Multitenancy Id
            const multitenancyId = await commonModels.getMultitenancyId(connections[i]);
            // Get Schedular Configuration
            let getSchedularConfiguration = await commonModels.getSchedularConfiguration("SchedulerConfiguration", multitenancyId, connections[i]);
            
            if(getSchedularConfiguration){
                getSchedularConfiguration = JSON.parse(getSchedularConfiguration.keyValue);
                schedularList[connections[i]] = getSchedularConfiguration
            }
        }
        services(schedularList)
    }
} 