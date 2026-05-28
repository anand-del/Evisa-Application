let chai = require("chai");
let chaiHttp = require("chai-http");
const { ServiceBroker } = require("moleculer");
const apiServer = require("../services/v1.gateway.service");
const dashboardServer = require("../services/v1.dashboard.service");
let expect = chai.expect;
chai.use(chaiHttp);
let userContext = require("./userContext");

let startDate = "2020-01-01",
	endDate = "2020-12-12";

describe("Dashboard service test cases", () => {
	let broker = new ServiceBroker({ logger: false });
	let apiService = broker.createService(apiServer);
	broker.createService(dashboardServer);

	beforeEach(() => broker.start());
	afterEach(() => broker.stop());
	const url = apiService.server;

	describe("Get Dashboard", () => {
		it("Should check for token provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "dashboard")
				.set({})
				.query({ "startDate": startDate, "endDate": endDate })
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should check start date", done => {
			chai.request(url)
				.get(userContext.baseURL + "dashboard")
				.set(userContext.headers)
				.query({ "startDate": "", "endDate": endDate })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should check end date", done => {
			chai.request(url)
				.get(userContext.baseURL + "dashboard")
				.set(userContext.headers)
				.query({ "startDate": startDate, "endDate": "" })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should check end date", done => {
			chai.request(url)
				.get(userContext.baseURL + "dashboard")
				.set(userContext.headers)
				.query({ "startDate": startDate, "endDate": "" })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should return empty result when start date is greather than to date", done => {
			startDate = "2020-12-12";
			endDate = "2020-01-01";
			chai.request(url)
				.get(userContext.baseURL + "dashboard")
				.set(userContext.headers)
				.query({ "startDate": startDate, "endDate": endDate })
				.end((err, res) => {
					expect(res).to.have.status(200);
					expect(res.body.data).to.be.empty;
					done();
				});
		});
		it("Should return ok", done => {
			chai.request(url)
				.get(userContext.baseURL + "dashboard")
				.set(userContext.headers)
				.query({ "startDate": startDate, "endDate": endDate })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});
});
