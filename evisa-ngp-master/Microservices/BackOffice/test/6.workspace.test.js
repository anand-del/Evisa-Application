let chai = require("chai");
let chaiHttp = require("chai-http");
const fs = require("fs");
const path = require("path");
const { ServiceBroker } = require("moleculer");
const apiServer = require("../services/v1.gateway.service");
const workSpaceServer = require("../services/v1.workspace.service");
let expect = chai.expect;
chai.use(chaiHttp);
let userContext = require("./userContext");

let startDate = "2020-01-01",
	endDate = "2020-12-12",
	selectedItem = null;

describe("Workspace Service test cases", () => {
	const tabs = userContext.getTabListRoleWise();
	let broker = new ServiceBroker({ logger: false });
	let apiService = broker.createService(apiServer);
	broker.createService(workSpaceServer);

	beforeEach(() => broker.start());
	afterEach(() => broker.stop());
	const url = apiService.server;

	describe("Get count of applications", () => {
		it("Should check for token provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "workspace")
				.set({})
				.query({ "fromDate": startDate, "toDate": endDate })
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should retun ok", done => {
			chai.request(url)
				.get(userContext.baseURL + "workspace")
				.set(userContext.headers)
				.query({ "fromDate": startDate, "toDate": endDate })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});
	tabs.forEach(tab => {
		describe("Tab wise application summary data for " + tab, () => {
			it("Should check for token provided", done => {
				chai.request(url)
					.get(userContext.baseURL + "workspace/list")
					.set({})
					.query({ "fromDate": startDate, "toDate": endDate })
					.end((err, res) => {
						expect(res).to.have.status(401);
						done();
					});
			});
			it("Should check start date provided", done => {
				chai.request(url)
					.get(userContext.baseURL + "workspace/list")
					.set(userContext.headers)
					.query({ "fromDate": "", "toDate": endDate, "workspaceTab": tab })
					.end((err, res) => {
						expect(res).to.have.status(422);
						done();
					});
			});
			it("Should check end date provided", done => {
				chai.request(url)
					.get(userContext.baseURL + "workspace/list")
					.set(userContext.headers)
					.query({ "fromDate": startDate, "toDate": "", "workspaceTab": tab })
					.end((err, res) => {
						expect(res).to.have.status(422);
						done();
					});
			});
			it("Should check tab provided", done => {
				chai.request(url)
					.get(userContext.baseURL + "workspace/list")
					.set(userContext.headers)
					.query({ "fromDate": startDate, "toDate": endDate, "workspaceTab": "" })
					.end((err, res) => {
						expect(res).to.have.status(422);
						done();
					});
			});
			it("Should return ok", done => {
				chai.request(url)
					.get(userContext.baseURL + "workspace/list")
					.set(userContext.headers)
					.query({ "fromDate": startDate, "toDate": endDate, "workspaceTab": tab })
					.end((err, res) => {
						expect(res).to.have.status(200);
						if (tab === "New") {
							selectedItem = res.body.data.applicationSummary[Math.floor(Math.random() * res.body.data.applicationSummary.length)];
							userContext.setApplicationSelected(selectedItem);
						}
						done();
					});
			});
		});
	});
	describe("Get application based on tab selected", () => {
		it("Should check for token provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "workspace/vaf")
				.set({})
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should check application selected", done => {
			chai.request(url)
				.get(userContext.baseURL + "workspace/vaf")
				.set(userContext.headers)
				.query({ "applicationAlphId": "" })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should return with object", done => {
			chai.request(url)
				.get(userContext.baseURL + "workspace/vaf")
				.set(userContext.headers)
				.query({ "applicationAlphId": userContext.applicationAlphId })
				.end((err, res) => {
					expect(res).to.have.status(200);
					expect(res.body.data).to.have.property("passportInformation");
					expect(res.body.data).to.have.property("travelInformation");
					expect(res.body.data).to.have.property("accommodationInformation");
					expect(res.body.data).to.have.property("applicantInformation");
					expect(res.body.data).to.have.property("vafInformation");
					expect(res.body.data).to.have.property("eligibilityCriteria");
					done();
				});
		});
	});
	describe("Save application data", () => {
		it("Should check for token provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "workspace/vaf")
				.set({})
				.send({})
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should check application selected", done => {
			chai.request(url)
				.post(userContext.baseURL + "workspace/vaf")
				.set(userContext.headers)
				.query({})
				.send({})
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should save vaf", done => {
			const json_data = fs.readFileSync(path.join(__dirname, "./files/vnm_vaf.json"), "utf8");
			chai.request(url)
				.post(userContext.baseURL + "workspace/vaf")
				.set(userContext.headers)
				.query({ "applicationAlphId": userContext.applicationAlphId })
				.send(JSON.parse(json_data))
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});
});
