let chai = require("chai");
let chaiHttp = require("chai-http");
const { ServiceBroker } = require("moleculer");
const apiServer = require("../services/v1.gateway.service");
const reportServer = require("../services/v1.report.service");
let expect = chai.expect;
chai.use(chaiHttp);
let userContext = require("./userContext");

let startDate = "2020-01-01",
	endDate = "2020-12-12",
	pageCount = 10,
	index = 0;

describe("Report service test cases", () => {
	const reports = userContext.getReportNames();
	let broker = new ServiceBroker({ logger: false });
	let apiService = broker.createService(apiServer);
	broker.createService(reportServer);

	beforeEach(() => broker.start());
	afterEach(() => broker.stop());
	const url = apiService.server;

	reports.forEach(name => {
		describe("Get Report for " + name, () => {
			it("Should check for token provided", done => {
				chai.request(url)
					.get(userContext.baseURL + "report/" + name)
					.set({})
					.query({ "fromDate": startDate, "toDate": endDate, "pageCount": pageCount, "index": index })
					.end((err, res) => {
						expect(res).to.have.status(401);
						done();
					});
			});
			it("Should provide report name", done => {
				chai.request(url)
					.get(userContext.baseURL + "report/")
					.set(userContext.headers)
					.query({ "name": "", "fromDate": "", "toDate": endDate, "pageCount": pageCount, "index": index })
					.end((err, res) => {
						expect(res).to.have.status(404);
						done();
					});
			});
			it("Should check start date", done => {
				chai.request(url)
					.get(userContext.baseURL + "report/" + name)
					.set(userContext.headers)
					.query({ "name": name, "fromDate": "", "toDate": endDate, "pageCount": pageCount, "index": index })
					.end((err, res) => {
						expect(res).to.have.status(422);
						done();
					});
			});
			it("Should check end date", done => {
				chai.request(url)
					.get(userContext.baseURL + "report/" + name)
					.set(userContext.headers)
					.query({ "name": name, "fromDate": startDate, "toDate": "", "pageCount": pageCount, "index": index })
					.end((err, res) => {
						expect(res).to.have.status(422);
						done();
					});
			});
			it("Should check page count", done => {
				chai.request(url)
					.get(userContext.baseURL + "report/" + name)
					.set(userContext.headers)
					.query({ "name": name, "fromDate": startDate, "toDate": endDate, "pageCount": "", "index": index })
					.end((err, res) => {
						expect(res).to.have.status(422);
						done();
					});
			});
			it("Should return empty result if from date is greater than to date", done => {
				startDate = "2020-12-12";
				endDate = "2020-01-12";
				chai.request(url)
					.get(userContext.baseURL + "report/" + name)
					.set(userContext.headers)
					.query({ "name": name, "fromDate": startDate, "toDate": endDate, "pageCount": pageCount, "index": index })
					.end((err, res) => {
						expect(res).to.have.status(200);
						expect(res.body.data.data).to.be.empty;
						done();
					});
			});
			it("Should return ok", done => {
				chai.request(url)
					.get(userContext.baseURL + "report/" + name)
					.set(userContext.headers)
					.query({ "name": name, "fromDate": startDate, "toDate": endDate, "pageCount": pageCount, "index": index })
					.end((err, res) => {
						expect(res).to.have.status(200);
						done();
					});
			});
		});
	});
});
