/**
 * @module ExtractionWorker
 * @description Extraction worker for Extraction Service
 * @author KenySushant
 */
const http = require("request-promise");
const { configurationFactory } = require("./../../factories");
const { commonUtility , encryption } = require("./../../utility");
const accessories = require("./extraction.accessories");
const sqlProcess = require("../../database_adapters/mssql/index");

const taigetConfig = configurationFactory().app_config.taiger;

/**
 * Authenticate and return token for Taiger Service
 *
 * @returns {String} Taiger Identity Token
 */
const generateToken = async function () {
	try {
		const response = await http({
			method: "POST",
			json: true,
			uri: `${taigetConfig.url}/api/authenticate`,
			headers: {
				"content-type": "application/json",
				"user-agent": "AUTH API",
				"username": encryption.decrypt(taigetConfig.user_name, undefined),
				"password": encryption.decrypt(taigetConfig.password, undefined)
			}
		});
		return response && response.id_token;
	} catch (error) {
		throw new Error(error.message);
	}
};

/**
 * Upload document buffer to Taiger
 *
 * @param {Object} ctx Service context
 * @param {Object} ctx.params.buffer Buffer.toJSON() of the document
 * @param {String} ctx.params.docType Document type
 * @param {String} ctx.params.subType Document sub-type
 * @param {String} ctx.params.mimeType Document mime-type
 * @param {String} ctx.params.ctxcountryName Country name of the document's owner
 * @param {String} ctx.params.cultureCode Language code of the document
 * @param {String} ctx.params.uploadId Upload ID of the document
 * @param {String} ctx.params.webSocketSessionId WebsocketSessionId of the document
 *
 * @returns {String} Document Identifier of Taiger
 */
module.exports.uploadDocumentBuffer = async function (ctx) {
	try {
		const {
			buffer,
			docType,
			subType,
			mimeType,
			countryName,
			cultureCode,
			uploadId,
			webSocketSessionId
		} = ctx.params;

		const token = await generateToken();

		const convertedBufferObj = Buffer.from(buffer).toJSON();
		const bufferObject = {
			data: convertedBufferObj.data,
			type: convertedBufferObj.type,
			mimeType
		};

		const response = await http({
			method: "POST",
			headers: {
				"Authorization": `Bearer ${token}`
			},
			uri: `${taigetConfig.url}/imatchcompound/api/v1/upload/buffer`,
			formData: {
				buffer: commonUtility.stringify(bufferObject),
				json: commonUtility.stringify({
					usergroupId: 1,
					docType,
					subType,
					countryName,
					cultureCode,
					mobile: false,
					normalize: false,
					signature: false,
					checkbox: false,
					uploadId,
				}),
				webSocketSessionId
			}
		});

		if (response) {
			const documentUploadDetails = commonUtility.safeParseToJSON(response);
			return documentUploadDetails && documentUploadDetails.identifier;
		}

		throw new Error("Document was uploaded successfully but got an unexpected identifier");
	} catch (error) {
		throw new Error(error.message);
	}
};

/**
 * Get document from Taiger
 * @param {Object} ctx Service context
 * @param {String} ctx.params.identifier Taiger document identifier
 *
 * @returns {Object} Saved document content
 */
module.exports.getDocumentExtractedDetailsById = async function (ctx) {
	try {
		const { identifier, client } = ctx.params;
		//check response already in db
		let response;
		let alreadyExists = false;
		const extractionResponseContent = await getExtractionResponse(identifier, client);
		if(extractionResponseContent.rowsAffected[0] > 0) {
			response = extractionResponseContent.recordset[0].extractedJsonContent;
			alreadyExists = true;
		} else {
			const token = await generateToken();

			response = await http({
				method: "GET",
				url: `${taigetConfig.url}/imatchcompound/api/${identifier}`,
				headers: {
					"Authorization": `Bearer ${token}`
				},
				timeout: 30000
			});
		}

		if (response) {
			const documentExtractedDetails = commonUtility.safeParseToJSON(response);
			const results = documentExtractedDetails && documentExtractedDetails.results;

			// Format Taiger Results
			const formattedResults = await accessories.formatTaigerResults(results);

			//insert
			if(!alreadyExists) {
				insertExtractionResponse(identifier, response, Buffer.from(formattedResults.fileContent.content, "base64"), client);
			}
			return formattedResults;
		}
		throw new Error("Unable to extract document details");
	} catch (error) {
		throw new Error(error.message);
	}
};

/**
 *
 * @param {string } identifier returned from extraction
 * @param {string} client client name
 * @returns {Object} response from extraction engine
 */
const getExtractionResponse = async (identifier, client) => {
	const query = "SELECT extractedJsonContent FROM TrnTaigerResponseContent WHERE taigerKeyValue = @identifier";
	const val = [{
		key: "identifier", value: identifier
	}];
	return await sqlProcess.executeQuery(query, val, client);
};

/**
 *
 * @param {string} identifier returned from extraction response
 * @param {string} extractionResponse returned from response
 * @param {string} content compressed file content
 * @param {string } client client name
 * @returns {Object} insert response
 */
const insertExtractionResponse = async (identifier, extractionResponse, content, client) => {
	const query = `INSERT INTO TrnTaigerResponseContent (taigerKeyValue, extractedJsonContent, receivedDateTime, compressedFile) VALUES (
					@identifier, @ExtractedJsonContent, GETDATE(), @Content)`;
	const val = [
		{ key: "identifier", value: identifier },
		{ key: "ExtractedJsonContent", value: extractionResponse },
		{ key: "Content", value: content },
	];
	return await sqlProcess.executeQuery(query, val, client);
};
