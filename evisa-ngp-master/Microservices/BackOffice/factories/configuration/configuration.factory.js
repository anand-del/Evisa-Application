/* eslint-disable require-jsdoc */
/**
 * @module ConfigurationFactory
 * @memberof module:Factories
 * @description Factory for Configuration
 * @author KenySushant
 */
const fs = require("fs");
const path = require("path");

const environment = process.env.NODE_ENV;

/**
 * Factory function to get the configuration with respect to Node Environment
 *
 * @function ConfigurationFactory
 * @returns {Object} Configuration
 *
 * @example
 * const { configurationFactory } = require("./factories");
 * const configuration = configurationFactory();
 */
module.exports = () => {
	try {
		const app_config = readParseJsonFile("app_config.json" );
		const aws_config = readParseJsonFile("aws_config.json" );
		const database_config = readParseJsonFile("database_config.json" );
		return {
			app_config: app_config,
			aws_config: aws_config,
			database_config: database_config
		};

	} catch ( err ) {
		throw new Error( "Invalid Node environment" );

	}
};

const readParseJsonFile = (fileName)=>{
	return  JSON.parse( fs.readFileSync( path.join( __dirname,"..","..","environments",environment,fileName ),"utf-8" ) );
};
