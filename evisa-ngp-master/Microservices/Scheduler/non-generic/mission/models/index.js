const sqlProcess = require("../../../connection");
const { commonUtility } = require("../../../utility");

module.exports.updateStatus = async(statusId, applicationAlphaIdArray, multitenancyId, client) => {
    const query = `UPDATE TrnApplicationTrack SET statusId = @statusId, modifiedBy = @modifiedBy 
            WHERE applicationAlphId IN ('${applicationAlphaIdArray.join("','")}') AND multitenancyId = @multitenancyId`;
    
    const values = [
        { key: "statusId", value: statusId },
        { key: "modifiedBy", value: "System"},
        { key: "multitenancyId", value: multitenancyId }
    ]

    const response = await sqlProcess.executeQuery(query, values, client);
    
    return commonUtility.extractRowsAffectedFromQueryOutput(response);
}

module.exports.bulkInsertApplicationHistory = async(applicationHistoryArray, multitenancyId, client) => {
    let query = `INSERT INTO TrnApplicationHistory(applicationNumId, appraiserId, appraiseeId, statusId, screenName, comments, createdBy, createdDateTime) VALUES`;
    const values = [];
    for (let i = 0; i < applicationHistoryArray.length; i++) {
		if (i > 0) {
			query += `,`;
		}
		query += `(@applicationNumId${i},@appraiserId${i},@appraiseeId${i},@statusId${i},@screenName${i},@comments${i},@createdBy${i},GETDATE())`;
		values.push(
			{ key: `applicationNumId${i}`, value: applicationHistoryArray[i].applicationNumId },
			{ key: `appraiserId${i}`, value: (applicationHistoryArray[i].appraiserId) ? applicationHistoryArray[i].appraiserId : null },
			{ key: `appraiseeId${i}`, value: (applicationHistoryArray[i].appraiseeId) ? applicationHistoryArray[i].appraiseeId : null },
			{ key: `statusId${i}`, value: applicationHistoryArray[i].statusId },
			{ key: `screenName${i}`, value: applicationHistoryArray[i].screenName },
			{ key: `comments${i}`, value: (applicationHistoryArray[i].comments) ? applicationHistoryArray[i].comments : null },
			{ key: `createdBy${i}`, value: (applicationHistoryArray.createdby) ? applicationHistoryArray.createdby : 'System'});
    }

    const response = await sqlProcess.executeQuery(query, values, client);
    return commonUtility.extractRowsAffectedFromQueryOutput(response);
}

module.exports.getEligibleApplications = async(statusIdArray, multitenancyId, client) => {
    const param = commonUtility.getParam(statusIdArray);
    const query = `SELECT TAG.ApplicantGroupAlphId, TAT.applicationNumId, TAT.WebRefNo,
                TAT.applicationAlphId, TAT.StatusId
                FROM TrnApplicantGroup TAG
                INNER JOIN TrnApplicationTrack TAT ON TAG.applicantGroupNumId = TAT.applicantGroupNumId
                WHERE TAT.StatusId IN (${param})
                AND TAG.multitenancyId = @multitenancyId AND TAT.multitenancyId = @multitenancyId
                AND TAT.isActive = @isActive`;

    let values = [
        { key: "multitenancyId", value: multitenancyId },
        { key: "isActive", value: 1 }
    ];

    commonUtility.addParamValues(statusIdArray, values);    
    const response = await sqlProcess.executeQuery(query, values, client);

    return (commonUtility.extractDataFromQueryOutput(response)) ? 
                commonUtility.extractDataFromQueryOutput(response) : [];
}