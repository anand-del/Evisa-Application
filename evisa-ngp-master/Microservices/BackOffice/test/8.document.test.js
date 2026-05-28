let chai = require("chai");
let chaiHttp = require("chai-http");
const { ServiceBroker } = require("moleculer");
const fs = require("fs");
const path = require("path");
const apiServer = require("../services/v1.gateway.service");
const documentServer = require("../services/v1.document.service");
let expect = chai.expect;
chai.use(chaiHttp);
let userContext = require("./userContext");

let selectedItem = null;

describe("Document Service test cases", () => {
	let broker = new ServiceBroker({ logger: false });
	let apiService = broker.createService(apiServer);
	broker.createService(documentServer);

	beforeEach(() => broker.start());
	afterEach(() => broker.stop());
	const url = apiService.server;

	describe("Get document summary", () => {
		it("Should check for token provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "documents/" + userContext.applicationAlphId + "/summary")
				.set({})
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should check application provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "documents/" + "" + "/summary")
				.set(userContext.headers)
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(404);
					done();
				});
		});
		it("Should check for valid application provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "documents/" + "9e009cee-ff15-4900-9327-504ea5a91024" + "/summary")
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
				.get(userContext.baseURL + "documents/" + userContext.applicationAlphId + "/summary")
				.set(userContext.headers)
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(200);
					expect(res.body.data).to.have.length.greaterThan(0);
					//set document object
					selectedItem = res.body.data[Math.floor(Math.random() * res.body.data.length)];
					userContext.setDocumentSelected(selectedItem);
					done();
				});
		});
	});
	describe("upload document file", () => {
		it("Should check for token provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "documents/upload")
				.set({})
				.send({})
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should check application provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "documents/upload")
				.set(userContext.headers)
				.field("Content-Type", "multipart/form-data")
				.field("documentListId", selectedItem.documentListId).field("fileName", "foo.jpg").field("width", "100")
				.field("height", 200).field("originalFileName", "foo.jpg").field("mimeType", "image/jpeg")
				.attach("document", fs.readFileSync(path.join(__dirname, "./files/IND_Pramod.jpg")), "IND_Pramod.jpg")
				.end((err, res) => {
					expect(res).to.have.status(400);
					done();
				});
		});
		it("Should check document list id provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "documents/upload")
				.set(userContext.headers)
				.field("applicationAlphId", userContext.applicationAlphId).field("fileName", "foo.jpg").field("width", "100")
				.field("height", 200).field("originalFileName", "foo.jpg").field("mimeType", "image/jpeg")
				.attach("document", fs.readFileSync(path.join(__dirname, "./files/IND_Pramod.jpg")), "IND_Pramod.jpg")
				.end((err, res) => {
					expect(res).to.have.status(400);
					done();
				});
		});
		it("Should check document provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "documents/upload")
				.set(userContext.headers)
				.field("documentListId", 53).field("applicationAlphId", userContext.applicationAlphId).field("fileName", "foo.jpg").field("width", "100")
				.field("height", 200).field("originalFileName", "foo.jpg").field("mimeType", "image/jpeg")
				.end((err, res) => {
					expect(res).to.have.status(400);
					done();
				});
		});
		it("Should check for valid document provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "documents/upload")
				.set(userContext.headers)
				.field("documentListId", 53).field("applicationAlphId", userContext.applicationAlphId).field("fileName", "foo.jpg").field("width", "100")
				.field("height", 200).field("originalFileName", "foo.jpg").field("mimeType", "image/jpeg")
				.attach("document", fs.readFileSync(path.join(__dirname, "./files/Invalid_Document.sql")), "Invalid_Document.sql")
				.end((err, res) => {
					expect(res).to.have.status(400);
					done();
				});
		});
		it("Should upload document", done => {
			chai.request(url)
				.post(userContext.baseURL + "documents/upload")
				.set(userContext.headers)
				.field("documentListId", userContext.selectedDocument.documentListId).field("applicationAlphId", userContext.applicationAlphId).field("fileName", "foo.jpg").field("width", "100")
				.field("height", 200).field("originalFileName", "foo.jpg").field("mimeType", "image/jpeg")
				.attach("document", fs.readFileSync(path.join(__dirname, "./files/IND_Pramod.jpg")), "IND_Pramod.jpg")
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});
	describe("Replace document file", () => {
		it("Should check for token provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "documents/upload")
				.set({})
				.send({})
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should check application provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "documents/upload")
				.set(userContext.headers)
				.field("documentListId", 53).field("fileName", "foo.jpg").field("width", "100")
				.field("height", 200).field("originalFileName", "foo.jpg").field("mimeType", "image/jpeg")
				.attach("document", fs.readFileSync(path.join(__dirname, "./files/IND_Pramod.jpg")), "IND_Pramod.jpg")
				.end((err, res) => {
					expect(res).to.have.status(400);
					done();
				});
		});
		it("Should check document list id provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "documents/upload")
				.set(userContext.headers)
				.field("applicationAlphId", userContext.applicationAlphId).field("fileName", "foo.jpg").field("width", "100")
				.field("height", 200).field("originalFileName", "foo.jpg").field("mimeType", "image/jpeg")
				.attach("document", fs.readFileSync(path.join(__dirname, "./files/IND_Pramod.jpg")), "IND_Pramod.jpg")
				.end((err, res) => {
					expect(res).to.have.status(400);
					done();
				});
		});
		it("Should check document provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "documents/upload")
				.set(userContext.headers)
				.field("documentListId", 53).field("applicationAlphId", userContext.applicationAlphId).field("fileName", "foo.jpg").field("width", "100")
				.field("height", 200).field("originalFileName", "foo.jpg").field("mimeType", "image/jpeg")
				.end((err, res) => {
					expect(res).to.have.status(400);
					done();
				});
		});
		it("Should check for valid document provided", done => {
			chai.request(url)
				.post(userContext.baseURL + "documents/upload")
				.set(userContext.headers)
				.field("documentListId", 53).field("applicationAlphId", userContext.applicationAlphId).field("fileName", "foo.jpg").field("width", "100")
				.field("height", 200).field("originalFileName", "foo.jpg").field("mimeType", "image/jpeg")
				.attach("document", fs.readFileSync(path.join(__dirname, "./files/Invalid_Document.sql")), "Invalid_Document.sql")
				.end((err, res) => {
					expect(res).to.have.status(400);
					done();
				});
		});
		it("Should replace document", done => {
			chai.request(url)
				.post(userContext.baseURL + "documents/upload")
				.set(userContext.headers)
				.field("documentListId", userContext.selectedDocument.documentListId).field("applicationAlphId", userContext.applicationAlphId).field("fileName", "foo.jpg").field("width", "100")
				.field("height", 200).field("originalFileName", "foo.jpg").field("mimeType", "image/jpeg")
				.field("applicantDocId", userContext.selectedDocument.applicantDocId)
				.attach("document", fs.readFileSync(path.join(__dirname, "./files/IND_Pramod.jpg")), "IND_Pramod.jpg")
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});
	describe("Get Document", () => {
		it("Should check for token provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "documents/" + userContext.selectedDocument.applicantDocId)
				.set({})
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should check application docid provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "documents/" + "")
				.set(userContext.headers)
				.query({ "applicationAlphId": userContext.applicationAlphId })
				.end((err, res) => {
					expect(res).to.have.status(404);
					done();
				});
		});
		it("Should check application provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "documents/" + userContext.selectedDocument.applicantDocId)
				.set(userContext.headers)
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should check valid application provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "documents/" + userContext.selectedDocument.applicantDocId)
				.set(userContext.headers)
				.query({ "applicationAlphId": "9e009cee-ff15-4900-9327-504ea5a91024" })
				.end((err, res) => {
					expect(res).to.have.status(404);
					done();
				});
		});
		it("Should return document", done => {
			chai.request(url)
				.get(userContext.baseURL + "documents/" + userContext.selectedDocument.applicantDocId)
				.set(userContext.headers)
				.query({ "applicationAlphId": userContext.applicationAlphId })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});
	describe("Delete Document", () => {
		it("Should check for token provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "documents/delete")
				.set({})
				.query({})
				.end((err, res) => {
					expect(res).to.have.status(401);
					done();
				});
		});
		it("Should check for application id is provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "documents/delete")
				.set(userContext.headers)
				.query({ "applicantDocId": userContext.selectedDocument.applicantDocId })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should check for application doc id is provided", done => {
			chai.request(url)
				.get(userContext.baseURL + "documents/delete")
				.set(userContext.headers)
				.query({ "applicationAlphId": userContext.applicationAlphId })
				.end((err, res) => {
					expect(res).to.have.status(422);
					done();
				});
		});
		it("Should delete document", done => {
			chai.request(url)
				.get(userContext.baseURL + "documents/delete")
				.set(userContext.headers)
				.query({ "applicationAlphId": userContext.applicationAlphId, applicantDocId: userContext.selectedDocument.applicantDocId })
				.end((err, res) => {
					expect(res).to.have.status(200);
					done();
				});
		});
	});
});
