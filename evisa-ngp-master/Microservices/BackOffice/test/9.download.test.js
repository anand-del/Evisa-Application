let chai = require("chai");
let chaiHttp = require("chai-http");
const { ServiceBroker } = require("moleculer");
const apiServer = require("../services/v1.gateway.service");
const evoaServer = require("../services/v1.evoa.service");
const reportServer = require("../services/v1.report.service");
let expect = chai.expect;
chai.use(chaiHttp);
let userContext = require("./userContext");

let startDate = "2020-01-01",
	endDate = "2020-12-12";

describe("Download Service test cases", () => {
	const reports = userContext.getReportNames();
	let broker = new ServiceBroker({ logger: false });
	let apiService = broker.createService(apiServer);
	broker.createService(evoaServer);
	broker.createService(reportServer);

	beforeEach(() => broker.start());
	afterEach(() => broker.stop());
	const url = apiService.server;

	describe("Get evoa", () => {
		it("Should check for token provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "evoa/get-application-evisa")
				.set({})
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should check application id provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "evoa/get-application-evisa")
				.set(userContext.headers)
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should return evoa", done => {
			chai.request(url)
				.get(userContext.baseURL + "evoa/get-application-evisa")
				.set(userContext.headers)
				.query({ "applicationAlphId": userContext.applicationAlphId })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});
	["pdf", "excel"].forEach(type => {
		describe("download report for type " + type, () => {
			reports.forEach(name => {
				describe("Download Report for " + name, () => {
					it("Should check for token provided", done => {
						chai.request(url)
							.get(userContext.baseURL + "report/" + name + "/" + type)
							.set({})
							.query({ "fromDate": startDate, "toDate": endDate })
							.end((err, res) => {
								expect(res).to.have.status(401);
								done();
							});
					});
					it("Should provide report name", done => {
						chai.request(url)
							.get(userContext.baseURL + "report/" + type)
							.set(userContext.headers)
							.query({ "fromDate": "", "toDate": endDate })
							.end((err, res) => {
								expect(res).to.have.status(422);
								done();
							});
					});
					it("Should check start date", done => {
						chai.request(url)
							.get(userContext.baseURL + "report/" + name + "/" + type)
							.set(userContext.headers)
							.query({ "fromDate": "", "toDate": endDate })
							.end((err, res) => {
								expect(res).to.have.status(422);
								done();
							});
					});
					it("Should check end date", done => {
						chai.request(url)
							.get(userContext.baseURL + "report/" + name + "/" + type)
							.set(userContext.headers)
							.query({ "fromDate": startDate, "toDate": "" })
							.end((err, res) => {
								expect(res).to.have.status(422);
								done();
							});
					});
					it("Should return empty result if from date is greater than to date", done => {
						chai.request(url)
							.get(userContext.baseURL + "report/" + name + "/" + type)
							.set(userContext.headers)
							.query({ "fromDate": "2020-12-12", "toDate": "2020-01-12", "displayName": name })
							.end((err, res) => {
								expect(res).to.have.status(220);
								done();
							});
					});
					it("Should return ok", done => {
						chai.request(url)
							.get(userContext.baseURL + "report/" + name + "/" + type)
							.set(userContext.headers)
							.query({ "fromDate": startDate, "toDate": endDate, "displayName": name })
							.end((err, res) => {
								expect(res).to.have.status(200);
								done();
							});
					});
				});
			});
		});
	});
});
