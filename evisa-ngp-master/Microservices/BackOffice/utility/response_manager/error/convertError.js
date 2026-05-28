const Error = require("moleculer-web").Errors;
const { ValidationError, RequestTimeoutError, ServiceNotFoundError, } = require("moleculer").Errors;
const statusCode = require("./../../status-code_manager");

const CustomError = require("./customError");
const databaseError = require("./databaseError");
const APIError = require("./APIError");

/**
 * DatabaseError Class
 */
class ConvertError extends CustomError {

	/**
	 * APIError
 	 * @param {Object} err Error.
 	 */
	constructor(err) {
		super();
		const { code, message, data = {}, type } = err;

		if ((err instanceof APIError || err.name === "APIError") || (err instanceof databaseError || err.name === "databaseError")) {
			this.statusCode = code;
			this.message = message;
			this.status = type;
		} else {
			this.serializeException(err, code);
		}

		this.errors = this.serializeErrors(data);
	}

	/**
	 * serializeErrors.
 	 * @param {Object} data Error.
 	 * @Return {Array} message array.
 	 */
	serializeErrors(data) {
		let errors = [];
		if (data) {
			const { constructor } = data;
			switch (constructor) {
				case Object:
					errors.push({ message: this.message });
					break;
				case Array:
					errors = data.map(err => { return { message: err.message }; });
					break;
				case String:
					errors.push({ message: data });
					break;
				default:
					errors.push({ message: data });
					break;
			}
		} else {
			errors.push({ message: this.message });
		}
		return errors;
	}

	// eslint-disable-next-line valid-jsdoc
	/**
	 * serialize Exception.
	 *
	 * @param {Object} err Error
	 * @param {number} code  code
	 */
	serializeException(err, code) {
		if (err && (err.constructor || err.name)) {
			switch (err.constructor) {
				case Error.UnAuthorizedError:
					this.statusCode = 401;
					this.status = statusCode.HttpStatus[401].UNAUTHORIZED.status;
					this.message = statusCode.HttpStatus[401].UNAUTHORIZED.message;
					break;
				case Error.RateLimitExceeded:
					this.statusCode = 429;
					this.status = statusCode.HttpStatus[429].TOO_MANY_REQUESTS.status;
					this.message = statusCode.HttpStatus[429].TOO_MANY_REQUESTS.message;
					break;
				case Error.ServiceUnavailableError:
					this.statusCode = 503;
					this.status = statusCode.HttpStatus[503].SERVICE_UNAVAILABLE.status;
					this.message = statusCode.HttpStatus[503].SERVICE_UNAVAILABLE.message;
					break;
				case Error.ForbiddenError:
					this.statusCode = 403;
					this.status = statusCode.HttpStatus[403].TOO_MANY_REQUESTS.status;
					this.message = statusCode.HttpStatus[403].TOO_MANY_REQUESTS.message;
					break;
				case Error.NotFoundError:
					this.statusCode = 404;
					this.status = statusCode.HttpStatus[404].NOT_FOUND.status;
					this.message = statusCode.HttpStatus[404].NOT_FOUND.message;
					break;
				case ServiceNotFoundError:
					this.statusCode = 404;
					this.status = statusCode.HttpStatus[404].NOT_FOUND.status;
					this.message = statusCode.HttpStatus[404].NOT_FOUND.message;
					break;
				case ValidationError:
					this.statusCode = 422;
					this.status = statusCode.HttpStatus[422].UNPROCESSABLE_ENTITY.status;
					this.message = statusCode.HttpStatus[422].UNPROCESSABLE_ENTITY.message;
					break;
				case RequestTimeoutError:
					this.statusCode = 504;
					this.status = statusCode.HttpStatus[504].GATEWAY_TIMEOUT.status;
					this.message = statusCode.HttpStatus[504].GATEWAY_TIMEOUT.message;
					break;
				case TypeError:
					this.statusCode = 581;
					this.status = statusCode.HttpStatus[581].TYPE_ERROR.status;
					this.message = statusCode.HttpStatus[581].TYPE_ERROR.message;
					break;
				case RangeError:
					this.statusCode = 582;
					this.status = statusCode.HttpStatus[582].RANGE_ERROR.status;
					this.message = statusCode.HttpStatus[582].RANGE_ERROR.message;
					break;
				case ReferenceError:
					this.statusCode = 583;
					this.status = statusCode.HttpStatus[583].REF_ERROR.status;
					this.message = statusCode.HttpStatus[583].REF_ERROR.message;
					break;
				default:
					switch (code) {
						case 507: // INSUFFICIENT_STORAGE
							this.statusCode = code;
							this.status = statusCode.HttpStatus[507].INSUFFICIENT_STORAGE.status;
							this.message = statusCode.HttpStatus[507].INSUFFICIENT_STORAGE.message;
							break;
						case 501: // NOT_IMPLEMENTED
							this.statusCode = code;
							this.status = statusCode.HttpStatus[501].NOT_IMPLEMENTED.status;
							this.message = statusCode.HttpStatus[501].NOT_IMPLEMENTED.message;
							break;
						case 509: // BANDWIDTH_LIMIT_EXCEEDED
							this.statusCode = code;
							this.status = statusCode.HttpStatus[509].BANDWIDTH_LIMIT_EXCEEDED.status;
							this.message = statusCode.HttpStatus[509].BANDWIDTH_LIMIT_EXCEEDED.message;
							break;
						case 505: // HTTP_VERSION_NOT_SUPPORTED
							this.statusCode = code;
							this.status = statusCode.HttpStatus[505].HTTP_VERSION_NOT_SUPPORTED.status;
							this.message = statusCode.HttpStatus[505].HTTP_VERSION_NOT_SUPPORTED.message;
							break;
						default:
							this.statusCode = 500;
							this.status = statusCode.HttpStatus[500].INTERNAL_SERVER_ERROR.status;
							this.message = statusCode.HttpStatus[500].INTERNAL_SERVER_ERROR.message;
							break;
					}
			}
		} else {
			this.statusCode = 500;
			this.status = statusCode.HttpStatus[500].INTERNAL_SERVER_ERROR.status;
			this.message = statusCode.HttpStatus[500].INTERNAL_SERVER_ERROR.message;
		}
	}
}

module.exports = ConvertError;
