const sqlProcess = require("../../../connection");
const { commonUtility } = require("../../../utility");

module.exports.purgeData = async (multitenancyId, client) => {    
    const response = await sqlProcess.executeStoredProcedure("PROC_Schedular_DataPurging", [{ key: "multitenancyId", value: multitenancyId }], client);
    return commonUtility.extractSqlOutputFromSPOutput(response);
};