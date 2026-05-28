const { MoleculerError } = require("moleculer").Errors;

/**
 * APIError Abstract Class
 *
 */
class CustomError extends MoleculerError
{

	/**
	 * CustomError Class
 	 *
 	 */
	constructor() {
		super();
		if (this.constructor == CustomError) {
			throw new Error("Abstract classes can't be instantiated.");
		}
	}

	/**
	 * serializeErrors
 	 * @Return {Array} message array.
 	 */
	serializeErrors() {
		throw new Error("Method 'serializeErrors()' must be implemented.");
	}
}

module.exports = CustomError;


