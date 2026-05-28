"use strict";

const { ServiceBroker } = require("moleculer");
const ChecklistService = require("./../../services/v1.checklist.service");
const { commonUtility } = require("./../../utility");

describe("Test 'v1.checklist' service", () => {
	const checklistServiceBroker = new ServiceBroker({ nodeID: "checklist-service-node", logger: false, transporter: "NATS" });

	checklistServiceBroker.createService(ChecklistService);

	beforeAll(async () => {
		await checklistServiceBroker.start();
	});

	afterAll(async () => {
		await checklistServiceBroker.stop();
	});

	const languageCode = ["en"];
	const randomString = commonUtility.getRandomString();


	// TODO Uncomment this after all the databases are synchronized
	// const clients = commonUtility.getAllClients();
	// const client = commonUtility.getRandomElementFromArray(clients);

	// TODO Remove this after all the databases are synchronized
	const client = { name: "cze", multitenancyId: 1 };


	/**
	 * Test 'v1.checklist.getChecklist' method of Checklist Service
	 */
	describe("Test 'v1.checklist.getChecklist' action", () => {
		// TODO remove static data after creating mocks
		it("should check if client is present", async () => {
			try {
				await checklistServiceBroker.call("v1.checklist.getChecklist", null, {
					meta: {
						details: {
							employee: {
								multitenancyId: client.multitenancyId,
								languageCode: commonUtility.getRandomElementFromArray(languageCode),
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO remove static data after creating mocks
		it("should check if client is valid", async () => {
			try {
				await checklistServiceBroker.call("v1.checklist.getChecklist", {
					client: randomString
				}, {
					meta: {
						details: {
							employee: {
								multitenancyId: client.multitenancyId,
								languageCode: commonUtility.getRandomElementFromArray(languageCode),
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO remove static data after creating mocks
		it("should check if client is valid", async () => {
			try {
				await checklistServiceBroker.call("v1.checklist.getChecklist", {
					client: randomString
				}, {
					meta: {
						details: {
							employee: {
								multitenancyId: client.multitenancyId,
								languageCode: commonUtility.getRandomElementFromArray(languageCode),
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO remove static data after creating mocks
		it("should return checklist by status", async () => {
			const checklist = await checklistServiceBroker.call("v1.checklist.getChecklist", {
				client: client.name
			}, {
				meta: {
					details: {
						employee: {
							multitenancyId: client.multitenancyId,
							languageCode: commonUtility.getRandomElementFromArray(languageCode),
						}
					}
				}
			});

			expect(checklist).toBeTruthy();
			expect(typeof checklist).toBe("object");
		});
	});
});
