/**
 * @module MasterTestSuite
 * @description Test Suite for Master Service
 * @author KenySushant
 */
"use strict";

const { ServiceBroker } = require("moleculer");
const { commonUtility } = require("./../../utility");
const MasterService = require("./../../services/v1.master.service");

describe("Test 'master' service", () => {
	const masterServiceBroker = new ServiceBroker({ nodeID: "master-service-node", logger: false, transporter: "NATS" });

	masterServiceBroker.createService(MasterService);

	beforeAll(async () => {
		await masterServiceBroker.start();
	});

	afterAll(async () => {
		await masterServiceBroker.stop();
	});

	const randomString = commonUtility.getRandomString();
	const languageCode = ["en"];
	const masterNames = ["nationality"];
	const masterName = commonUtility.getRandomElementFromArray(masterNames);
	const randomCountry = randomString;

	// TODO Uncomment this after all the databases are synchronized
	// const clients = commonUtility.getAllClients();
	// const client = commonUtility.getRandomElementFromArray(clients);

	// TODO Remove this after all the databases are synchronized
	const client = { name: "cze", multitenancyId: 1 };

	/**
	 * Test 'user.authenticate' method of User Service
	 */
	describe("Test 'v1.master.getMaster' action", () => {
		it("should check if client is present", async () => {
			try {
				await masterServiceBroker.call("v1.master.getMaster", {
					languageCode: commonUtility.getRandomElementFromArray(languageCode),
					masterName,
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should check if client is valid", async () => {
			try {
				await masterServiceBroker.call("v1.master.getMaster", {
					languageCode: commonUtility.getRandomElementFromArray(languageCode),
					masterName,
					client: randomCountry
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should check if languageCode is present", async () => {
			try {
				await masterServiceBroker.call("v1.master.getMaster", {
					masterName,
					client: client.name,
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should check if masterName is present", async () => {
			try {
				await masterServiceBroker.call("v1.master.getMaster", {
					languageCode: commonUtility.getRandomElementFromArray(languageCode),
					client: client.name
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should return master details", async () => {
			const details = await masterServiceBroker.call("v1.master.getMaster", {
				languageCode: commonUtility.getRandomElementFromArray(languageCode),
				masterName,
				client: client.name
			});

			expect(details).toBeTruthy();
		});
	});
});
