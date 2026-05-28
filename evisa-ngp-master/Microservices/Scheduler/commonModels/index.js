const sqlProcess = require("../connection");
const { commonUtility } = require("../utility");

module.exports.getSchedularConfiguration = async(keyName, multitenancyId, client) => {

    const query = `SELECT keyValue FROM ProductConfiguration WHERE multitenancyId = @multitenancyId AND keyName = @keyName`;
    const values = [
        { key: "multitenancyId", value: multitenancyId },
        { key: "keyName", value: keyName }
    ]
    const response = await sqlProcess.executeQuery(query, values, client);
    
    return (commonUtility.extractDataFromQueryOutput(response)) ? 
                commonUtility.extractDataFromQueryOutput(response)[0] : null;
}

module.exports.getMultitenancyId = async(client) => {
	const query = "SELECT Id FROM LstMultitenancy WHERE masterCode = @masterCode AND isActive = @isActive";

	const values = [
        { key: "masterCode", value: client },
        { key: "isActive", value: 1 }
	];

	const output = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(output)[0].Id;
};
module.exports.insertIntoClientIntegrationLog = async(fieldArray, client) => {
    let query = `INSERT INTO ClientIntegrationLog (Message,MessageTemplate,Exception, RequestId, RequestPath,WebRefNo) VALUES (@Message,@MessageTemplate,@Exception, @RequestId, @RequestPath,@WebRefNo)`;

    let values = [
                    { key: `Message`, value: fieldArray[0] },
                    { key: `MessageTemplate`, value: fieldArray[1]},
                    { key: `Exception`, value: fieldArray[2]},
                    { key: `RequestId`, value: fieldArray[3]},
                    { key: `RequestPath`, value: fieldArray[4] },
                    { key: `WebRefNo`, value: fieldArray[5] }
                ];
            
    await sqlProcess.executeQuery(query, values, client);
    // return commonUtility.extractDataFromQueryOutput(response);

}

module.exports.getStatusDetails = async(statusArray, multitenancyId, client) => {
    const param = commonUtility.getParam(statusArray);    
    const query = `SELECT id as 'statusId', masterCode as 'name' FROM LstStatus 
            WHERE masterCode IN (${param}) AND multitenancyId = @multitenancyId AND isActive = @isActive`;

    let values = [
        { key: "multitenancyId", value: multitenancyId },
        { key: "isActive", value: 1 }
    ];
    
    commonUtility.addParamValues(statusArray, values);       
    const response = await sqlProcess.executeQuery(query, values, client);

    return (commonUtility.extractDataFromQueryOutput(response)) ? 
                commonUtility.extractDataFromQueryOutput(response) : [];
}

module.exports.getTemplate = async(templateName, multitenancyId, client, cultureCode) => {
    const query = `SELECT DISTINCT id, masterCode as 'emailTemplateName', subject, fromMail, body, toMail, cc, bcc,
                body, attachmentPath, displayName, languageCode FROM LstEmailTemplates
                WHERE isActive = @isActive AND masterCode = @emailTemplateName AND multitenancyId = @multitenancyId
                 AND cultureCode=@cultureCode`;

	const values = [
		{ key: "isActive", value: 1 },
		{ key: "emailTemplateName", value: templateName },
		{ key: "multitenancyId", value: multitenancyId },
		{ key: "cultureCode", value: cultureCode }

	];

    const response = await sqlProcess.executeQuery(query, values, client);
    
    return (commonUtility.extractDataFromQueryOutput(response)) ? 
                commonUtility.extractDataFromQueryOutput(response)[0] : null;

}

module.exports.getMyMTID = async (client) => {

    const query = `select id from LstMultitenancy where isActive = @isActive and masterCode = @client`;

    const values = [
        { key: 'isActive', value: 1 },
        { key: 'client', value: client }
    ];

    return sqlProcess.executeQuery(query, values, client);
}
