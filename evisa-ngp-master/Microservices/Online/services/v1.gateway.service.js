/**
 * @module GatewayService
 * @description API Gateway Service of the Online
 * @author KenySushant
 */
// @ts-check
"use strict";
const APIGateway = require("moleculer-web");
const compression = require("compression");
const helmet = require("helmet");
const frameguard = require("frameguard");
const xss = require("xss-clean");

const { response, commonUtility } = require("../utility");
const { authorize } = require("./../middlewares/authorization.middleware");
const { configurationFactory } = require("./../factories");
const configuration = configurationFactory().app_config;

const {
	documentRoutes,
	masterRoutes,
	authRoutes,
	paymentRoutes,
	applicationRoutes,
} = require("../routes");

module.exports = {
	mixins: [
		APIGateway,
	],

	// More info about settings: https://moleculer.services/docs/0.13/moleculer-web.html
	settings: {
		port: process.env.PORT || 3000,

		use: [
			compression(),
			helmet(),
			frameguard({ action: "deny" }),
			xss()
		],

		// Global CORS settings for all routes
		cors: {
			// Configures the Access-Control-Allow-Origin CORS header.
			origin: configuration.allowedOrigin,
			// Configures the Access-Control-Allow-Methods CORS header.
			methods: ["GET", "OPTIONS", "POST"],
			// Configures the Access-Control-Allow-Headers CORS header.
			allowedHeaders: "*",
			// Configures the Access-Control-Expose-Headers CORS header.
			exposedHeaders: [],
			// Configures the Access-Control-Allow-Credentials CORS header.
			credentials: false,
			// Configures the Access-Control-Max-Age CORS header.
			maxAge: 3600
		},

		rateLimit: {
			// How long to keep record of requests in memory (in milliseconds).
			// Defaults to 60000 (1 min)
			window: 10 * 100,

			// Max number of requests during window. Defaults to 30
			limit: 100,

			// Set rate limit headers to response. Defaults to false
			headers: true,

			// Function used to generate keys. Defaults to:
			key: (req) => {
				return req.headers["x-forwarded-for"] ||
					req.connection.remoteAddress ||
					req.socket.remoteAddress ||
					req.connection.socket.remoteAddress;
			},
			//StoreFactory: CustomStore
		},

		routes: [{
			authorization: true,
			path: "/v1/api",
			aliases: {
				...documentRoutes,
				...masterRoutes,
				...authRoutes,
				...paymentRoutes,
				...applicationRoutes
			},

			/**
			 * On Before Call
			 *
			 * @param {Object} ctx User context
			 * @param {Object} route Route
			 * @param {Object} req Request
			 *
			 * @returns {*} Nothing
			 */
			onBeforeCall(ctx, route, req) {
				// Set request headers to context meta
				ctx.meta.userAgent = req.headers["user-agent"];
				ctx.meta.ipAddress = req.connection.localAddress || req.connection.remoteAddress;
			},
			/**
			 * On Error
			 * @param {Object} req Request
			 * @param {Object} res Response
			 * @param {Object} err Error
			 *
			 * @returns {*} Nothing
			 */
			onError(req, res, err) {
				// converting Error in common format
				const resp = new response.error.ConvertError(err);

				//  Error logging
				this.logger.error({
					method: req.method,
					path: req.parsedUrl,
					originalUrl: req.originalUrl,
					params: JSON.stringify(req.$params),
					ctx: JSON.stringify(req.$ctx.meta),
					err: JSON.stringify(err),
					statusCode: err.code,
					stack: err.stack,
				});

				res.setHeader("Content-type", "application/json; charset=utf-8");
				res.writeHead(resp.statusCode);
				res.end(JSON.stringify(resp, null, 2));
			},
			/**
			 * On After Call
			 *
			 * @param {Object} ctx User context
			 * @param {Object} route Route
			 * @param {Object} req Request
			 * @param {Object} res Response
			 * @param {Object} data Data
			 *
			 * @returns {*} Nothing
			 */
			onAfterCall(ctx, route, req, res, data) {
				res.setHeader("X-Frame-Options", "DENY");
				res.setHeader("cache-control", "no-cache, no-store, must-revalidate, private");
				res.setHeader("Pragma", "no-cache");
				res.setHeader("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; frame-src 'self'");
				if (data && commonUtility.isArray(data)) data = data[0];

				if (process.env.NODE_ENV !== "production" && this.logger && this.logger.info) {
					this.logger.info({
						method: req.method,
						path: req.parsedUrl,
						originalUrl: req.originalUrl,
						params: JSON.stringify(req.$params),
						ctx: JSON.stringify(req.$ctx.meta),
					});
				}
				// @ts-ignore
				return (ctx, res, data);
			}
		}],
	},
	methods: {
		authorize,
	},
};
