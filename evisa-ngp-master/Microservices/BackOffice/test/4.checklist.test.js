let chai = require("chai");
let chaiHttp = require("chai-http");
const { ServiceBroker } = require("moleculer");
const apiServer = require("../services/v1.gateway.service");
const checklistServer = require("../services/v1.checklist.service");
const { commonUtility } = require("../utility");
let expect = chai.expect;
chai.use(chaiHttp);
let userContext = require("./userContext");

let description = commonUtility.getRandomString();

describe("Checklist service test cases", () => {
	let broker = new ServiceBroker({ logger: false });
	let apiService = broker.createService(apiServer);
	broker.createService(checklistServer);

	beforeEach(() => broker.start());
	afterEach(() => broker.stop());
	const url = apiService.server;
	describe("Get checklist test cases", () => {
		it("Should check for token provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "checklist")
				.set({})
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should check status is provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "checklist")
				.set(userContext.headers)
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(200);
					expect(res.body.data.checkList).to.be.empty;
					done();
				});
		});
		it("Should return ok", done => {
			chai.request(url)
				.get(userContext.baseURL + "checklist")
				.set(userContext.headers)
				.query({ statusId: userContext.statusList[Math.floor(Math.random() * userContext.statusList.length)].id })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});
	describe("Add checklist test cases", () => {
		it("Should check for token provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "checklist")
				.set({})
				.send({})
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should check for description provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "checklist")
				.set(userContext.headers)
				.send({ "description": "", "statusId": "" })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should check for status provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "checklist")
				.set(userContext.headers)
				.send({ "description": description, "statusId": "" })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should return ok", done => {
			chai.request(url)
				.post(userContext.baseURL + "checklist")
				.set(userContext.headers)
				.send({ "description": description, "statusId": userContext.statusList[Math.floor(Math.random() * userContext.statusList.length)].id })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});
	describe("Update checklist test cases", () => {
		it("Should check for token provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "updatechecklist")
				.set({})
				.send({})
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should check for description provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "updatechecklist")
				.set(userContext.headers)
				.send({ "description": "", "statusId": userContext.statusList[Math.floor(Math.random() * userContext.statusList.length)].id })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should check for status provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "updatechecklist")
				.set(userContext.headers)
				.send({ "description": description, "statusId": "" })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should check for isactive flag", done => {
			chai.request(url)
				.post(userContext.baseURL + "updatechecklist")
				.set(userContext.headers)
				.send({ "description": description, "statusId": userContext.statusList[Math.floor(Math.random() * userContext.statusList.length)].id, "isActive": "" })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should check for checklist mapid", done => {
			chai.request(url)
				.post(userContext.baseURL + "updatechecklist")
				.set(userContext.headers)
				.send({ "description": description, "statusId": userContext.statusList[Math.floor(Math.random() * userContext.statusList.length)].id, "isActive": 1, "checklistMapId": "" })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		xit("Should return ok", done => {
			chai.request(url)
				.post(userContext.baseURL + "updatechecklist")
				.set(userContext.headers)
				.send({ "description": description, "statusId": userContext.statusList[Math.floor(Math.random() * userContext.statusList.length)].id, "isActive": 1, "checklistMapId": 1194 })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});
});
