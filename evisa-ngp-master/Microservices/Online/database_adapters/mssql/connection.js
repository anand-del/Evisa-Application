/**
 * @module MSSQLConnection
 * @description Process to execute SQL Queries
 * @author KenySushant
 */
const SQL = require("mssql");
const { configurationFactory } = require("./../../factories");
const { encryption, commonUtility, response } = require("./../../utility");
const configuration = configurationFactory();

const connections = {};

/**
 * Creates database connections for every client
 * Connects to the database
 *
 * @returns {undefined} Undefined
 *
 * @example
 * createConnections();
 */
const createConnections = async () => {
	try {
		const { clients } = configuration.database_config;
		for (let i = 0; i < clients.length; i++) {
			// Decrypt - Database configuration password
			 clients[i].databaseConfiguration.password = encryption.decrypt(
				clients[i].databaseConfiguration.password,
			 	null
			  );
			const pool = new SQL.ConnectionPool(clients[i].databaseConfiguration);
			connections[clients[i].name] = await pool.connect();
		}
	} catch (error) {
    console.error(error.stack); // eslint-disable-line
		process.exit(1);
	}
};

// creating database connections
createConnections();

/**
 * Executes query in Microsoft SQL Server
 *
 * @param {String} query Query to be executed
 * @param {String} inputArr Array containing input values
 * @param {String} client Client for firing query on the respective database
 * @returns {Object} Rows returned by SQL
 *
 * @example
 * const query = "SELECT * FROM MstUser WHERE userId = @userId";
 *
 * const inputArr = [
 *   { key: "userId", value: "foo" }
 * ];
 *
 * const client = "suriname";
 *
 * await executeQuery(query, inputArr, client);
 */
module.exports.executeQuery = async (query, inputArr, client) => {
	try {
		if (!commonUtility.checkIfDataExists(connections)) {
			await createConnections();
		}
		const connection = connections[client];
		let request = new SQL.Request(connection);

		if (inputArr.length) {
			inputArr.forEach((obj) => {
				request = request.input(obj.key, obj.value);
			});
		}
		const result = await request.query(query);
		return result;
	} catch (error) {
		throw new response.error.databaseError(error);
	}
};

/**
 * Executes stored procedure in Microsoft SQL Server
 *
 * @param {String} SP Stored procedure to be executed
 * @param {String} inputArr Array containing input values
 * @param {String} client Client for firing query on the respective database
 * @returns {Object} Rows returned by SQL
 *
 * @example
 * const query = "SP_CREATE_DASHBOARD";
 *
 * const inputArr = [
 *	 { key: "dashboardName", value: "foo" }
 * ];
 *
 * const client = "suriname";
 *
 * await executeQuery(query, inputArr, client);
 */
module.exports.executeStoredProcedure = async (SP, inputArr, client) => {
	try {
		if (!commonUtility.checkIfDataExists(connections)) {
			await createConnections();
		}
		const connection = connections[client];
		let request = new SQL.Request(connection);

		if (inputArr.length) {
			inputArr.forEach((obj) => {
				request = request.input(obj.key, obj.value);
			});
		}
		const result = await request.execute(SP);
		return result;
	} catch (error) {
		throw new response.error.databaseError(error);
	}
};
