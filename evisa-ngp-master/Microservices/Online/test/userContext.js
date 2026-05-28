/* eslint-disable require-jsdoc */
class UserContext {

	constructor() {
		if (!UserContext.instance) {
			UserContext.instance = this;
		}
		this.headers = "";
		this.baseUrl = "/v1/api";
		this.headers = "";
		this.applicationAlphId="";
		this.applicantGroupAlphId="";
		this.client = "vnm";
		this.cultureCode = "en-US";
		this.languageCode = "en";
		this.nationalityId = 97;
		this.residencyId = 1;
		this.visaCategoryId = 1;
		this.visaTypeId = 1;
		this.routeId = 1;
		this.documentId="";
		this.token="";
		this.requestType = ["InProgress", "Active", "Previous"];
		this.contentType;
		return UserContext.instance;
	}

	getUserContext() {
		return {
			client: this.client,
			cultureCode: this.cultureCode,
			token: this.token,
			applicationAlphId: this.applicationAlphId,
			applicantGroupAlphId: this.applicantGroupAlphId
		};
	}

	setHeaders(token) {
		this.token = token;
	}
	setApplicantGroupId(id) {
		this.applicantGroupAlphId = id;
	}
	setApplicantAlphId(id) {
		this.applicationAlphId = id;
	}
	getMaster() {
		switch (this.client) {
			case "cze": return ["airLines", "currency", "nationality", "costOfTravelling", "maritalStatus", "profession", "boolean", "passportType", "gender"];
			default: return [];
		}
	}
	getList() {
		switch (this.client) {
			case "cze": return ["city", "document", "service", "status", "district", "subDistrict", "termsAndConditions"];
			default: return [];
		}
	}

	setDocumentSelected(id) {
		this.documentId = id;
	}
}

const instance = new UserContext();

module.exports = instance;
