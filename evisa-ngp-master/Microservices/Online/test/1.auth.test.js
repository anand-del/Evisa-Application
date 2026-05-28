"use strict";

process.env.NODE_ENV = "develop";

let chai = require("chai");
let chaiHttp = require("chai-http");
const { ServiceBroker } = require("moleculer");
const apiServer = require("../services/v1.gateway.service");
const authServer = require("../services/v1.auth.service");
const notificationServer = require("../services/v1.notification.service");

let expect = chai.expect;
chai.use(chaiHttp);
let userContext = require("./userContext");


let registrationEndPoint = `${userContext.baseUrl}/auth/registration`,
	checkEmailExistEndPoint = `${userContext.baseUrl}/auth/check-email-exist`,
	generateOtpEndPoint = `${userContext.baseUrl}/auth/generate-otp`,
	verifyOtpEndPoint = `${userContext.baseUrl}/auth/verify-otp`,
	activateEndPoint = `${userContext.baseUrl}/auth/activate`,
	logoutEndPoint = `${userContext.baseUrl}/auth/logout`;

let client = userContext.getUserContext().client, cultureCode = userContext.getUserContext().cultureCode,
	languageCode=userContext.languageCode;

let activateLink="f66019d0e29e5d036dc7d048e951080c8d2ec4dbd789b1295e935087e24fccaf";


let registrationSamplObj = {
	"firstName": "kanchan",
	"lastName": "anthwal",
	"email": "kanchana@vfsglobal.com",
	"mobileNumber": "1234567890",
	"countryCode": "101",
	"supportCookies": false,
	"supportJavaScript": false,
	"nationalityId": userContext.nationalityId,
	"source": "test"
};

describe("Test 'auth' service", () => {

	let broker = new ServiceBroker({ logger: false });

	let apiService = broker.createService(apiServer);
	broker.createService(authServer);
	broker.createService(notificationServer);

	beforeEach(() => broker.start());
	afterEach(() => broker.stop());
	const url = apiService.server;


	describe("Test 'registration' ", () => {

		it("Should check for empty body", done => {
			chai.request(url)
				.post(registrationEndPoint)
				.send({})
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});

		// Passing only optional fields
		it("Should check for Mandatory Parameters validation", done => {
			chai.request(url)
				.post(registrationEndPoint)
				.send({
					"supportCookies": false,
					"supportJavaScript": false
				})
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});

		it("Should check for Email validation", done => {
			let localObj = { ...registrationSamplObj };//_.clone(registrationSamplObj);
			localObj.email = "kanchana@vfsgloobalc";//  Invalid email id
			chai.request(url)
				.post(registrationEndPoint)
				.send(Object.assign({}, userContext.getUserContext(), localObj))
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});

		it("Should check for MobileNumber with CountryCode validation", done => {

			let localObj = { ...registrationSamplObj };//_.clone(registrationSamplObj);
			localObj.mobileNumber = "123"; // Invalid phone number
			localObj.countryCode = "10"; // Invalid country code

			chai.request(url)
				.post(registrationEndPoint)
				.send(Object.assign({}, userContext.getUserContext(), localObj))
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});


		it("Should return status OK", done => {
			chai.request(url)
				.post(registrationEndPoint)
				.send(Object.assign({ client, cultureCode }, registrationSamplObj))
				.end((err, res) => {
					let val = JSON.parse(res.text);
					userContext.setHeaders(val.data.userContext.token);
					expect(res).to.have.status(200);
					done();
				});
		});

	});

	describe("Test 'check-email-exist' ", () => {

		it("Should check for empty query params", done => {
			chai.request(url)
				.get(checkEmailExistEndPoint)
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});

		it("Should return status OK", done => {
			chai.request(url)
				.get(checkEmailExistEndPoint)
				.query({ email: registrationSamplObj.email, client })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});

	describe("Test 'generate-otp' ", () => {
		it("Should check for empty body", done => {
			chai.request(url)
				.post(generateOtpEndPoint)
				.send({})
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});

		it("Should return status OK", done => {
			chai.request(url)
				.post(generateOtpEndPoint)
				.send({
					"email": registrationSamplObj.email,
					cultureCode,
					languageCode,
					client
				})
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});

	});

	describe("Test 'verify-otp' ", () => {
		it("Should check for empty body", done => {
			chai.request(url)
				.post(verifyOtpEndPoint)
				.send({})
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it( "Should check for invalid client",done => {
			chai.request(url)
				.post(verifyOtpEndPoint)
				.send({
					"email": registrationSamplObj.email,
					"OTP": "51377",
					"source": "test",
					cultureCode,
					languageCode,
					client: "test"
				})
				.end((err, res) => {
					expect(res).to.have.status(500);
					done();
				});
		} );
		it( "Should check for invalid OTP",done => {
			chai.request(url)
				.post(verifyOtpEndPoint)
				.send({
					"email": registrationSamplObj.email,
					"OTP": "00000",
					"source": "test",
					cultureCode,
					languageCode,
					client
				})
				.end((err, res) => {
					expect(res).to.have.status(403);
					done();
				});
		} );
		it("Should return status OK", done => {
			chai.request(url)
				.post(verifyOtpEndPoint)
				.send({
					"email": registrationSamplObj.email,
					"OTP": "51377",
					"source": "test",
					cultureCode,
					languageCode,
					client
				})
				.end((err, res) => {
					let val = JSON.parse(res.text);
					userContext.setHeaders(val.data.userContext.token);
					expect(res).to.have.status(200);
					done();
				});
		});
	});

	describe("Test 'activate' ", () => {

		xit("Should check for empty body", done => {
			chai.request(url)
				.post(activateEndPoint)
				.send({})
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});

		it( "Should check for invalid token",done => {
			chai.request(url)
				.post(activateEndPoint)
				.send({ token: "f66019d0e29e5d036dc7d048e951080cbdaea048bdb49668015dea62ahjhui8" })
				.end((err, res) => {
					expect(res).to.have.status(581);
					done();
				});
		} );
		it("Should return status OK", done => {
			chai.request(url)
				.post(activateEndPoint)
				.send({ token: activateLink })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});

	describe("Test 'logout' ", () => {

		it("Should check for invalid token", done => {

			chai.request(url)
				.post(logoutEndPoint)
				.send({
					"email": registrationSamplObj.email,
					cultureCode,
					client,
					source: "test"
				})
				.set({ "Authorization": "2erbwjhrhrgsjdvbjdhv22" })
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should return status OK", done => {

			chai.request(url)
				.post(logoutEndPoint)
				.send({
					"email": registrationSamplObj.email,
					cultureCode,
					client,
					source: "test"
				})
				.set({ "Authorization": userContext.getUserContext().token })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});
});
