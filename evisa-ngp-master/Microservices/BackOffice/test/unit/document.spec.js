/**
 * @module DocumentTestSuite
 * @description Test Suite for Document Service
 * @author KenySushant
 */
"use strict";

const { ServiceBroker } = require("moleculer");
const { commonUtility } = require("./../../utility");
const DocumentService = require("./../../services/v1.document.service");

describe("Test 'document' service", () => {
	const documentServiceBroker = new ServiceBroker({ nodeID: "document-service-node", logger: false, transporter: "NATS" });

	documentServiceBroker.createService(DocumentService);

	beforeAll(async () => {
		await documentServiceBroker.start();
	});

	afterAll(async () => {
		await documentServiceBroker.stop();
	});

	const randomString = commonUtility.getRandomString();
	const uuid = commonUtility.getUniqueID();

	// TODO Uncomment this after all the databases are synchronized
	// const clients = commonUtility.getAllClients();
	// const client = commonUtility.getRandomElementFromArray(clients);

	// TODO Remove this after all the databases are synchronized
	const client = { name: "cze", multitenancyId: 1 };

	/**
	 * Test 'v1.document.getDocument' method of Workspace Service
	 */
	describe("Test 'v1.document.getDocument' action", () => {
		it("should check if client is present", async () => {
			try {
				await documentServiceBroker.call("v1.document.getDocument", {
					applicantDocId: uuid,
					applicationAlphId: uuid,
				}, {
					meta: {
						details: {
							employee: {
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
				await documentServiceBroker.call("v1.document.getDocument", {
					applicantDocId: uuid,
					applicationAlphId: uuid,
					client: randomString,
				}, {
					meta: {
						details: {
							employee: {
								multitenancyId: client.multitenancyId
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should check if applicantDocId is present", async () => {
			try {
				await documentServiceBroker.call("v1.document.getDocument", {
					applicationAlphId: uuid,
					client: client.name,
				}, {
					meta: {
						details: {
							employee: {
								multitenancyId: client.multitenancyId
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should check if applicantDocId is valid", async () => {
			try {
				await documentServiceBroker.call("v1.document.getDocument", {
					applicationAlphId: uuid,
					applicantDocId: randomString,
					client: client.name
				}, {
					meta: {
						details: {
							employee: {
								multitenancyId: client.multitenancyId
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Not found");
			}
		});

		it("should check if applicationAlphId is present", async () => {
			try {
				await documentServiceBroker.call("v1.document.getDocument", {
					applicantDocId: uuid,
					client: client.name
				}, {
					meta: {
						details: {
							employee: {
								multitenancyId: client.multitenancyId
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should check if applicationAlphId is valid", async () => {
			try {
				await documentServiceBroker.call("v1.document.getDocument", {
					applicantDocId: randomString,
					applicationAlphId: uuid,
					client: client.name
				}, {
					meta: {
						details: {
							employee: {
								multitenancyId: client.multitenancyId
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Not found");
			}
		});

		// TODO Remove static applicantDocId after creating mocks
		it("should return document buffer", async () => {
			const document = await documentServiceBroker.call("v1.document.getDocument", {
				applicantDocId: "11E262EE-DCE1-4772-8588-103C44F0AE5B",
				applicationAlphId: "A8097DBF-AD79-46EA-99ED-BA18A7C2A856",
				client: client.name
			}, {
				meta: {
					details: {
						employee: {
							multitenancyId: client.multitenancyId
						}
					}
				}
			});

			expect(document).toBeTruthy();
		});
	});

	/**
	 * Test 'v1.document.getApplicantDocumentsSummary' method of Workspace Service
	 */
	describe("Test 'v1.document.getApplicantDocumentsSummary' action", () => {
		it("should check if client is valid", async () => {
			try {
				await documentServiceBroker.call("v1.document.getApplicantDocumentsSummary", {
					applicationAlphId: uuid,
					client: randomString
				}, {
					meta: {
						details: {
							employee: {
								multitenancyId: client.multitenancyId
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
				await documentServiceBroker.call("v1.document.getApplicantDocumentsSummary", {
					client: client.name
				}, {
					meta: {
						details: {
							employee: {
								multitenancyId: client.multitenancyId
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should check if applicationAlphId is valid UUID", async () => {
			try {
				await documentServiceBroker.call("v1.document.getApplicantDocumentsSummary", {
					applicationAlphId: randomString,
					client: client.name
				}, {
					meta: {
						details: {
							employee: {
								multitenancyId: client.multitenancyId
							}
						}
					}
				});
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		// TODO Remove static applicationAlphId after creating mocks
		it("should return application documents information", async () => {
			const documentsInfo = await documentServiceBroker.call("v1.document.getApplicantDocumentsSummary", {
				applicationAlphId: "A8097DBF-AD79-46EA-99ED-BA18A7C2A856",
				visaCategoryId: 3,
				visaTypeId: 1,
				routeId: 2,
				client: client.name
			}, {
				meta: {
					details: {
						employee: {
							multitenancyId: client.multitenancyId
						}
					}
				}
			});

			expect(typeof documentsInfo).toBe("object");
			expect(documentsInfo.length).toBeGreaterThan(1);
		});
	});

	// TODO Add upload/update document test cases
});
