const statusCode = require("./../../status-code_manager");

/**
 * customSuccess
 *
 * @param {Object} ctx request cxt
 * @param {Object} response information like data, code, message, responseType
 * @returns {Object} formatted response
 */
module.exports = (ctx, response = {}) => {
	const { data = {}, responseStatus = statusCode.HttpStatus[200].OK, responseType } = response;

	const { code, message, status } = responseStatus;

	ctx.meta.$statusCode = code;

	if (responseType) {
		ctx.meta.$responseType = responseType;
		return data;
	}

	return {
		data,
		message: message,
		statusCode: code,
		status: status,
	};
};
