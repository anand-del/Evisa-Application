/**
 * @module ReportTestSuite
 * @description Test Suite for Report Service
 * @author KanchanAnthwal
 */
"use strict";

const { ServiceBroker } = require("moleculer");
const ReportService = require("./../../services/v1.report.service");
const { commonUtility } = require("./../../utility");

describe("Test 'v1.report' service", () => {
	const reportServiceBroker = new ServiceBroker({
		nodeID: "report-service-node",
		logger: false,
		transporter: "NATS"
	});

	reportServiceBroker.createService(ReportService);

	beforeAll(async () => {
		await reportServiceBroker.start();
	});

	afterAll(async () => {
		await reportServiceBroker.stop();
	});

	const fromDate = "2018-02-01",
		toDate = "2020-02-01",
		index = 1,
		pageCount = 100;
	const client = { name: "cze", multitenancyId: 1, languageCode: "en" };
	const randomString = commonUtility.getRandomString();
	const reportName = "FinanceReport";
	const reportformat = "excel";

	/**
   * Test 'v1.report.getReport' method of Report Service
   */
	describe("Test 'v1.report.getReport' action", () => {
		it("should check if report name is present", async () => {
			try {
				await reportServiceBroker.call(
					"v1.report.getReport",
					{
						fromDate: fromDate,
						toDate: toDate,
						index: index,
						pageCount: pageCount
					},
					{
						meta: {
							details: {
								employee: {
									country: client.name,
									multitenancyId: client.multitenancyId,
									languageCode: client.languageCode
								}
							}
						}
					}
				);
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should check if report name is valid", async () => {
			try {
				await reportServiceBroker.call(
					"v1.report.getReport",
					{
						name: randomString,
						fromDate: fromDate,
						toDate: toDate,
						index: index,
						pageCount: pageCount
					},
					{
						meta: {
							details: {
								employee: {
									country: client.name,
									multitenancyId: client.multitenancyId,
									languageCode: client.languageCode
								}
							}
						}
					}
				);
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should retrieve reports", async () => {
			const report = await reportServiceBroker.call(
				"v1.report.getReport",
				{
					name: reportName,
					fromDate: fromDate,
					toDate: toDate,
					index: index,
					pageCount: pageCount
				},
				{
					meta: {
						details: {
							employee: {
								country: client.name,
								multitenancyId: client.multitenancyId,
								languageCode: client.languageCode
							}
						}
					}
				}
			);

			expect(report).toBeTruthy();
		});
	});

	describe("Test 'v1.report.downloadReport' action", () => {
		it("should check if report name is present", async () => {
			try {
				await reportServiceBroker.call(
					"v1.report.downloadReport",
					{
						reportformat: reportformat,
						fromDate: fromDate,
						toDate: toDate
					},
					{
						meta: {
							details: {
								employee: {
									country: client.name,
									multitenancyId: client.multitenancyId,
									languageCode: client.languageCode
								}
							}
						}
					}
				);
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should check if report name is valid", async () => {
			try {
				await reportServiceBroker.call(
					"v1.report.downloadReport",
					{
						name: randomString,
						reportformat: reportformat,
						fromDate: fromDate,
						toDate: toDate
					},
					{
						meta: {
							details: {
								employee: {
									country: client.name,
									multitenancyId: client.multitenancyId,
									languageCode: client.languageCode
								}
							}
						}
					}
				);
			} catch (error) {
				expect(error.message).toBe("Parameters validation error!");
			}
		});

		it("should retrieve reports", async () => {
			const report = await reportServiceBroker.call(
				"v1.report.downloadReport",
				{
					name: reportName,
					reportformat: reportformat,
					fromDate: fromDate,
					toDate: toDate
				},
				{
					meta: {
						details: {
							employee: {
								country: client.name,
								multitenancyId: client.multitenancyId,
								languageCode: client.languageCode
							}
						}
					}
				}
			);

			expect(report).toBeTruthy();
		});
	});
});
