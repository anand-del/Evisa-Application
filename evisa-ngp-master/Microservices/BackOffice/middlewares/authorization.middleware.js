/**
 * @module AuthorizationMiddlewares
 * @description Middlewares related to authorization
 * @author KenySushant
 */
const { authentication, response, statusCode } = require("./../utility");
const { authenticationRepository } = require("./../repositories");
const { configurationFactory } = require("./../factories");
const configuration = configurationFactory().app_config;

/**
 *	Authorize Online User
 *
 * @param {Object} ctx - Request context
 * @param {Object} route - Request URL
 * @param {Object} req - HTTP Request
 * @param {Object} res - HTTP Response
 * @throws {BadRequestError} - If the client is 'undefined'
 * @throws {NotFoundError} - If the client doesn't belongs to EVisa
 * @returns {objet} Context
 */
module.exports.authorize = async (ctx, route, req, res) => { // eslint-disable-line no-unused-vars
	try {
		// Check if the current URL is excluded from Authorization
		if (configuration.excludeAuthorizationURLs.some(e => new RegExp(e).test(req.parsedUrl))) return ctx;

		if (new RegExp("logout", "ig").test(req.parsedUrl)) {
			if (!req.headers.authorization) {
				throw new response.error.APIError(statusCode.HttpStatus[401].UNAUTHORIZED);
			}
			ctx.meta.token = req.headers.authorization;
		}

		// Validate token
		const data = await authentication.decodeJWT(req);
		if (!data) throw new response.error.APIError(statusCode.HttpStatus[401].UNAUTHORIZED);

		const { multitenancyId, cultureCode, client, employeeId } = data.employee;

		if (!multitenancyId || !cultureCode || !client || !employeeId) throw new response.error.APIError(statusCode.HttpStatus[401].UNAUTHORIZED);
		// Validate if the token is revoked
		const revoked = await authenticationRepository.isBlackListed({
			token: req.headers.authorization,
			multitenancyId: data.employee.multitenancyId,
			client: data.employee.client
		});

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
