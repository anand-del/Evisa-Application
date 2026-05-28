/**
 * @module AuthorizationMiddlewares
 * @description Middlewares related to authorization
 * @author KenySushant
 */
const { authentication, response, statusCode } = require("./../utility");
const { userRepository } = require("./../repositories");
const { configurationFactory } = require("../factories");
const configuration = configurationFactory();
const appConfig = configuration.app_config;


/**
 *	Authorize Online User
 *
 * @param {Object} ctx - Request context
 * @param {Object} route - Request URL
 * @param {Object} req - HTTP Request
 * @param {Object} res - HTTP Response
 * @throws {BadRequestError} - If the client is 'undefined'
 * @throws {NotFoundError} - If the client doesn't belongs to EVisa
 * @returns {object} Context
 */
module.exports.authorize = async (ctx, route, req) => {
	try {
		if(configuration.app_config.auth_api_url.some(e => new RegExp(e).test(req.parsedUrl))) {
			if (!req.headers.authorization) {
				throw new response.error.APIError(statusCode.HttpStatus[401].UNAUTHORIZED);
			} else {
				const auth = "Basic " + Buffer.from(appConfig.MALTA_API.userName +":" + appConfig.MALTA_API.password).toString("base64");
				if(req.headers.authorization == auth) {
					return;
				} else {
					throw new response.error.APIError(statusCode.HttpStatus[401].CANNOT_FIND_TOKEN);
				}
			}
		}
		// Validate token
		if (configuration.app_config.exclude_authorization_urls.some(e => new RegExp(e).test(req.parsedUrl))) return;

		if (new RegExp("logout", "ig").test(req.parsedUrl)) {
			if (!req.headers.authorization) {
				throw new response.error.APIError(statusCode.HttpStatus[401].UNAUTHORIZED);
			}
			ctx.meta.token = req.headers.authorization;
		}
		if (new RegExp("notification", "ig").test(req.parsedUrl)) {
			ctx.meta.headers = req.headers;
			return;
		}
		const data = await authentication.decodeJWT(req);

		if (!data || !data.user) throw new response.error.APIError(statusCode.HttpStatus[401].UNAUTHORIZED);

		const { multitenancyId, cultureCode, client, userId } = data.user;

		if (!multitenancyId || !cultureCode || !client || !userId) throw new response.error.APIError(statusCode.HttpStatus[401].UNAUTHORIZED);

		// Validate if the token is revoked
		const revoked = await userRepository.isBlackListed({
			token: req.headers.authorization,
			multitenancyId,
		}, client);

		if (revoked) throw new response.error.APIError(statusCode.HttpStatus[401].TOKEN_IS_REVOKED);
		ctx.meta.details = data;
		return ctx;
	} catch (error) {
		if (error.name === "TokenExpiredError") {
			throw new response.error.APIError(statusCode.HttpStatus[401].UNAUTHORIZED);
		}
		throw error;
	}
};
