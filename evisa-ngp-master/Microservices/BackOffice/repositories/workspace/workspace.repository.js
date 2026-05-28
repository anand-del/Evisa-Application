/**
 * @module WorkspaceRepository
 * @description Workspace repository
 * @author KenySushant
 */
const sqlProcess = require("../../database_adapters/mssql/index");
const { commonUtility } = require("./../../utility");

module.exports.getApplicationsStatusCounts = async (data) => {
	const values = [
		{ key: "empId", value: data.employeeId },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "cultureCode", value: data.cultureCode }
	];
	const output = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_ApplicationCountGet",
		values,
		data.client
	);

	return commonUtility.extractDataFromSPOutput(output);
};

module.exports.getPendingPaymentList = async (data) => {
	const values = [
		{ key: "empId", value: data.employeeId },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "cultureCode", value: data.cultureCode },
		{ key: "sessionList", value: data.sessionList }
	];
	const output = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_PushPayment",
		values,
		data.client
	);

	return commonUtility.extractDataFromSPOutput(output, true);
};

module.exports.getPaymentInfo = async (data) => {
	const query = `SELECT PAY.pgBankTransactionId AS rrn, PAY.amount, TAT.others AS trackothers, TAT.applicationAlphId, TAT.createdBy
					FROM TrnApplicationTrack AS TAT
					INNER JOIN TrnPayment PAY ON TAT.applicantGroupNumId = PAY.applicantGroupNumId AND PAY.isPaid = 1
					WHERE TAT.multitenancyId = @multitenancyId AND TAT.applicationMFAKey = @sessionID`;

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "sessionID", value: data.sessionID }
	];

	const response = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractDataFromQueryOutput(response);
};

module.exports.saveResponse = async function(queryData, client) {
	const query = `UPDATE TrnApplicationTrack
				   SET others = @others WHERE applicationAlphId = @applicationAlphId AND createdBy = @userId AND multitenancyId = @multitenancyId`;

	const values = [
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "userId", value: queryData.userId },
		{ key: "others", value: queryData.others },
		{ key: "multitenancyId", value: queryData.multitenancyId },
	];
	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractRowsAffectedFromQueryOutput(data);
},

module.exports.getApplicationsSummary = async (data) => {
	const values = [
		{ key: "empId", value: data.employeeId },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "cultureCode", value: data.cultureCode },
		{ key: "fromDate", value: data.fromDate },
		{ key: "toDate", value: data.toDate },
		{ key: "workspaceTab", value: data.workspaceTab },
		{ key: "rowIndex", value: data.rowIndex },
		{ key: "noOfRecords", value: data.noOfRecords },
		{ key: "filterOne", value: commonUtility.checkIfDataExists(data.filterOne) ? data.filterOne : null },
		{ key: "filterTwo", value: commonUtility.checkIfDataExists(data.filterTwo) ? data.filterTwo : null },
		{ key: "filterThree", value: commonUtility.checkIfDataExists(data.filterThree) ? data.filterThree : null },
		{ key: "filterFour", value: commonUtility.checkIfDataExists(data.filterFour) ? data.filterFour : null },
		{ key: "filterFive", value: commonUtility.checkIfDataExists(data.filterFive) ? data.filterFive : null }
	];

	const applicationSummary = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_WorkSpaceTabClick",
		values,
		data.client
	);

	return commonUtility.extractDataFromSPOutput(applicationSummary, true);
};

module.exports.getVAFDetails = async (data) => {
	const values = [
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "empId", value: data.employeeId },
		{ key: "cultureCode", value: data.cultureCode },
	];

	const vafDetails = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_WorkSpaceVAFDetail",
		values,
		data.client
	);

	return commonUtility.extractDataFromSPOutput(vafDetails, true);
};

module.exports.getApplicationNumIdAndStatusIdByApplicationAlphId = async (data) => {
	const query = `SELECT TAT.applicationNumId, TAT.statusId, MS.masterCode as StatusName
				   FROM TrnApplicationTrack TAT WITH (NOLOCK)
				   INNER JOIN LstStatus MS ON MS.id = TAT.statusId
				   WHERE TAT.applicationAlphId = @applicationAlphId AND TAT.multitenancyId = @multitenancyId`;

	const values = [
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "multitenancyId", value: data.multitenancyId },
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractSingleDataFromQueryOutput(output);
};

