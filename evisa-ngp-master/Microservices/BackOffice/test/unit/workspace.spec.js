/**
 * @module WorkspaceTestSuite
 * @description Test Suite for Workspace Service
 * @author KenySushant
 */
"use strict";

const { ServiceBroker } = require("moleculer");
const { commonUtility } = require("./../../utility");
const WorkspaceService = require("./../../services/v1.workspace.service");

describe("Test 'workspace' service", () => {
	const workspaceServiceBroker = new ServiceBroker({ nodeID: "workspace-service-node", logger: false, transporter: "NATS" });

	workspaceServiceBroker.createService(WorkspaceService);

	beforeAll(async () => {
		await workspaceServiceBroker.start();
	});

	afterAll(async () => {
		await workspaceServiceBroker.stop();
	});

	const randomString = commonUtility.getRandomString();
	const uuid = commonUtility.getUniqueID();

	// TODO Make this dynamic once the mocks are created
	const workspaceTabs = ["Assigned", "Completed", "New"];

	// TODO Uncomment this after all the databases are synchronized
	// const clients = commonUtility.getAllClients();
	// const client = commonUtility.getRandomElementFromArray(clients);

	// TODO Remove this after all the databases are synchronized
	const client = { name: "cze", multitenancyId: 1 };

	/**
	 * Test 'v1.workspace.getWorkspaceDetails' method of Workspace Service
	 */
	describe("Test 'v1.workspace.getWorkspaceDetails' action", () => {
		it("should check if client is present", async () => {
			try {
				await workspaceServiceBroker.call("v1.workspace.getWorkspaceDetails", null, {
					meta: {
						details: {
							employee: {
								employeeId: randomString,
								multitenancyId: client.multitenancyId
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should check if client is valid", async () => {
			try {
				await workspaceServiceBroker.call("v1.workspace.getWorkspaceDetails", {
					client: randomString
				}, {
					meta: {
						details: {
							employee: {
								employeeId: randomString,
								multitenancyId: client.multitenancyId
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove static employeeId after creating mocks
		it("should return workspace counts", async () => {
			const details = await workspaceServiceBroker.call("v1.workspace.getWorkspaceDetails", {
				client: client.name
			}, {
				meta: {
					details: {
						employee: {
							employeeId: "CBE8847D-7B9C-4971-81A7-8A236DA76B02",
							multitenancyId: client.multitenancyId
						}
					}
				}
			});

			expect(details).toBeTruthy();
			expect(Array.isArray(details)).toBeTruthy();

			details.forEach(e => {
				expect(e).toHaveProperty("status");
				expect(e).toHaveProperty("dataCount");
			});
		});
	});

	/**
	 * Test 'v1.workspace.getApplicationsSummary' method of Workspace Service
	 */
	workspaceTabs.forEach(workspaceTab => {
		describe("Test 'v1.workspace.getApplicationsSummary' action", () => {
			it("should check if client is present", async () => {
				try {
					await workspaceServiceBroker.call("v1.workspace.getApplicationsSummary", {
						workspaceTab,
					}, {
						meta: {
							details: {
								employee: {
									employeeId: randomString,
									multitenancyId: client.multitenancyId
								}
							}
						}
					});
				} catch (error) {
					expect(error.message).toBe("Parameters validation error!");
				}
			});

			it("should check if client is valid", async () => {
				try {
					await workspaceServiceBroker.call("v1.workspace.getApplicationsSummary", {
						client: randomString,
						workspaceTab,
					}, {
						meta: {
							details: {
								employee: {
									employeeId: randomString,
									multitenancyId: client.multitenancyId
								}
							}
						}
					});
				} catch (error) {
					expect(error.message).toBe("Parameters validation error!");
				}
			});

			it("should check if workspace tab is present", async () => {
				try {
					await workspaceServiceBroker.call("v1.workspace.getApplicationsSummary", {
						client: randomString
					}, {
						meta: {
							details: {
								employee: {
									employeeId: randomString,
									multitenancyId: client.multitenancyId
								}
							}
						}
					});
				} catch (error) {
					expect(error.message).toBe("Parameters validation error!");
				}
			});

			// TODO Remove static employeeId after creating mocks
			it("should return workspace counts", async () => {
				const details = await workspaceServiceBroker.call("v1.workspace.getApplicationsSummary", {
					client: client.name,
					workspaceTab,
				}, {
					meta: {
						details: {
							employee: {
								employeeId: "CBE8847D-7B9C-4971-81A7-8A236DA76B02",
								multitenancyId: client.multitenancyId
							}
						}
					}
				});

				expect(details).toBeTruthy();
				expect(Array.isArray(details)).toBeTruthy();

				details.forEach(e => {
					expect(e).toHaveProperty("status");
					expect(e).toHaveProperty("dataCount");
				});
			});
		});
	});

	/**
	 * Test 'v1.workspace.getVAFDetails' method of Workspace Service
	 */
	describe("Test 'v1.workspace.getVAFDetails' action", () => {
		it("should check if client is present", async () => {
			try {
				await workspaceServiceBroker.call("v1.workspace.getVAFDetails", {
					applicationAlphId: uuid
				}, {
					meta: {
						details: {
							employee: {
								employeeId: "CBE8847D-7B9C-4971-81A7-8A236DA76B02",
								multitenancyId: client.multitenancyId,
								languageCode: "en"
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should check if client is valid", async () => {
			try {
				await workspaceServiceBroker.call("v1.workspace.getVAFDetails", {
					applicationAlphId: uuid,
					client: randomString
				}, {
					meta: {
						details: {
							employee: {
								employeeId: "CBE8847D-7B9C-4971-81A7-8A236DA76B02",
								multitenancyId: client.multitenancyId,
								languageCode: "en"
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should check if applicationAlphId is present", async () => {
			try {
				await workspaceServiceBroker.call("v1.workspace.getVAFDetails", {
					client: client.name
				}, {
					meta: {
						details: {
							employee: {
								employeeId: "CBE8847D-7B9C-4971-81A7-8A236DA76B02",
								multitenancyId: client.multitenancyId,
								languageCode: "en"
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove static data after creating mocks
		it("should return VAF details", async () => {
			const vafDetails = await workspaceServiceBroker.call("v1.workspace.getVAFDetails", {
				applicationAlphId: "A8097DBF-AD79-46EA-99ED-BA18A7C2A856",
				client: client.name
			}, {
				meta: {
					details: {
						employee: {
							employeeId: "CBE8847D-7B9C-4971-81A7-8A236DA76B02",
							multitenancyId: client.multitenancyId,
							languageCode: "en"
						}
					}
				}
			});

			expect(typeof vafDetails).toBe("object");
			expect(Object.keys(vafDetails).length).toBeGreaterThan(1);
			expect(vafDetails).toHaveProperty("passportInformation");
			expect(vafDetails).toHaveProperty("travelInformation");
			expect(vafDetails).toHaveProperty("accommodationInformation");
			expect(vafDetails).toHaveProperty("vafInformation");
			expect(vafDetails).toHaveProperty("eligibilityCriteria");
		});
	});

	/**
	 * Test 'v1.workspace.updateVAFDetails' method of Workspace Service
	 */
	describe("Test 'v1.workspace.updateVAFDetails' action", () => {
		it("should check if client is present", async () => {
			try {
				await workspaceServiceBroker.call("v1.workspace.updateVAFDetails", {
					applicationAlphId: uuid,
					passportInformation: {},
					travelInformation: {},
					accommodationInformation: {},
					vafInformation: {},
				}, {
					meta: {
						details: {
							employee: {
								employeeId: "CBE8847D-7B9C-4971-81A7-8A236DA76B02",
								multitenancyId: client.multitenancyId,
								languageCode: "en"
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should check if client is valid", async () => {
			try {
				await workspaceServiceBroker.call("v1.workspace.updateVAFDetails", {
					client: randomString,
					applicationAlphId: uuid,
					passportInformation: {},
					travelInformation: {},
					accommodationInformation: {},
					vafInformation: {},
				}, {
					meta: {
						details: {
							employee: {
								employeeId: "CBE8847D-7B9C-4971-81A7-8A236DA76B02",
								multitenancyId: client.multitenancyId,
								languageCode: "en"
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should check if applicationAlphId is present", async () => {
			try {
				await workspaceServiceBroker.call("v1.workspace.updateVAFDetails", {
					client: randomString,
					passportInformation: {},
					travelInformation: {},
					accommodationInformation: {},
					vafInformation: {},
				}, {
					meta: {
						details: {
							employee: {
								employeeId: "CBE8847D-7B9C-4971-81A7-8A236DA76B02",
								multitenancyId: client.multitenancyId,
								languageCode: "en"
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove static data after creating mocks
		it("should update VAF details", async () => {
			const now = new Date().toString();
			const acknowledgement = await workspaceServiceBroker.call("v1.workspace.updateVAFDetails", {
				client: client.name,
				applicationAlphId: "A8097DBF-AD79-46EA-99ED-BA18A7C2A856",
				passportInformation: {
					givenName: `57E1ED5C ${now}`,
				},
				travelInformation: {
					arrivalDate: "2020-02-12T00:00:00.000Z",
				},
				accommodationInformation: {
					accommodationOrOwnerName: `F41AD8A4 ${now}`,
				},
				vafInformation: {
					fatherName: `FatherName - Test ${now}`,
				},
			}, {
				meta: {
					details: {
						employee: {
							employeeId: "CBE8847D-7B9C-4971-81A7-8A236DA76B02",
							multitenancyId: client.multitenancyId,
							languageCode: "en"
						}
					}
				}
			});

			expect(typeof acknowledgement).toBe("object");
			expect(Object.keys(acknowledgement).length).toBeGreaterThan(1);
			expect(acknowledgement).toHaveProperty("message");
			expect(acknowledgement).toHaveProperty("data");
			expect(acknowledgement.message).toBe("Success");
			expect(acknowledgement.data).toBe("Data updated successfully");
		});
	});
});
