const SQL = require("mssql");
const { encryption, commonUtility } = require("../utility");
const configuration = require("../configuration/configuration")()

const connections = {};

const createConnections = async () => {
	try {
		const { clients } = configuration;
		for (let i = 0; i < clients.length; i++) {
			// Decrypt - Database configuration password
			clients[i].databaseConfiguration.password = encryption.decrypt(clients[i].databaseConfiguration.password);

			const pool = new SQL.ConnectionPool(clients[i].databaseConfiguration);
            connections[clients[i].name] = await pool.connect();
            console.log(`${i+1}. Connected to ${clients[i].name}`)
		}
		require("../generic")(Object.keys(connections));
		require("../non-generic")(Object.keys(connections));
	} catch (error) {
		console.error(error.stack); // eslint-disable-line
		process.exit(1);
	}
};

createConnections();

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
		let err = new Error(error.message);
		err.status = 500;
		throw err;
	}
};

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
		let err = new Error(error.message);
		err.status = 500;
		throw err;
	}
};
