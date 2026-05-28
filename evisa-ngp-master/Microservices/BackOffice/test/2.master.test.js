let chai = require("chai");
let chaiHttp = require("chai-http");
const { ServiceBroker } = require("moleculer");
const apiServer = require("../services/v1.gateway.service");
const masterServer = require("../services/v1.master.service");
const applicationServer = require("../services/v1.application.service");
let expect = chai.expect;
chai.use(chaiHttp);
let userContext = require("./userContext");

const client = userContext.client;
const masterList = userContext.getMasterList();

describe("Master Service test cases", () => {
	let broker = new ServiceBroker({ logger: false });
	let apiService = broker.createService(apiServer);
	broker.createService(masterServer);
	broker.createService(applicationServer);

	beforeEach(() => broker.start());
	afterEach(() => broker.stop());
	const url = apiService.server;

	describe("Language Master without token", () => {
		it("Should check client is present", done => {
			chai.request(url)
				.get(userContext.baseURL + "master/language")
				.query()
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should return ok", done => {
			chai.request(url)
				.get(userContext.baseURL + "master/language")
				.query({ "client": client })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});
	describe("Status by tenant", () => {
		it("Should check client is present", done => {
			chai.request(url)
				.get(userContext.baseURL + "applications/statusbytenant")
				.set(userContext.headers)
				.query()
				.end((err, res) => {
					expect(res).to.have.status(422);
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
					userContext.setStatusList(res.body.data);
					done();
				});
		});
	});
	masterList.forEach(master => {
		describe("Master test cases for " + master, () => {
			it("Should check for token provided", done => {
				chai.request(url)
					.get(userContext.baseURL + "master/" + master)
					.set({})
					.send({})
					.end((err, res) => {
						expect(res).to.have.status(401);
						done();
					});
			});
			it("Should check master name is provided", done => {
				chai.request(url)
					.get(userContext.baseURL + "master/")
					.set(userContext.headers)
					.send({})
					.end((err, res) => {
						expect(res).to.have.status(404);
						done();
					});
			});
			it("Should return ok", done => {
				chai.request(url)
					.get(userContext.baseURL + "master/" + master)
					.set(userContext.headers)
					.end((err, res) => {
						expect(res).to.have.status(200);
						done();
					});
			});
		});
	});
});
