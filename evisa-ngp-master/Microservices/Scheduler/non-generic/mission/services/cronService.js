const schedularModels = require("../models");
const commonModels = require("../../../commonModels")
const { logger} = require("../../../utility");
const config = require("../../../configuration/configuration")();

module.exports.dataTransmittedToMofa = async(data, client) => {	    
    try {
        // Get Multitenancy Id	    
        const multitenancyId = await commonModels.getMultitenancyId(client);

        // Get Approved, Non-Approved Ids	
        const getRecommendedAndDocumentMissingStatusId = await commonModels.getStatusDetails(data.status, multitenancyId, client);

        if (getRecommendedAndDocumentMissingStatusId.length) {
            const getApprovedNonApprovedApplications = await schedularModels.getEligibleApplications(getRecommendedAndDocumentMissingStatusId.map(x => x.statusId), multitenancyId, client);

            if (getApprovedNonApprovedApplications.length) {
                const getStatusDetails = await commonModels.getStatusDetails([config.schedulars.status.DATA_TRANSMITTED_TO_MOFA], multitenancyId, client);

                for (let p = 0; p < getApprovedNonApprovedApplications.length; p++) {
                    getApprovedNonApprovedApplications[p].statusId = getStatusDetails[0].statusId;
                    getApprovedNonApprovedApplications[p].screenName = "DataTransmittedToMofa"
                }
                await schedularModels.updateStatus(getStatusDetails[0].statusId, getApprovedNonApprovedApplications.map(x => x.applicationAlphId), multitenancyId, client);
                schedularModels.bulkInsertApplicationHistory(getApprovedNonApprovedApplications, multitenancyId, client)
            }
        }
    } catch (err) {
        logger.error("data transmitted to mofa error : - " +  err);
    }
}