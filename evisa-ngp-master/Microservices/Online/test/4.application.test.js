"use strict";

process.env.NODE_ENV = "develop";

let chai = require("chai");
let chaiHttp = require("chai-http");
const { ServiceBroker } = require("moleculer");
const apiServer = require("../services/v1.gateway.service");
const applicationServer = require("../services/v1.application.service");
const passportServer = require("../services/v1.passport.service");
const travelServer = require("../services/v1.travel.service");
const accommodationServer = require("../services/v1.accommodation.service");
const additionalDetailServer = require("../services/v1.additionalDetails.service");
const applicantDetailServer = require("../services/v1.applicantDetails.service");


let expect = chai.expect;
chai.use(chaiHttp);
let userContext = require("./userContext");

let submitEligibilityEndPoint = `${userContext.baseUrl}/application/submit-eligibility`,
	getEligibilityEndPoint = `${userContext.baseUrl}/application/get-eligibility`,
	getApplicantListEndPoint = `${userContext.baseUrl}/application/get-applicants-list`,
	getSchemaEndPoint = `${userContext.baseUrl}/application/get-schema`,
	trackStatusEndPoint = `${userContext.baseUrl}/application/track-status`,
	deleteApplicationEndPoint = `${userContext.baseUrl}/application/delete-application`,
	saveDraftEndPoint = `${userContext.baseUrl}/application/save-draft`;


let eligibilityObj = {
	"residencyId": userContext.residencyId,
	"visaCategoryId": userContext.visaCategoryId,
	"visaTypeId": userContext.visaTypeId,
	"applicantGroupAlphId": null,
	"applicationAlphId": null,
	"routeId": userContext.routeId,
	"isDraft": false,
	"nationalityId": userContext.nationalityId,
	"posLocation": 1,
	"stage": "DocumentsUpload",
	"email": "kanchanaapplicant@ahem.email",
	"countryCode": "+1234",
	"mobileNumber": "4545454545",
	"flowSequence": [
		"eligibilityCriteria",
		"documentUpload",
		"applicantInformation",
		"travelInformation",
		"accommodationInformation",
		"disclaimer"
	]
};

let draftObj = {
	"applicantGroupAlphId": userContext.getUserContext().applicantGroupAlphId,
	"applicationAlphId": userContext.getUserContext().applicationAlphId,
	"applicantInformation": {
		"surNameAtBirth": "draft Surname",
	},
	"travelInformation": {
		"arrivalPNRNumber": "draft APNR1",

	},
	"accommodationInformation": {
		"streetAddress": "draft street address"
	},
	"additionalInformation": {
		"fatherName": "draftfatherName",
		"motherName": "draftmotherName",
	},
	"passportInformation": {
		"givenName": "draft givenName"
	}
};
let webRefNo = "W10102196734464";

