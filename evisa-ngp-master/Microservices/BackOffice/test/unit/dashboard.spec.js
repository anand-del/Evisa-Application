/**
 * @module DashboardTestSuite
 * @description Test Suite for Workspace Service
 * @author Kanchan Anthwal
 */

const { ServiceBroker } = require("moleculer");
const { commonUtility } = require("./../../utility");
const AuthenticationService = require("./../../services/v1.authentication.service");

describe("Test 'dashboard' service", () => {
	const dashboardServiceBroker = new ServiceBroker({
		nodeID: "dashboard-service-node",
		logger: false,
		transporter: "NATS"
	});

	dashboardServiceBroker.createService(AuthenticationService);

	beforeAll(async () => {
		await dashboardServiceBroker.start();
	});

	afterAll(async () => {
		await dashboardServiceBroker.stop();
	});

	const countries = ["suriname"],
		startDate = "2018-02-01",
		endDate = "2020-02-01";

	/**
     * Test 'dashboard.getDashboard' method of Dashboard Service
     */
	describe("Test 'v1.dashboard.getDashboard' action", () => {
		it("should retrieve graphs", async () => {
			const report = await dashboardServiceBroker.call("v1.dashboard.getDashboard", {
				startDate,
				endDate
			}, {
				meta: {
					details: {
						employee: {
							country: commonUtility.getRandomElementFromArray(countries)
						}
					}
				}
			});

			expect(report).toBeTruthy();
		});

	});
});
