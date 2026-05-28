const CustomError = require("./customError");
const statusCode = require("./../../status-code_manager");


/**
 * DatabaseError Class
 */
class DatabaseError extends CustomError {

	/**
	 *
	 * DatabaseError
 	 * @param {error} message message.
	 */
	constructor({ message, stack, number }) {
		super(message);
		this.stack = stack;
		this.serializeStatusCode({ message, stack, code: number });
		this.errors = this.serializeErrors();
	}

	/**
	 * serializeErrors.
 	 * @Return {Array} message array.
 	 */
	serializeErrors() {
		return [];
	}

	/**
	 * serializeStatusCode.
 	 * @Return {Array} serialize Status Code.
 	 */
	serializeStatusCode({ code }) {
		switch (code) {
			case 207:
				this.code = 533;
				this.message = statusCode.HttpStatus[533].COLUMN_UNAVAILABLE.message;
				this.status = statusCode.HttpStatus[533].COLUMN_UNAVAILABLE.status;
				break;
			case 208:
				this.code = 532;
				this.message = statusCode.HttpStatus[532].TABLE_UNAVAILABLE.message;
				this.status = statusCode.HttpStatus[532].TABLE_UNAVAILABLE.status;
				break;
			case 209:  // AMBIGUOUS_COLUMN
				this.code = 538;
				this.message = statusCode.HttpStatus[538].AMBIGUOUS_COLUMN.message;
				this.status = statusCode.HttpStatus[538].AMBIGUOUS_COLUMN.status;
				break;
			case 137:
				this.code = 534;
				this.message = statusCode.HttpStatus[534].INVALID_COLUMN.message;
				this.status = statusCode.HttpStatus[534].INVALID_COLUMN.status;
				break;
			case 8152: // String or binary data would be truncated
				this.code = 535;
				this.message = statusCode.HttpStatus[535].UNFORMATTED_DATA.message;
				this.status = statusCode.HttpStatus[535].UNFORMATTED_DATA.status;
				break;
			case 8144: // "Procedure or function XZY has too many arguments specified."
				this.code = 536;
				this.message = statusCode.HttpStatus[536].REQUIRED_MORE_ARGUMENT.message;
				this.status = statusCode.HttpStatus[536].REQUIRED_MORE_ARGUMENT.status;
				break;
			case 4104: // "The multi-part identifier "<Table>.<column>" could not be bound."
				this.code = 539;
				this.message = statusCode.HttpStatus[539].UNBOUND_ABLE_MULTI_PART_IDENTIFIER.message;
				this.status = statusCode.HttpStatus[539].UNBOUND_ABLE_MULTI_PART_IDENTIFIER.status;
				break;
			default:
				this.code = 500;
				this.message = statusCode.HttpStatus[500].INTERNAL_SERVER_ERROR.message;
				this.status = statusCode.HttpStatus[500].INTERNAL_SERVER_ERROR.status;
		}
	}
}

module.exports = DatabaseError;
