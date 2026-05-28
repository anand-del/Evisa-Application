/**
 * @module EvoaRepository
 * @description Respository for Evoa
 * @author YogeshNishad
 */
const sqlProcess = require("../../database_adapters/mssql/index");
const { commonUtility } = require("../../utility");

module.exports.getEVOA = async (queryData, client) => {
	const query =  `SELECT DOC.fileContent, TVD.mimeType
					FROM TrnVisaDocument TVD 
					INNER JOIN TrnApplicationTrack TAT ON TVD.applicationNumId = TAT.applicationNumId
					INNER JOIN TrnVisaDocumentContent DOC ON TVD.fileContentId = DOC.fileContentId
					WHERE TAT.applicationAlphId = @applicationAlphId  and TAT.multitenancyId = @multitenancyId`;

	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "applicationAlphId", value: queryData.applicationAlphId }
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};
