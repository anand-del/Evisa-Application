/**
 * @module AuthenticationManager
 * @description Handles JWT based authentication & authorization
 * @author KenySushant
 */
const jwt = require("jsonwebtoken");
const assert = require("assert");
const util = require("util");
const { configurationFactory } = require("./../../factories");
const encryption = require("./../encryption_manager");
const response = require("./../response_manager");
const statusCode = require("./../status-code_manager");
const configuration = configurationFactory();

// Decrypt - JWT secret key
configuration.app_config.jwt_secret_key = encryption.decrypt(configuration.app_config.jwt_secret_key, null);
const authentication = {
	sign: util.promisify(jwt.sign),
	verify: util.promisify(jwt.verify),
	decode: util.promisify(jwt.decode),
};

/**
 * Generate and returns token for User
 *
 * @param {Object} user User information like "userId", "userName", "email", "createdDateTime", "createdBy", "isActive", "client"
 * @returns {String} Token
 */
module.exports.generateTokenForUser = async (user) => {
	// Validate data before issuing a token
	const userData = ["userId", "client", "cultureCode", "multitenancyId"];
	assert.equal(typeof user, "object", "User must be an Object");
	assert.equal(Object.keys(user).sort().toString(), userData.sort().toString(), `User should include ${userData.toString()}`);
	if(user.client == "qat"){
		user.userId = encryption.encrypt(user.userId);
	}
	const token = await authentication.sign({ user }, configuration.app_config.jwt_secret_key, {
		algorithm: "HS256",
		expiresIn: "3h",
		issuer: "VFS",
		audience: "aud",
		subject: "Auth Service",
	});

	return token;
};

/**
 * Verify user token with respect to Algorithm, Expiry, Issuer, etc
 *
 * @param {String} encodedToken Token
 * @returns {Object} Decoded Token
 */
module.exports.verifyToken = async (encodedToken) => {
	try {
		const parts = encodedToken.split(".");
		const header = JSON.parse(Buffer.from(parts[0], "base64"));
		const payload = Buffer.from(parts[1], "base64");
		const schema = header.alg;

		switch (schema) {
			case "HS256":
				await authentication.verify(encodedToken, configuration.app_config.jwt_secret_key, {
					algorithm: "HS256",
					expiresIn: "3h",
					issuer: "VFS",
					audience: "aud",
					subject: "Auth Service",
				});
				break;

			default:
				throw new Error("Invalid algorithm of the token");
		}

		const decodedJWT = JSON.parse(payload);
		if(decodedJWT.user.client == "qat" && !decodedJWT.user.applicationAlphId){
			decodedJWT.user.userId = encryption.decrypt(decodedJWT.user.userId);
		}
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
module.exports.decodeJWT = (request) => {
	const token = request.headers.authorization;

	if (!token) {
		throw new response.error.APIError(statusCode.HttpStatus[401].CANNOT_FIND_TOKEN);
	}

	return this.verifyToken(token);
};