describe("Test 'application' service", () => {

	let broker = new ServiceBroker({ logger: false });

	let apiService = broker.createService(apiServer);
	broker.createService(applicationServer);
	broker.createService(passportServer);
	broker.createService(travelServer);
	broker.createService(accommodationServer);
	broker.createService(additionalDetailServer);
	broker.createService(applicantDetailServer);


	beforeEach(() => broker.start());
	afterEach(() => broker.stop());

	const url = apiService.server;

	describe("Test 'submit-eligibility' ", () => {

		it("Should check for Authorization failure", done => {
			chai.request(url)
				.post(submitEligibilityEndPoint)
				.send(eligibilityObj)
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should check for empty body", done => {
			chai.request(url)
				.post(submitEligibilityEndPoint)
				.send({})
				.set({ "Authorization": userContext.getUserContext().token })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});


		it("Should return status OK (Create Group) ", done => {
			chai.request(url)
				.post(submitEligibilityEndPoint)
				.send(eligibilityObj)
				.set({ "Authorization": userContext.getUserContext().token })
				.end((err, res) => {
					let val = JSON.parse(res.text);
					userContext.setApplicantGroupId(val.data.applicantGroupAlphId);
					userContext.setApplicantAlphId(val.data.applicationAlphId);
					expect(res).to.have.status(200);
					done();
				});
		});

		it("Should return status OK (Add applicant to existing group) ", done => {
			eligibilityObj.applicantGroupAlphId = userContext.getUserContext().applicantGroupAlphId;
			chai.request(url)
				.post(submitEligibilityEndPoint)
				.send(eligibilityObj)
				.set({ "Authorization": userContext.getUserContext().token })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});

	});

	describe("Test 'get-eligibility' ", () => {

		it("Should check for Authorization failure", done => {
			chai.request(url)
				.get(getEligibilityEndPoint)
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should check for empty query params", done => {
			chai.request(url)
				.get(getEligibilityEndPoint)
				.query({})
				.set({ "Authorization": userContext.getUserContext().token })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});

		it("Should return status OK  ", done => {
			chai.request(url)
				.get(getEligibilityEndPoint)
				.query({
					applicationAlphId: userContext.getUserContext().applicationAlphId,
					applicantGroupAlphId: userContext.getUserContext().applicantGroupAlphId
				})
				.set({ "Authorization": userContext.getUserContext().token })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});

	});

	describe("Test 'get-applicants-list' ", () => {

		it("Should check for Authorization failure", done => {
			chai.request(url)
				.get(getApplicantListEndPoint)
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should check for empty query params", done => {
			chai.request(url)
				.get(getApplicantListEndPoint)
				.query({})
				.set({ "Authorization": userContext.getUserContext().token })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});

		it("Should return status OK  ", done => {
			chai.request(url)
				.get(getApplicantListEndPoint)
				.query({
					applicantGroupAlphId: userContext.getUserContext().applicantGroupAlphId
				})
				.set({ "Authorization": userContext.getUserContext().token })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});

	});


	describe("Test 'get-schema' ", () => {

		it("Should check for Authorization failure", done => {
			chai.request(url)
				.get(getSchemaEndPoint)
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});

		it("Should return status OK  ", done => {
			chai.request(url)
				.get(getSchemaEndPoint)
				.set({ "Authorization": userContext.getUserContext().token })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});

	});

	describe("Test 'track-status' ", () => {


		it("Should check for empty query params", done => {
			chai.request(url)
				.get(trackStatusEndPoint)
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});

		it("Should return status OK  ", done => {
			chai.request(url)
				.get(trackStatusEndPoint)
				.query({
					client: userContext.getUserContext().client,
					cultureCode: userContext.getUserContext().cultureCode,
					webRefNo
				})
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});

	});


	describe("Test 'delete-application' ", () => {

		it("Should check for Authorization failure", done => {
			chai.request(url)
				.post(deleteApplicationEndPoint)
				.send({})
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});

		it("Should check for empty body", done => {
			chai.request(url)
				.post(deleteApplicationEndPoint)
				.send({})
				.set({ "Authorization": userContext.getUserContext().token })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});


		it("Should return status OK ", done => {
			chai.request(url)
				.post(deleteApplicationEndPoint)
				.send({
					applicationAlphId: userContext.getUserContext().applicationAlphId,
					applicantGroupAlphId: userContext.getUserContext().applicantGroupAlphId,
				})
				.set({ "Authorization": userContext.getUserContext().token })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});

	});


	describe("Test 'save-draft' ", () => {

		it("Should check for Authorization failure", done => {
			chai.request(url)
				.post(saveDraftEndPoint)
				.send({})
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});

		it("Should return status OK", done => {
			chai.request(url)
				.post(saveDraftEndPoint)
				.send(draftObj)
				.set({ "Authorization": userContext.getUserContext().token })
				.end((err, res) => {
					let val = JSON.parse(res.text);
					userContext.setApplicantGroupId(val.data.applicantGroupAlphId);
					userContext.setApplicantAlphId(val.data.applicationAlphId);
					expect(res).to.have.status(200);
					done();
				});
		});

	});
});
