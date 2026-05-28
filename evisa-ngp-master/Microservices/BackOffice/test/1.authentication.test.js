/* eslint-disable require-jsdoc */
process.env.NODE_ENV = "develop";

let chai = require("chai");
let chaiHttp = require("chai-http");
const { ServiceBroker } = require("moleculer");
const apiServer = require("../services/v1.gateway.service");
const authenticationServer = require("../services/v1.authentication.service");
let expect = chai.expect;
chai.use(chaiHttp);
let userContext = require("./userContext");

const lang_code = userContext.langCode;
const client = userContext.client;

const activationToken = "8020e53c82604e66166c00dfd871e27d1a9470edfe28f1ba58a911156da0e917b2529daab20c7eb0158b66a12849bf18";

describe("Authentication Service test cases", () => {
	let broker = new ServiceBroker({ logger: false });
	let apiService = broker.createService(apiServer);
	broker.createService(authenticationServer);

	beforeEach(() => broker.start());
	afterEach(() => broker.stop());
	const url = apiService.server;

	describe("Authentication Login", () => {
		it("Should check client is present", done => {
			chai.request(url)
				.post(userContext.baseURL + "login")
				.send(userContext.getUserContext(lang_code, ""))
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should check for all params are present", done => {
			chai.request(url)
				.post(userContext.baseURL + "login")
				.send({})
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should return status OK", done => {
			chai.request(url)
				.post(userContext.baseURL + "login")
				.send(userContext.getUserContext(lang_code, client))
				.end((err, res) => {
					expect(res).to.have.status(200);
					userContext.setHeaders(res.body.data.userContext.token);
					done();
				});
		});
	});
	describe("Change Password", () => {
		it("Should check token is provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "password")
				.set({})
				.send({ "oldPassword": "Asdf123$", "newPassword": "Asdf123$" })
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should check old password provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "password")
				.set(userContext.headers)
				.send({ "oldPassword": "", "newPassword": "Asdf123$" })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should check new password provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "password")
				.set(userContext.headers)
				.send({ "oldPassword": "Asdf123$", "newPassword": "" })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should check for both password similar", done => {
			chai.request(url)
				.post(userContext.baseURL + "password")
				.set(userContext.headers)
				.send({ "oldPassword": "Asdf123@", "newPassword": "Asdf123@" })
				.end((err, res) => {
					expect(res).to.have.status(403);
					done();
				});
		});
		xit("Should return ok", done => {
			chai.request(url)
				.post(userContext.baseURL + "password")
				.set(userContext.headers)
				.send({ "oldPassword": "Asdf123@", "newPassword": "Asdf123@" })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});
	describe("Forgot Password", () => {
		xit("Should check client is present", done => {
			chai.request(url)
				.post(userContext.baseURL + "forgotpassword")
				.send({ "email": "tejas.shinde@ahem.email", "cultureCode": lang_code,  "client": "" })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		xit("Should check email is present", done => {
			chai.request(url)
				.post(userContext.baseURL + "forgotpassword")
				.send({ "email": "", "cultureCode": lang_code,  "client": client })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		xit("Should check culturecode is present", done => {
			chai.request(url)
				.post(userContext.baseURL + "forgotpassword")
				.send({ "email": "tejas.shinde@ahem.email", "cultureCode": "",  "client": client })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		xit("Should return ok", done => {
			chai.request(url)
				.post(userContext.baseURL + "forgotpassword")
				.send({ "email": "tejas.shinde@ahem.email", "cultureCode": lang_code,  "client": client })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});
	describe("Verify Auth", () => {
		it("Should check client is present", done => {
			chai.request(url)
				.get(userContext.baseURL + "verifyauth")
				.query({
					"activationToken": activationToken,
					"client": ""
				})
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should check activation token is provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "verifyauth")
				.query({
					"activationToken": "",
					"client": client
				})
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		xit("Should return ok", done => {
			chai.request(url)
				.get(userContext.baseURL + "verifyauth")
				.query({
					"activationToken": activationToken,
					"client": client
				})
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});
	describe("Reset Password", () => {
		it("Should check client is present", done => {
			chai.request(url)
				.post(userContext.baseURL + "resetpassword")
				.send({ "activationToken": activationToken, "password": "Asdf123@", "client": "" })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should check activation token is provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "resetpassword")
				.send({ "activationToken": "", "password": "Asdf123@", "client": client })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should check password is provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "resetpassword")
				.send({ "activationToken": activationToken, "password": "", "client": client })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		xit("Should return ok", done => {
			chai.request(url)
				.post(userContext.baseURL + "resetpassword")
				.send({ "activationToken": activationToken, "password": "Asdf123@", "client": client })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});
	describe("Logout", () => {
		xit("Should check token is provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "logout")
				.set({})
				.send({})
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		xit("Should return ok", done => {
			chai.request(url)
				.post(userContext.baseURL + "logout")
				.set(userContext.headers)
				.send({})
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});
});