module.exports.addApplicationHistory = async (data) => {
	const query = `INSERT INTO TrnApplicationHistory (applicationNumId, statusId, screenName, createdBy, createdDateTime)
				   VALUES (@applicationNumId, @statusId, @screenName, @employeeId, GETDATE())`;

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "applicationNumId", value: data.applicationNumId },
		{ key: "statusId", value: data.statusId },
		{ key: "screenName", value: data.screenName },
		{ key: "employeeId", value: data.employeeId },
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractRowsAffectedFromQueryOutput(output);
};

module.exports.updateVAFDetails = async (data) => {
	const {
		uData,
		hData,
		client,
		multitenancyId,
	} = data;

	const promiseArray = [];

	const tableNames = {
		applicantInformation: {
			name: "TrnApplicantDetail",
			whereClause: " FROM TrnApplicantDetail TAD INNER JOIN TrnApplicationTrack TAT ON TAD.applicantDetailId = TAT.applicantDetailId WHERE TAT.applicationAlphId = @applicationAlphId AND multitenancyId = @multitenancyId",
			screenName: "Applicant Information Updated",
		},
		travelInformation: {
			name: "TrnTravelInformation",
			whereClause: " FROM TrnTravelInformation TTI INNER JOIN TrnApplicationTrack TAT ON TTI.travelInformationId = TAT.travelInformationId WHERE TAT.applicationAlphId = @applicationAlphId AND multitenancyId = @multitenancyId",
			screenName: "Travel Information Updated",
		},
		passportInformation: {
			name: "TrnApplicantPassport",
			whereClause: " FROM TrnApplicantPassport TAP INNER JOIN TrnApplicationTrack TAT ON TAP.passportId = TAT.passportId WHERE TAT.applicationAlphId = @applicationAlphId AND multitenancyId = @multitenancyId",
			screenName: "Applicant Passport Updated",
		},
		accommodationInformation: {
			name: "TrnAccommodation",
			whereClause: " FROM TrnAccommodation TA INNER JOIN TrnApplicationTrack TAT ON TA.accommodationId = TAT.accommodationId WHERE TAT.applicationAlphId = @applicationAlphId AND multitenancyId = @multitenancyId",
			screenName: "Accomodation Updated",
		},
		vafInformation: {
			name: "TrnVAF",
			whereClause: " FROM TrnVAF VAF INNER JOIN TrnApplicationTrack TAT ON VAF.vafId = TAT.vafId WHERE TAT.applicationAlphId = @applicationAlphId AND multitenancyId = @multitenancyId",
			screenName: "VAF Updated",
		},
		eligibilityCriteria: {
			name: "TrnApplicationTrackDetails",
			whereClause: " FROM TrnApplicationTrackDetails TATD INNER JOIN TrnApplicationTrack TAT ON TATD.applicationNumId = TAT.applicationNumId WHERE TAT.applicationAlphId = @applicationAlphId AND TAT.multitenancyId = @multitenancyId",
			screenName: "Eligibility Updated"
		},
		trackInformation: {
			name: "TrnApplicationTrack",
			whereClause: " FROM TrnApplicationTrack TAT WHERE TAT.applicationAlphId = @applicationAlphId AND TAT.multitenancyId = @multitenancyId",
			screenName: "Track Details Updated"
		}
	};

	for (let key in uData) {
		if (Object.keys(uData[key])) {
			let statement = commonUtility.createUpdateStatement(tableNames[key].name, uData[key], "System");
			statement.query += tableNames[key].whereClause;
			statement.val.push({ key: "multitenancyId", value: multitenancyId });
			statement.val.push({ key: "applicationAlphId", value: hData.applicationAlphId });

			const updatePromise = sqlProcess.executeQuery(statement.query, statement.val, client);
			promiseArray.push(updatePromise);

			const statusId = await this.getStatusIdFromCode({ masterCode: key, multitenancyId, client });
			let historyPromise = null;
			if (statusId) {
				historyPromise = this.addApplicationHistory({
					applicationNumId: hData.applicationNumId,
					multitenancyId,
					statusId: statusId.id,
					screenName: tableNames[key].screenName,
					employeeId: hData.employeeId,
					client
				});
			}
			promiseArray.push(historyPromise);
		}
	}

	await Promise.all(promiseArray);

	//update track for Applicant name
	let statement = commonUtility.createUpdateStatement("TrnApplicationTrack",
		{
			"applicantName": hData.applicantName
		}, "System");
	statement.query += " WHERE applicationAlphId = @applicationAlphId AND multitenancyId = @multitenancyId";
	statement.val.push({ key: "multitenancyId", value: multitenancyId });
	statement.val.push({ key: "applicationAlphId", value: hData.applicationAlphId });
	sqlProcess.executeQuery(statement.query, statement.val, client);

	return true;
};

