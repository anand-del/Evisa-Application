let chai = require("chai");
let chaiHttp = require("chai-http");
const { ServiceBroker } = require("moleculer");
const apiServer = require("../services/v1.gateway.service");
const applicationServer = require("../services/v1.application.service");
const { commonUtility } = require("../utility");
let expect = chai.expect;
chai.use(chaiHttp);
let userContext = require("./userContext");


describe("Application Service test cases", () => {
	let broker = new ServiceBroker({ logger: false });
	let apiService = broker.createService(apiServer);
	broker.createService(applicationServer);

	beforeEach(() => broker.start());
	afterEach(() => broker.stop());
	const url = apiService.server;

	describe("Get appraisers", () => {
		it("Should check for token provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "appraisers")
				.set({})
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should master code is provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "appraisers")
				.set(userContext.headers)
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should return ok", done => {
			chai.request(url)
				.get(userContext.baseURL + "appraisers")
				.set(userContext.headers)
				.query({ "masterCode": userContext.role })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});
	describe("Get status by tenant", () => {
		it("Should check for token provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "applications/statusbytenant")
				.set({})
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should return ok", done => {
			chai.request(url)
				.get(userContext.baseURL + "applications/statusbytenant")
				.set(userContext.headers)
				.query({ "statusMasterCode": "" })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});
	describe("Get status of application", () => {
		it("Should check for token provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "applications/" + userContext.applicationAlpId + "/status")
				.set({})
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should check application provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "applications/" + "" + "/status")
				.set(userContext.headers)
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(404);
					done();
				});
		});
		it("Should check for valid application provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "applications/" + "9e009cee-ff15-4900-9327-504ea5a91024" + "/status")
				.set(userContext.headers)
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(200);
					expect(res.body.data).to.empty;
					done();
				});
		});
		it("Should return ok", done => {
			chai.request(url)
				.get(userContext.baseURL + "applications/" + userContext.applicationAlphId + "/status")
				.set(userContext.headers)
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(200);
					expect(res.body.data).to.have.property("id");
					expect(res.body.data).to.have.property("currentStatus");
					done();
				});
		});
	});
	describe("Search Application", () => {
		it("Should check for token provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "applications/search")
				.set({})
				.send({})
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should check for parameters provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "applications/search")
				.set(userContext.headers)
				.send({})
				.end((err, res) => {
					expect(res).to.have.status(400);
					done();
				});
		});
		it("Should check for web ref no filter", done => {
			chai.request(url)
				.post(userContext.baseURL + "applications/search")
				.set(userContext.headers)
				.send({ "webRefNo": userContext.webRefNo })
				.end((err, res) => {
					expect(res).to.have.status(200);
					expect(res.body.data).to.have.property("applicationSummary");
					done();
				});
		});
		it("Should check for inward no filter", done => {
			chai.request(url)
				.post(userContext.baseURL + "applications/search")
				.set(userContext.headers)
				.send({ "inwardNumber": userContext.inwardNo })
				.end((err, res) => {
					expect(res).to.have.status(200);
					expect(res.body.data).to.have.property("applicationSummary");
					done();
				});
		});
	});
	describe("Get Event Historys of application", () => {
		it("Should check for token provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "applications/" + userContext.applicationAlpId + "/events")
				.set({})
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should check application provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "applications/" + "" + "/events")
				.set(userContext.headers)
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(404);
					done();
				});
		});
		it("Should check for valid application provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "applications/" + "9e009cee-ff15-4900-9327-504ea5a91024" + "/events")
				.set(userContext.headers)
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(200);
					expect(res.body.data).to.have.property("data").to.be.empty;
					done();
				});
		});
		it("Should return ok", done => {
			chai.request(url)
				.get(userContext.baseURL + "applications/" + userContext.applicationAlphId + "/events")
				.set(userContext.headers)
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(200);
					expect(res.body.data).to.have.property("data").to.have.length.greaterThan(0);
					done();
				});
		});
	});
	describe("Change status of application", () => {
		it("Should check for token provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "applications/" + userContext.applicationAlpId + "/comments")
				.set({})
				.send({})
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should check application provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "applications/" + "" + "/comments")
				.set(userContext.headers)
				.send({})
				.end((err, res) => {
					expect(res).to.have.status(404);
					done();
				});
		});
		it("Should check checklist provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "applications/" + userContext.applicationAlpId + "/comments")
				.set(userContext.headers)
				.send({ "statusId": 0, "comments": commonUtility.getRandomString() })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should check status provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "applications/" + userContext.applicationAlpId + "/comments")
				.set(userContext.headers)
				.send({ "comments": commonUtility.getRandomString(), "checklistMapIds": [] })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should return ok", done => {
			chai.request(url)
				.post(userContext.baseURL + "applications/" + userContext.applicationAlpId + "/comments")
				.set(userContext.headers)
				.send({ "statusId": userContext.statusList[Math.floor(Math.random() * userContext.statusList.length)].id, "comments": commonUtility.getRandomString(), "checklistMapIds": [], "visaIssueDate": {} })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});
});
