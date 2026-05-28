/**
 * @module PassportRepository
 * @description Respository for Passport
 * @author TejasShinde
 */
const sqlProcess = require("../../database_adapters/mssql/index");
const { commonUtility } = require("./../../utility");
const commonRepository = require("./../common");

module.exports.upsertPassport = async (data, client) => {
	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "salutationId", value: data.salutationId },
		{ key: "givenName", value: data.givenName },
		{ key: "surName", value: data.surName },
		{ key: "middleName", value: data.middleName },
		{ key: "genderId", value: data.genderId },
		{ key: "dateOfBirth", value: data.dateOfBirth },
		{ key: "passportNumber", value: data.passportNumber },
		{ key: "passportTypeId", value: data.passportTypeId },
		{ key: "issueDate", value: data.issueDate },
		{ key: "expiryDate", value: data.expiryDate },
		{ key: "placeOfIssue", value: data.placeOfIssue },
		{ key: "nationalityId", value: data.nationalityId },
		{ key: "permanentAddress", value: data.permanentAddress },
		{ key: "userId", value: data.userId },
		{ key: "others", value: JSON.stringify(data.others) },
		{ key: "isDraftFlag", value: data.isDraft },
		{ key: "nextStatusName", value: data.stage },
		{ key: "applicantName", value: data.applicantName },
	];

	const passportContents = await sqlProcess.executeStoredProcedure(
		"PROC_Online_PassportAdd",
		values,
		client
	);

	return commonUtility.extractSingleDataFromQueryOutput(passportContents);
};

module.exports.getPassport = async (queryData, client) => {
	let query;
	if(client=="qat"){
		query = `SELECT salutationId, UM.firstName AS givenName, surName, middleName, genderId, UM.DateofBirth AS dateOfBirth, TAP.nationalityId, JSON_VALUE(TAT.others,'$.passportNo') AS passportNumber, email ,mobileNumber , nationalityISDcode AS nationalityISDCode,
					passportTypeId, issueDate, expiryDate,placeOfIssue,permanentAddress, TAP.others
					FROM TrnApplicationTrack TAT INNER JOIN TrnApplicantPassport TAP
					ON TAT.passportId = TAP.passportId INNER JOIN UserMaster UM on  TAT.createdBy = UM.userId
					WHERE TAT.multitenancyId = @multitenancyId AND TAT.applicationAlphId = @applicationAlphId AND TAT.createdBy = @userId`;
	}else{
		query = `SELECT salutationId, givenName, surName, middleName, genderId, TAP.dateOfBirth, TAP.nationalityId, passportNumber, email ,mobileNumber , nationalityISDcode AS nationalityISDCode,
					passportTypeId, issueDate, expiryDate,placeOfIssue,permanentAddress, TAP.others
					FROM TrnApplicationTrack TAT INNER JOIN TrnApplicantPassport TAP
					ON TAT.passportId = TAP.passportId INNER JOIN UserMaster UM on  TAT.createdBy = UM.userId
					WHERE TAT.multitenancyId = @multitenancyId AND TAT.applicationAlphId = @applicationAlphId AND TAT.createdBy = @userId`;
	}

	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "userId", value: queryData.userId },
	];
	const dbResult = await sqlProcess.executeQuery( query,values,client );
	return commonUtility.extractSingleDataFromQueryOutput( dbResult );
};

module.exports.getMappedObj = async (passportObj, client, multitenancyId, cultureCode) => {

	//remove buffer content
	delete passportObj.fileContent;

	let queryData={
		cultureCode,
		multitenancyId,
	};

	return {
		salutationId: passportObj.SaluationId ? await commonRepository.getMasterForExtraction( queryData,"MstSalutation",passportObj.SaluationId,client ):"",
		genderId: passportObj.GenderId ? await commonRepository.getMasterForExtraction( queryData,"MstGender",passportObj.GenderId,client ):"",
		issueDate: passportObj.IssueDate ? commonUtility.getFormattedDate(passportObj.IssueDate) : "",
		placeOfIssue: passportObj.PlaceOfIssue ? passportObj.PlaceOfIssue : "",
		expiryDate: passportObj.ExpiryDate ? commonUtility.getFormattedDate(passportObj.ExpiryDate) : "",
		dateOfBirth: passportObj.DateOfBirth ? commonUtility.getFormattedDate(passportObj.DateOfBirth) : "",
		givenName: passportObj.GivenName ? passportObj.GivenName : "",
		middleName: passportObj.MiddleName ? passportObj.MiddleName : "",
		surName: passportObj.SurName ? passportObj.SurName : "",
		passportNumber: passportObj.PassportNumber ? passportObj.PassportNumber : ""
	};
};

module.exports.addFamilyMember = async (data, client) => {
	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "applicantGroupAlphId", value: data.applicantGroupAlphId },
		{ key: "salutationId", value: data.salutationId },
		{ key: "givenName", value: data.givenName },
		{ key: "surName", value: data.surName },
		{ key: "middleName", value: data.middleName },
		{ key: "genderId", value: data.genderId },
		{ key: "dateOfBirth", value: data.dateOfBirth },
		{ key: "passportNumber", value: data.passportNumber },
		{ key: "passportTypeId", value: data.passportTypeId },
		{ key: "issueDate", value: data.issueDate },
		{ key: "expiryDate", value: data.expiryDate },
		{ key: "placeOfIssue", value: data.placeOfIssue },
		{ key: "nationalityId", value: data.nationalityId },
		{ key: "permanentAddress", value: data.permanentAddress },
		{ key: "userId", value: data.userId },
		{ key: "others", value: JSON.stringify(data.others) },
		{ key: "isDraftFlag", value: data.isDraft },
		{ key: "nextStatusName", value: data.stage },
		{ key: "applicantName", value: data.applicantName },
	];

	const passportContents = await sqlProcess.executeStoredProcedure(
		"PROC_Online_FamilyMemberAdd",
		values,
		client
	);

	return commonUtility.extractSingleDataFromQueryOutput(passportContents);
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

	console.log(familMemberDetails); //disable-eslint-line

	return commonUtility.extractDataFromQueryOutput(familMemberDetails);
};


module.exports.updateFamilyMember = async (data, client) => {
	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "applicantGroupAlphId", value: data.applicantGroupAlphId },
		{ key: "givenName", value: data.givenName },
		{ key: "surName", value: data.surName },
		{ key: "middleName", value: data.middleName },
		{ key: "genderId", value: data.genderId },
		{ key: "dateOfBirth", value: data.dateOfBirth },
		{ key: "passportNumber", value: data.passportNumber },
		{ key: "passportTypeId", value: data.passportTypeId },
		{ key: "issueDate", value: data.issueDate },
		{ key: "expiryDate", value: data.expiryDate },
		{ key: "placeOfIssue", value: data.placeOfIssue },
		{ key: "userId", value: data.userId },
		{ key: "others", value: JSON.stringify(data.others) },
		{ key: "applicantName", value: data.applicantName },
	];

	const familMemberDetails = await sqlProcess.executeStoredProcedure(
		"PROC_Online_UpdateFamilyMember",
		values,
		client
	);

	return commonUtility.extractDataFromQueryOutput(familMemberDetails);
};
