/**
 * @module ExtractionWorker
 * @description Extraction worker for Extraction Service
 * @author KenySushant
 */
const http = require("request-promise");
const { configurationFactory } = require("./../../factories");
const { encryption, commonUtility } = require("./../../utility");
const accessories = require("./extraction.accessories");

const configuration = configurationFactory().app_config;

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
			uri: `${configuration.taiger.URL}/api/authenticate`,
			headers: {
				"content-type": "application/json",
				"user-agent": "AUTH API",
				"username": encryption.decrypt(configuration.taiger.userName),
				"password": encryption.decrypt(configuration.taiger.password)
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

		const bufferObject = {
			data: buffer.data,
			type: buffer.type,
			mimeType
		};

		const response = await http({
			method: "POST",
			headers: {
				"Authorization": `Bearer ${token}`
			},
			uri: `${configuration.taiger.URL}/imatchcompound/api/v1/upload/buffer`,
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
		const { identifier } = ctx.params;
		const token = await generateToken();

		const response = await http({
			method: "GET",
			url: `${configuration.taiger.URL}/imatchcompound/api/${identifier}`,
			headers: {
				"Authorization": `Bearer ${token}`
			},
			timeout: 30000
		});

		if (response) {
			const documentExtractedDetails = commonUtility.safeParseToJSON(response);
			const results = documentExtractedDetails && documentExtractedDetails.results;

			// Format Taiger Results
			const formattedResults = await accessories.formatTaigerResults(results);
			return formattedResults;
		}
		throw new Error("Unable to extract document details");
	} catch (error) {
		throw new Error(error.message);
	}
};
