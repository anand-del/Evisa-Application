const { MoleculerError } = require("moleculer").Errors;
//const CustomError = require("./customError");
const { HttpStatus } = require("./../../status-code_manager");
/**
 * APIError Class
 *
 */
class APIError extends MoleculerError {

	/**
	 * APIError
 	 * @param {Object} err Error.
	 * @param {Object} schemaErrors Error.
 	 */
	constructor(err = HttpStatus[500].INTERNAL_SERVER_ERROR, schemaErrors = {}) {
		const { code, status, message } = err;
		if (code === 422) {
			super(message, code, status, schemaErrors);
		} else {
			super(message, code, status, [ { message: message }]);
		}
	}

	/**
	 * serializeErrors
 	 * @Return {Array} message array.
 	 */
	serializeErrors() {
		return [{ message: this.message }];
	}
}

module.exports = APIError;
