const schedularModels = require("../models")
const commonModels = require("../../../commonModels")
const { logger} = require("../../../utility");

module.exports.purgeData = async (client) => {
    try {        
        const multitenancyId = await commonModels.getMultitenancyId(client);
        await schedularModels.purgeData(multitenancyId, client);                
    } catch (err) {        
        logger.error("data purging error --- " + err);
    }
}