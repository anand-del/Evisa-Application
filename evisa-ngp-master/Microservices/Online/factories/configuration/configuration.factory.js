/**
 * @module ConfigurationFactory
 * @memberof module:Factories
 * @description Factory for Configuration
 * @author KenySushant
 */
const fs = require( "fs" );
const path = require( "path" );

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
		return {
			app_config: readParseJsonFile("app_config.json"),
			aws_config: readParseJsonFile("aws_config.json"),
			database_config: readParseJsonFile( "database_config.json")
		};

	} catch ( err ) {
		throw new Error( "Invalid Node environment" );

	}
};

/**
 * This function read the file and parse the content of the file
 * @param {String} fileName: The name of the file
 * @returns {any} Returns the content of the file
 */
const readParseJsonFile = (fileName)=>{
	return  JSON.parse( fs.readFileSync( path.join( __dirname,"..","..","environments",process.env.NODE_ENV,fileName ),"utf-8" ) );
};
