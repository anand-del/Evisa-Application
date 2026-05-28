const sqlProcess = require("../../../connection");
const { commonUtility } = require("../../../utility");

module.exports = {
    collectAppDetails: async function(data) {
        const values = [
            { key: "multitenancyId", value: data.multitenancyId },
            { key: 'applicationDate', value: data.currentDate }
        ];

        const output = await sqlProcess.executeStoredProcedure(
            "PROC_Schedular_BMCSAPP",
            values,
            data.client
        );
    
        return commonUtility.extractDataFromQueryOutput(output);
    },
    updateTrackStatus: async function(queryData, client) {
		let query = "UPDATE TrnApplicationTrack SET others = @others WHERE applicationAlphId = @applicationAlphId AND multitenancyId = @multitenancyId;";
        		
        const values = [
			{ key: "applicationAlphId", value: queryData.applicationAlphId },
			{ key: "others", value: queryData.others },
			{ key: "multitenancyId", value: queryData.multitenancyId }
		];
		const data = await sqlProcess.executeQuery(query, values, client);
		return commonUtility.extractRowsAffectedFromQueryOutput(data);
	},
    insertIntoFTPTable: async function(queryData, client) {
        let query = `INSERT INTO TrnFTPDocuments(applicationNumId, fileName, fileContent, createdBy, createdDateTime) VALUES (@applicationNumId, @fileName, @fileContent, @createdBy, GETDATE())`;

        const values = [
			{ key: "applicationNumId", value: queryData.applicationNumId },
			{ key: "fileName", value: queryData.fileName },
            { key: "fileContent", value: queryData.fileContent },
            { key: "createdBy", value: 'System' }
		];
		const data = await sqlProcess.executeQuery(query, values, client);
		return commonUtility.extractRowsAffectedFromQueryOutput(data);

    }
}