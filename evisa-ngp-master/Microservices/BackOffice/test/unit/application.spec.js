/**
 * @module ApplicationTestSuite
 * @description Test Suite for Application Service
 * @author KenySushant
 */
"use strict";

const { ServiceBroker } = require("moleculer");
const { commonUtility } = require("../../utility");
const ApplicationService = require("../../services/v1.application.service");

describe("Test 'application' service", () => {
	const applicationServiceBroker = new ServiceBroker({ nodeID: "application-service-node", logger: false, transporter: "NATS" });

	applicationServiceBroker.createService(ApplicationService);

	beforeAll(async () => {
		await applicationServiceBroker.start();
	});

	afterAll(async () => {
		await applicationServiceBroker.stop();
	});

	// TODO Make this dynamic once the mocks are created
	const randomString = commonUtility.getRandomString();
	const randomNumber = commonUtility.getRandomNumber(1, 10);
	const uuid = commonUtility.getUniqueID();

	// TODO Uncomment this after all the databases are synchronized
	// const clients = commonUtility.getAllClients();
	// const client = commonUtility.getRandomElementFromArray(clients);

	// TODO Remove this after all the databases are synchronized
	const client = { name: "cze", multitenancyId: 1 };

	/**
	 * Test 'v1.application.assignApplicationsToAppraisee' method of Application Service
	 */
	describe("Test 'v1.application.assignApplicationsToAppraisee' action", () => {
		it("should check if client is present", async () => {
			try {
				await applicationServiceBroker.call("v1.application.assignApplicationsToAppraisee", {
					appraiseeId: uuid,
					applicantGroupIds: [uuid]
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
				await applicationServiceBroker.call("v1.application.assignApplicationsToAppraisee", {
					client: randomString,
					appraiseeId: uuid,
					applicantGroupIds: [uuid],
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

		it("should check if appraiseeId is present", async () => {
			try {
				await applicationServiceBroker.call("v1.application.assignApplicationsToAppraisee", {
					client: client.name,
					applicantGroupIds: [uuid],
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

		it("should check if appraiseeId is valid uuid", async () => {
			try {
				await applicationServiceBroker.call("v1.application.assignApplicationsToAppraisee", {
					client: client.name,
					appraiseeId: randomString,
					applicantGroupIds: [uuid],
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

		it("should check if applicantGroupIds is present", async () => {
			try {
				await applicationServiceBroker.call("v1.application.assignApplicationsToAppraisee", {
					client: client.name,
					appraiseeId: uuid,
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

		it("should check if applicantGroupIds is a valid array", async () => {
			try {
				await applicationServiceBroker.call("v1.application.assignApplicationsToAppraisee", {
					client: client.name,
					appraiseeId: randomString,
					applicantGroupIds: randomString,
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
		it("should assign applications to appraisee", async () => {
			const acknowledgement = await applicationServiceBroker.call("v1.application.assignApplicationsToAppraisee", {
				client: client.name,
				appraiseeId: "81F9C7AE-897D-4E50-9E8B-89D3D0132BE5",
				applicantGroupIds: ["FD076753-E940-4CB8-BEE6-4B32E75CA1BB", "27A035B7-5F71-488D-9B52-97BEB9B32E51"],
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

			expect(acknowledgement).toBeTruthy();
			expect(typeof acknowledgement).toBe("object");
			expect(acknowledgement).toHaveProperty("message");
		});
	});

	/**
	 * Test 'v1.application.getAppraisers' method of Application Service
	 */
	describe("Test 'v1.application.getAppraisers' action", () => {
		it("should check if client is present", async () => {
			try {
				await applicationServiceBroker.call("v1.application.getAppraisers", null, {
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
				await applicationServiceBroker.call("v1.application.getAppraisers", {
					client: randomString,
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

		// TODO Remove static data after creating mocks
		it("should return appraisers", async () => {
			const appraisers = await applicationServiceBroker.call("v1.application.getAppraisers", {
				client: client.name,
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

			expect(appraisers).toBeTruthy();
			expect(typeof appraisers).toBe("object");

			appraisers.forEach(e => {
				expect(e).toHaveProperty("employeeId");
				expect(e).toHaveProperty("employeeName");
			});
		});
	});

	/**
	 * Test 'v1.application.getEventsHistory' method of Application Service
	 */
	// TODO Remove static data after creating mocks
	describe("Test 'v1.application.getEventsHistory' action", () => {
		it("should check if client is present", async () => {
			try {
				await applicationServiceBroker.call("v1.application.getEventsHistory", {
					applicationAlphId: "544FA0FC-5678-4662-B5CE-D6E2EF01BFF8"
				}, {
					meta: {
						details: {
							employee: {
								employeeId: randomString,
								multitenancyId: client.multitenancyId,
								languageCode: "en",
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove static data after creating mocks
		it("should check if client is valid", async () => {
			try {
				await applicationServiceBroker.call("v1.application.getEventsHistory", {
					client: randomString,
					applicationAlphId: "544FA0FC-5678-4662-B5CE-D6E2EF01BFF8"
				}, {
					meta: {
						details: {
							employee: {
								employeeId: randomString,
								multitenancyId: client.multitenancyId,
								languageCode: "en",
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove static data after creating mocks
		it("should check if applicationAlphId is present", async () => {
			try {
				await applicationServiceBroker.call("v1.application.getEventsHistory", {
					client: client.name
				}, {
					meta: {
						details: {
							employee: {
								employeeId: randomString,
								multitenancyId: client.multitenancyId,
								languageCode: "en",
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove static data after creating mocks
		it("should return Application's events history", async () => {
			const eventsHistory = await applicationServiceBroker.call("v1.application.getEventsHistory", {
				client: client.name,
				applicationAlphId: "544FA0FC-5678-4662-B5CE-D6E2EF01BFF8"
			}, {
				meta: {
					details: {
						employee: {
							employeeId: randomString,
							multitenancyId: client.multitenancyId,
							languageCode: "en",
						}
					}
				}
			});

			expect(typeof eventsHistory).toBe("object");
		});
	});

	/**
	 * Test 'v1.application.getApplicationStatusAndDate' method of Application Service
	 */
	// TODO Remove static data after creating mocks
	describe("Test 'v1.application.getApplicationStatusAndDate' action", () => {
		it("should check if client is present", async () => {
			try {
				await applicationServiceBroker.call("v1.application.getApplicationStatusAndDate", {
					applicationAlphId: "544FA0FC-5678-4662-B5CE-D6E2EF01BFF8"
				}, {
					meta: {
						details: {
							employee: {
								employeeId: randomString,
								multitenancyId: client.multitenancyId,
								languageCode: "en",
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove static data after creating mocks
		it("should check if client is valid", async () => {
			try {
				await applicationServiceBroker.call("v1.application.getApplicationStatusAndDate", {
					client: randomString,
					applicationAlphId: "544FA0FC-5678-4662-B5CE-D6E2EF01BFF8"
				}, {
					meta: {
						details: {
							employee: {
								employeeId: randomString,
								multitenancyId: client.multitenancyId,
								languageCode: "en",
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove static data after creating mocks
		it("should check if applicationAlphId is present", async () => {
			try {
				await applicationServiceBroker.call("v1.application.getApplicationStatusAndDate", {
					client: client.name
				}, {
					meta: {
						details: {
							employee: {
								employeeId: randomString,
								multitenancyId: client.multitenancyId,
								languageCode: "en",
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove static data after creating mocks
		it("should return Application's status details and date", async () => {
			const data = await applicationServiceBroker.call("v1.application.getApplicationStatusAndDate", {
				client: client.name,
				applicationAlphId: "544FA0FC-5678-4662-B5CE-D6E2EF01BFF8"
			}, {
				meta: {
					details: {
						employee: {
							employeeId: randomString,
							multitenancyId: client.multitenancyId,
							languageCode: "en",
						}
					}
				}
			});

			expect(typeof data).toBe("object");
			expect(data).toHaveProperty("currentStatus");
			expect(data).toHaveProperty("dateTime");
			expect(data).toHaveProperty("statusId");
		});
	});

	/**
	 * Test 'v1.application.addComments' method of Application Service
	 */
	describe("Test 'v1.application.addComments' action", () => {
		// TODO Remove static data after creating mocks
		it("should check if client is present", async () => {
			try {
				await applicationServiceBroker.call("v1.application.addComments", {
					applicationAlphId: "544FA0FC-5678-4662-B5CE-D6E2EF01BFF8",
					statusId: randomNumber,
					checklistMapIds: [randomNumber]
				}, {
					meta: {
						details: {
							employee: {
								employeeId: randomString,
								multitenancyId: client.multitenancyId,
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove static data after creating mocks
		it("should check if client is valid", async () => {
			try {
				await applicationServiceBroker.call("v1.application.addComments", {
					client: randomString,
					applicationAlphId: "544FA0FC-5678-4662-B5CE-D6E2EF01BFF8",
					statusId: randomNumber,
					checklistMapIds: [randomNumber]
				}, {
					meta: {
						details: {
							employee: {
								employeeId: randomString,
								multitenancyId: client.multitenancyId,
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove static data after creating mocks
		it("should check if statusId is present", async () => {
			try {
				await applicationServiceBroker.call("v1.application.addComments", {
					client: client.name,
					applicationAlphId: "544FA0FC-5678-4662-B5CE-D6E2EF01BFF8",
					checklistMapIds: [randomNumber]
				}, {
					meta: {
						details: {
							employee: {
								employeeId: randomString,
								multitenancyId: client.multitenancyId,
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove static data after creating mocks
		it("should check if statusId is valid", async () => {
			try {
				await applicationServiceBroker.call("v1.application.addComments", {
					client: client.name,
					applicationAlphId: "544FA0FC-5678-4662-B5CE-D6E2EF01BFF8",
					statusId: randomString,
					checklistMapIds: [randomNumber]
				}, {
					meta: {
						details: {
							employee: {
								employeeId: randomString,
								multitenancyId: client.multitenancyId,
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove static data after creating mocks
		it("should check if applicationAlphId is present", async () => {
			try {
				await applicationServiceBroker.call("v1.application.addComments", {
					client: client.name,
					statusId: randomNumber,
					checklistMapIds: [randomNumber]
				}, {
					meta: {
						details: {
							employee: {
								employeeId: randomString,
								multitenancyId: client.multitenancyId,
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove static data after creating mocks
		it("should check if applicationAlphId is valid", async () => {
			try {
				await applicationServiceBroker.call("v1.application.addComments", {
					client: client.name,
					applicationAlphId: randomNumber,
					statusId: randomNumber,
					checklistMapIds: [randomNumber]
				}, {
					meta: {
						details: {
							employee: {
								employeeId: randomString,
								multitenancyId: client.multitenancyId,
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove static data after creating mocks
		it("should check if checklistMapIds is present", async () => {
			try {
				await applicationServiceBroker.call("v1.application.addComments", {
					client: client.name,
					statusId: randomNumber,
					applicationAlphId: "544FA0FC-5678-4662-B5CE-D6E2EF01BFF8",
				}, {
					meta: {
						details: {
							employee: {
								employeeId: randomString,
								multitenancyId: client.multitenancyId,
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove static data after creating mocks
		it("should check if checklistMapIds is valid array", async () => {
			try {
				await applicationServiceBroker.call("v1.application.addComments", {
					client: client.name,
					applicationAlphId: "544FA0FC-5678-4662-B5CE-D6E2EF01BFF8",
					statusId: randomNumber,
					checklistMapIds: randomString
				}, {
					meta: {
						details: {
							employee: {
								employeeId: randomString,
								multitenancyId: client.multitenancyId,
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove static data after creating mocks
		it("should check if checklistMapIds is non-empty array", async () => {
			try {
				await applicationServiceBroker.call("v1.application.addComments", {
					client: client.name,
					applicationAlphId: "544FA0FC-5678-4662-B5CE-D6E2EF01BFF8",
					statusId: randomNumber,
					checklistMapIds: [randomNumber]
				}, {
					meta: {
						details: {
							employee: {
								employeeId: randomString,
								multitenancyId: client.multitenancyId,
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove static data after creating mocks
		it("should check if checklistMapIds is valid array of numbers", async () => {
			try {
				await applicationServiceBroker.call("v1.application.addComments", {
					client: client.name,
					applicationAlphId: "544FA0FC-5678-4662-B5CE-D6E2EF01BFF8",
					statusId: randomNumber,
					checklistMapIds: [randomString]
				}, {
					meta: {
						details: {
							employee: {
								employeeId: randomString,
								multitenancyId: client.multitenancyId,
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove static data after creating mocks
		it("should add comments", async () => {
			const acknowledgement = await applicationServiceBroker.call("v1.application.addComments", {
				client: client.name,
				applicationAlphId: "544FA0FC-5678-4662-B5CE-D6E2EF01BFF8",
				statusId: 22,
				checklistMapIds: [2, 3, 4]
			}, {
				meta: {
					details: {
						employee: {
							employeeId: "CBE8847D-7B9C-4971-81A7-8A236DA76B02",
							multitenancyId: client.multitenancyId,
						}
					}
				}
			});

			expect(acknowledgement).toBeTruthy();
			expect(typeof acknowledgement).toBe("object");
			expect(acknowledgement).toHaveProperty("data");
			expect(acknowledgement).toHaveProperty("message");
			expect(acknowledgement.data).toBe("SuccessfullyAdded");
			expect(acknowledgement.message).toBe("Success");
		});
	});
});
