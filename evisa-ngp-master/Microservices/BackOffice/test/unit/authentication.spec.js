/**
 * @module AuthenticationTestSuite
 * @description Test Suite for Authentication Service
 * @author KenySushant
 */
"use strict";

const { ServiceBroker } = require("moleculer");
const { commonUtility } = require("./../../utility");
const AuthenticationService = require("./../../services/v1.authentication.service");

describe("Test 'authentication' service", () => {
	const authenticationServiceBroker = new ServiceBroker({ nodeID: "authentication-service-node", logger: false, transporter: "NATS" });

	authenticationServiceBroker.createService(AuthenticationService);

	beforeAll(async () => {
		await authenticationServiceBroker.start();
	});

	afterAll(async () => {
		await authenticationServiceBroker.stop();
	});

	const randomString = commonUtility.getRandomString();
	const employeeName = randomString;
	const languageCodes = ["en"];
	let token = "";

	// TODO Uncomment this after all the databases are synchronized
	// const clients = commonUtility.getAllClients();
	// const client = commonUtility.getRandomElementFromArray(clients);

	// TODO Remove this after all the databases are synchronized
	const client = { name: "cze", multitenancyId: 1 };

	/**
	 * Test 'v1.authentication.login' method of Authentication Service
	 */
	describe("Test 'v1.authentication.login' action", () => {
		it("should check if client is present", async () => {
			try {
				await authenticationServiceBroker.call("v1.authentication.login", {
					employeeName,
					password: randomString,
					languageCode: commonUtility.getRandomElementFromArray(languageCodes)
				}, {
					meta: {
						ipAddress: randomString,
						userAgent: randomString
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should check if client is valid", async () => {
			try {
				await authenticationServiceBroker.call("v1.authentication.login", {
					employeeName,
					password: randomString,
					languageCode: commonUtility.getRandomElementFromArray(languageCodes),
					client: randomString
				}, {
					meta: {
						ipAddress: randomString,
						userAgent: randomString
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should check if employeeName is present", async () => {
			try {
				await authenticationServiceBroker.call("v1.authentication.login", {
					password: randomString,
					languageCode: commonUtility.getRandomElementFromArray(languageCodes),
					client: client.name
				}, {
					meta: {
						ipAddress: randomString,
						userAgent: randomString
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should check if password is present", async () => {
			try {
				await authenticationServiceBroker.call("v1.authentication.login", {
					employeeName,
					languageCode: commonUtility.getRandomElementFromArray(languageCodes),
					client: client.name
				}, {
					meta: {
						ipAddress: randomString,
						userAgent: randomString
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should check if cultureCode is present", async () => {
			try {
				await authenticationServiceBroker.call("v1.authentication.login", {
					employeeName,
					password: randomString,
					client: client.name
				}, {
					meta: {
						ipAddress: randomString,
						userAgent: randomString
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove credentials after creating mocks
		it("should return employee details", async () => {
			const details = await authenticationServiceBroker.call("v1.authentication.login", {
				employeeName: "sushantk",
				password: "Asdf123$",
				languageCode: commonUtility.getRandomElementFromArray(languageCodes),
				client: client.name
			}, {
				meta: {
					ipAddress: randomString,
					userAgent: randomString
				}
			});

			token = details.userContext.token;
			expect(details).toBeTruthy();
		});
	});

	/**
	 * Test 'v1.authentication.changePassword' method of Authentication Service
	 */
	describe("Test 'v1.authentication.changePassword' action", () => {
		it("should check if client is present", async () => {
			try {
				await authenticationServiceBroker.call("v1.authentication.changePassword", {
					oldPassword: randomString,
					newPassword: randomString,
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
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should check if client is valid", async () => {
			try {
				await authenticationServiceBroker.call("v1.authentication.changePassword", {
					client: randomString,
					oldPassword: randomString,
					newPassword: randomString,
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
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should check if oldPassword is present", async () => {
			try {
				await authenticationServiceBroker.call("v1.authentication.changePassword", {
					client: client.name,
					newPassword: randomString,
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
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should check if newPassword is present", async () => {
			try {
				await authenticationServiceBroker.call("v1.authentication.changePassword", {
					client: client.name,
					oldPassword: randomString,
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
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove newPassword after creating mocks
		it("should check if newPassword is valid", async () => {
			try {
				await authenticationServiceBroker.call("v1.authentication.changePassword", {
					client: client.name,
					oldPassword: randomString,
					newPassword: "Weak"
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
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove newPassword after creating mocks
		it("should check if the oldPassword is valid", async () => {
			try {
				await authenticationServiceBroker.call("v1.authentication.changePassword", {
					client: client.name,
					oldPassword: randomString,
					newPassword: "Asdf123$"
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
			} catch (error) {
				expect(error.message).toBe("Unauthorized");
				expect(error.type).toBe("OLD_PASSWORD_DONT_MATCH");
			}
		});

		// TODO Remove static data after creating mocks
		it("should change the password", async () => {
			const acknowledgement = await authenticationServiceBroker.call("v1.authentication.changePassword", {
				client: client.name,
				oldPassword: "Asdf123$",
				newPassword: "Asdf1234$"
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
			expect(acknowledgement.data).toBe("Password updated successfully");

			// Change password back to the original one
			await authenticationServiceBroker.call("v1.authentication.changePassword", {
				client: client.name,
				oldPassword: "Asdf1234$",
				newPassword: "Asdf123$"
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
		});
	});

	/**
	 * Test 'v1.authentication.logout' method of Authentication Service
	 */
	// TODO Remove static data after creating mocks
	describe("Test 'v1.authentication.logout' action", () => {
		it("should check if client is present", async () => {
			try {
				await authenticationServiceBroker.call("v1.authentication.logout", null, {
					meta: {
						ipAddress: randomString,
						userAgent: randomString,
						token,
						details: {
							employee: {
								employeeId: "CBE8847D-7B9C-4971-81A7-8A236DA76B02",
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
		it("should check if client is valid", async () => {
			try {
				await authenticationServiceBroker.call("v1.authentication.logout", {
					client: randomString,
				}, {
					meta: {
						ipAddress: randomString,
						userAgent: randomString,
						token,
						details: {
							employee: {
								employeeId: "CBE8847D-7B9C-4971-81A7-8A236DA76B02",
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
		it("should logout successfully", async () => {
			const acknowledgement = await authenticationServiceBroker.call("v1.authentication.logout", {
				client: client.name,
			}, {
				meta: {
					ipAddress: randomString,
					userAgent: randomString,
					token,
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
			expect(acknowledgement.data).toBe("Logged out successfully");
		});
	});
});
