/* eslint-disable require-jsdoc */
class UserContext {
	constructor() {
		if(!UserContext.instance) {
			UserContext.instance =  this;
		}
		const args = process.argv.slice(4);
		this.baseURL = "/v1/api/";
		this.headers = "";
		this.client = args[0];
		this.langCode = "en-US";
		this.role = args[1],
		this.applicationAlphId = "";
		this.webRefNo = "";
		this.inwardNo = "";
		this.documentSelected = "";
		this.statusList = [];
		return UserContext.instance;
	}

	getUserContext (cultureCode, client) {
		switch (this.role) {
			case "OCSupervisor" : return {
				"employeeName": "OCSQAOne", "password": "Asdf123$", "cultureCode": cultureCode, "client": client
			};
			case "MOFA" : return {
				"employeeName": "MFAQAOne", "password": "Asdf123$", "cultureCode": cultureCode, "client": client
			};
			default : "";
		}
	}

	getReportNames () {
		switch (this.client) {
			case "vnm" : if(this.role === "OCSupervisor") {
				return ["DSRByPOS", "DSRByNationality", "DSRByVisaCategory", "VisaApplicationStatusReport", "QCReport"];
			} else if(this.role === "MOFA") {
				return ["DSRByPOS", "DSRByNationality", "DSRByVisaCategory", "VisaApplicationStatusReport", "QCReport"];
			}
				break;
			case "precheck" : if(this.role === "OCSupervisor") {
				return ["DSRByPOS", "DSRByNationality", "DSRByVisaCategory", "VisaApplicationStatusReport", "QCReport"];
			} else if(this.role === "MOFA") {
				return ["DSRByPOS", "DSRByNationality", "DSRByVisaCategory", "VisaApplicationStatusReport", "QCReport"];
			}
				break;
			default :  return [];
		}
	}

	getMasterList () {
		switch (this.client) {
			case "vnm" : return ["gender", "city", "country-code", "nationality", "residency",
				"employeerole", "status", "visaCategory", "visaType", "document", "status-postpayment"];
			case "precheck" : return ["gender", "city", "country-code","nationality", "residency",
				"employeerole", "status", "visaCategory", "visaType", "document", "status-postpayment", "destination"];
			default :  return [];
		}
	}

	getTabListRoleWise () {
		switch(this.role) {
			case "OCSupervisor" : return ["New", "Assigned", "InProgress", "Completed"];
			case "MOFA" : return ["New", "Assigned", "Completed"];
			default : return [];
		}
	}

	setHeaders (token) {
		this.headers = { "Authorization": token };
	}

	setStatusList (statusList) {
		this.statusList = statusList;
	}

	setApplicationSelected (selectedItem) {
		this.applicationAlphId = selectedItem.applicationAlphId;
		this.webRefNo = selectedItem["Web Reference Number"];
		this.inwardNo = selectedItem["Inward Number"];
	}

	setDocumentSelected (selectedDocument) {
		this.selectedDocument = selectedDocument;
	}
}

const instance = new UserContext();

module.exports = instance;
