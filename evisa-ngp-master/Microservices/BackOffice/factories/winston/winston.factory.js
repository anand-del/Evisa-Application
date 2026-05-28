/**
 * @module WinstonFactory
 * @memberof module:Factories
 * @description Factory for Winston
 * @author KenySushant
 */
const winston = require("winston");
require("winston-daily-rotate-file");
const path = require("path");
const fs = require("fs");
const moment = require("moment");

const environment = process.env.NODE_ENV;

// Create log directory if not present
if (!fs.existsSync(path.join(process.cwd(), "logs"))) {
	fs.mkdirSync(path.join(process.cwd(), "logs"));
}

/**
 * Factory function to get the winston with respect to Node Environment
 *
 * @function winstonFactory
 * @returns {Object} Winston
 *
 * @example
 * const { winstonFactory } = require("./factories");
 * const winston = winstonFactory();
 */
module.exports = () => {
	switch (environment) {
		case "develop": {
			return null;
		}

		case "staging": {
			const logger = {
				type: "Winston",
				options: {
					winston: {
						transports: [
							new winston.transports.Console(),
							new (winston.transports.DailyRotateFile)({
								name: "Errors",
								filename: path.join(process.cwd(), "logs", "error.log"),
								datePattern: "YYYY-MM-DD",
								zippedArchive: true,
								level: "error",
								timestamp: () => moment(),
							}),
							new (winston.transports.DailyRotateFile)({
								name: "Warning",
								filename: path.join(process.cwd(), "logs", "warnings.log"),
								datePattern: "YYYY-MM-DD",
								zippedArchive: true,
								level: "warn",
								timestamp: () => moment(),
							}),
							new (winston.transports.DailyRotateFile)({
								name: "Info",
								filename: path.join(process.cwd(), "logs", "info.log"),
								datePattern: "YYYY-MM-DD",
								zippedArchive: true,
								level: "info",
								timestamp: () => moment(),
							}),
						]
					}
				}
			};
			return logger;
		}

		case "uat": {
			const logger = {
				type: "Winston",
				options: {
					winston: {
						transports: [
							new winston.transports.Console(),
							new (winston.transports.DailyRotateFile)({
								name: "Errors",
								filename: path.join(process.cwd(), "logs", "error.log"),
								datePattern: "YYYY-MM-DD",
								zippedArchive: true,
								level: "error",
								timestamp: () => moment(),
							}),
							new (winston.transports.DailyRotateFile)({
								name: "Warning",
								filename: path.join(process.cwd(), "logs", "warnings.log"),
								datePattern: "YYYY-MM-DD",
								zippedArchive: true,
								level: "warn",
								timestamp: () => moment(),
							}),
							new (winston.transports.DailyRotateFile)({
								name: "Info",
								filename: path.join(process.cwd(), "logs", "info.log"),
								datePattern: "YYYY-MM-DD",
								zippedArchive: true,
								level: "info",
								timestamp: () => moment(),
							}),
						]
					}
				}
			};
			return logger;
		}

		case "production": {
			const logger = {
				type: "Winston",
				options: {
					winston: {
						transports: [
							new winston.transports.Console(),
							new (winston.transports.DailyRotateFile)({
								name: "Errors",
								filename: path.join(process.cwd(), "logs", "error.log"),
								datePattern: "YYYY-MM-DD",
								zippedArchive: true,
								level: "error",
								timestamp: () => moment(),
							}),
							new (winston.transports.DailyRotateFile)({
								name: "Warning",
								filename: path.join(process.cwd(), "logs", "warnings.log"),
								datePattern: "YYYY-MM-DD",
								zippedArchive: true,
								level: "warn",
								timestamp: () => moment(),
							}),
							new (winston.transports.DailyRotateFile)({
								name: "Info",
								filename: path.join(process.cwd(), "logs", "info.log"),
								datePattern: "YYYY-MM-DD",
								zippedArchive: true,
								level: "info",
								timestamp: () => moment(),
							}),
						]
					}
				}
			};
			return logger;
		}

		default:
			throw new Error("Invalid Node environment");
	}
};
