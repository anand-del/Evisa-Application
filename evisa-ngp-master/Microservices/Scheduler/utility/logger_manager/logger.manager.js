/**
 * Created by kanchana on 30/04/2020.
 */

'use strict';

const logger = module.exports;

const winston = require('winston');
const fs = require('fs');
const { commonUtility } = require( "../../utility" );
const config = require('../../configuration/configuration')();

const logDir = 'applicationlog';

let loglevels = [
	{
		name: 'errorlogfile',
		filename: 'error.log',
		level: 'error'
	}, {
		name: 'infologfile',
		filename: 'results.log',
		level: 'info'
	}, {
		name: 'securityCheckLog',
		filename: 'securityCheckLog.log',
		level: 'warn'
	}
];
// Create the log directory if it does not exist
if (!fs.existsSync(logDir)) {
	fs.mkdirSync(logDir);
}

let logOptions = (data) => {
	return {
		name: data.name,
		filename: process.cwd() + '/applicationlog/-' + data.filename,
		datePattern: 'YYYY-MM-DD',
		zippedArchive: true,
		level: data.level,
		timestamp: function () {
			return commonUtility.getCurrentDate(undefined);
		}
	}
};


let transport = [new (winston.transports.Console)({
	colorize: true
})];

if (config.enable_logger_for_production) {

	transport.push(new (require('winston-daily-rotate-file'))(logOptions(loglevels[0])));

} else {
	for (let i = 0; i < loglevels.length; i++) {
		transport.push(new (require('winston-daily-rotate-file'))(logOptions(loglevels[i])));
	}
}

let genericLogger = winston.createLogger({
	transports: transport
});

logger.info = function (msg) {
	genericLogger.info(JSON.stringify(msg));
};

logger.error = function (msg) {
	genericLogger.error(JSON.stringify(msg));
};

logger.warn = function (msg) {
	genericLogger.warn(JSON.stringify(msg));
};