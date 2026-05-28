/**
 * @module AuthenticationManager
 * @description Handles JWT based authentication & authorization
 * @author KenySushant
 */
const jwt = require("jsonwebtoken");
const util = require("util");
const { configurationFactory } = require("./../../factories");
const encryption = require("./../encryption_manager");
const configuration = configurationFactory().app_config;
const response = require("./../response_manager");
const statusCode = require("./../status-code_manager");

// Decrypt - JWT secret key
configuration.JWTSecretKey = encryption.decrypt(configuration.JWTSecretKey);

const authentication = {
	sign: util.promisify(jwt.sign),
	verify: util.promisify(jwt.verify),
	decode: util.promisify(jwt.decode),
};

/**
 * Generate and returns token for Employee
 *
 * @param {Object} employee User information like "employeeId", "employeeName", "email", "createdDateTime", "createdBy", "isActive", "country"
 * @param {Array} permissions User permissions
 * @returns {String} Token
 */
module.exports.generateTokenForEmployee = async function (employee) {
	const sign = (Object.prototype.hasOwnProperty.call(employee, "applicationAlphId")) ? { user: employee } : { employee };
	const token = await authentication.sign(sign, configuration.JWTSecretKey, {
		algorithm: "HS256",
		expiresIn: "3h",
		issuer: "VFS - Auth Service",
		audience: configuration.applicationId,
		subject: (Object.prototype.hasOwnProperty.call(employee, "applicationAlphId")) ? employee.userId : employee.employeeId
	});

	return token;
};

/**
 * Generate and returns token for Employee
 *
 * @param {Object} employee User information like "employeeId", "employeeName", "email", "createdDateTime", "createdBy", "isActive", "country"
 * @param {Array} permissions User permissions
 * @returns {String} Token
 */
module.exports.generateTokenForOnline = async function (employee) {
	const sign = (Object.prototype.hasOwnProperty.call(employee, "applicationAlphId")) ? { user: employee } : { employee };
	const token = await authentication.sign(sign, configuration.JWTSecretKey, {
		algorithm: "HS256",
		expiresIn: "3h",
		issuer: "VFS",
		audience: "aud",
		subject: "Auth Service"
	});

	return token;
};

/**
 * Verify user token with respect to Algorithm, Expiry, Issuer, etc
 *
 * @param {String} encodedToken Token
 * @returns {Object} Decoded Token
 */
module.exports.verifyToken = async function (encodedToken) {
	try {
		const parts = encodedToken.split(".");
		const header = JSON.parse(Buffer.from(parts[0], "base64"));
		const payload = Buffer.from(parts[1], "base64");
		const schema = header.alg;

		switch (schema) {
			case "HS256":
				await authentication.verify(encodedToken, configuration.JWTSecretKey, {
					algorithm: "HS256",
					expiresIn: "3h",
					issuer: "VFS - Auth Service",
					audience: configuration.applicationId,
				});
				break;

			default:
				throw new Error("Invalid algorithm of the token");
		}

		const decodedJWT = JSON.parse(payload);

		const now = Math.round(new Date().getTime() / 1000);

		if (decodedJWT.nbf && decodedJWT.nbf > now) throw new Error("Invalid Not before claim");

		return decodedJWT;
	} catch (error) {
		if (error.message === "TOKEN_REVOKED") {
			throw new response.error.APIError(statusCode.HttpStatus[401].JWT_IS_REVOKED);
		}

		if (error.name) {
			throw new response.error.APIError(statusCode.HttpStatus[401].INVALID_USER);
		}

		if (new RegExp("Unexpected token", "ig").test(error.message)) {
			return false;
		}

		if (new RegExp("jwt issuer invalid", "ig").test(error.message)) {
			throw new response.error.APIError(statusCode.HttpStatus[401].INVALID_JWT_ISSUER);
		}

		throw error;
	}
};

/**
 * Private method: Don't use this method directly this method is used by token generation methods
 *
 * @param {Object} request HTTP request
 * @returns {String} Decoded Token
 */
module.exports.decodeJWT = function (request) { // eslint-disable-line no-underscore-dangle
	const token = request.headers.authorization;

	if (!token) {
		throw new response.error.APIError(statusCode.HttpStatus[401].CANNOT_FIND_TOKEN);
	}

	return this.verifyToken(token);
};