module.exports.getStatusIdFromCode = async (data) => {
	const query = `SELECT id FROM LstStatus 
				   WHERE masterCode = @masterCode AND multitenancyId = @multitenancyId`;

	const values = [
		{ key: "masterCode", value: data.masterCode },
		{ key: "multitenancyId", value: data.multitenancyId },
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractSingleDataFromQueryOutput(output);
};

module.exports.getTabCountBasedOnFilter = async (data) => {
	const values = [
		{ key: "empId", value: data.employeeId },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "cultureCode", value: data.cultureCode },
		{ key: "fromDate", value: data.fromDate },
		{ key: "toDate", value: data.toDate },
		{ key: "workSpaceTab", value: data.tab },
		{ key: "filterOne", value: commonUtility.checkIfDataExists(data.filterOne) ? data.filterOne : null },
		{ key: "filterTwo", value: commonUtility.checkIfDataExists(data.filterTwo) ? data.filterTwo : null },
		{ key: "filterThree", value: commonUtility.checkIfDataExists(data.filterThree) ? data.filterThree : null },
		{ key: "filterFour", value: commonUtility.checkIfDataExists(data.filterFour) ? data.filterFour : null },
		{ key: "filterFive", value: commonUtility.checkIfDataExists(data.filterFive) ? data.filterFive : null }
	];
	const output = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_WorkSpaceSearch",
		values,
		data.client
	);

	return commonUtility.extractDataFromSPOutput(output);
};


module.exports.getFieldHistory = async (data) => {

	const query="SELECT applicationNumId, changeData from TrnDataChangeHistory where applicationNumId=@applicationNumId ";
	const values = [
		{ key: "applicationNumId", value: data.applicationNumId }
	];
	const output =await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractDataFromQueryOutput(output);
};

module.exports.addFieldHistory = async (data) => {

	const query="INSERT INTO TrnDataChangeHistory VALUES(@applicationNumId, @changeData, GETDATE(),GETDATE())";

	const values = [
		{ key: "applicationNumId", value: data.applicationNumId },
		{ key: "changeData", value: data.changeData }
	];
	const output =await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractRowsAffectedFromQueryOutput(output);
};

module.exports.updateFieldHistory = async (data) => {

	const query=`UPDATE TrnDataChangeHistory SET modifiedDateTime=GETDATE(),changeData=@changeData
				   WHERE applicationNumId=@applicationNumId`;

	const values = [
		{ key: "applicationNumId", value: data.applicationNumId },
		{ key: "changeData", value: data.changeData }
	];
	const output =await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractRowsAffectedFromQueryOutput(output);
};

module.exports.getFamilyMember = async (queryData, client) => {
	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "applicantGroupAlphId", value: queryData.applicantGroupAlphId },
		{ key: "userId", value: queryData.userId },
		{ key: "cultureCode", value: queryData.cultureCode },
	];

	const familMemberDetails = await sqlProcess.executeStoredProcedure(
		"PROC_Online_GetFamilyMember",
		values,
		client
	);

	return commonUtility.extractDataFromQueryOutput(familMemberDetails);
};

