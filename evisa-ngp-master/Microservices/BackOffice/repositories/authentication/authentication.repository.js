/**
 * @module AuthenticationRepository
 * @description Authentication repository
 * @author KenySushant
 */
const { encryption, commonUtility } = require("./../../utility");
const sqlProcess = require("../../database_adapters/mssql/index");

/**
 * Get Security Stamp by Employee Name
 *
 * @param {Object} data employeeName, multitenancyId, client
 *
 * @returns {String} Employee Details
 */
module.exports.getEmployeeDetails = async (data) => {
	let query = `SELECT EMP.activationLinkCreatedDateTime, EMP.activationLinkSentCount, EMP.empId, EMP.accessFailedCount,
	 EMP.employeeName, EMP.email, EMP.securityStamp, EMP.lastAccessedDateTime, EMP.token, ROL.id, 
	 JSON_VALUE(ROL.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'roleName', 
	 JSON_VALUE(ROL.displayName, '$.DefaultRoute') AS 'defaultRoute', Lsm.id as multitenancyId
	FROM EmpMaster EMP WITH (NOLOCK) INNER JOIN EmpRole ROL WITH (NOLOCK)
	ON EMP.roleId = ROL.id INNER JOIN LstMultitenancy LSM
	ON EMP.multitenancyId = LSM.id AND ROL.multitenancyid = LSM.id
	WHERE Lsm.masterCode = @client`;

	query += (data.email) ? " AND email = @email" : "";
	query += (data.employeeName) ? " AND employeeName = @employeeName" : "";

	const values = [
		{ key: "employeeName", value: data.employeeName },
		{ key: "email", value: data.email },
		{ key: "client", value: data.client },
		{ key: "cultureCode", value: data.cultureCode }
	];

	const employeeDetails = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractSingleDataFromQueryOutput(employeeDetails);
};

/**
 * Authenticate Employee
 *
 * @param {Object} data securityStamp, password, employeeName, client
 *
 * @returns {Object} Authentication details
 */
module.exports.authenticate = async (data) => {
	const passwordHash = encryption.encryptPassword(data.password, data.securityStamp);

	const query = "SELECT empId FROM EmpMaster WHERE employeeName = @employeeName  AND passwordHash = @passwordHash AND securityStamp = @securityStamp AND isActive = @isActive";

	const values = [
		{
			key: "employeeName",
			value: data.employeeName,
		},
		{
			key: "passwordHash",
			value: passwordHash,
		},
		{
			key: "securityStamp",
			value: data.securityStamp,
		},
		{
			key: "isActive",
			value: 1
		}
	];

	const employeeDetails = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractDataFromQueryOutput(employeeDetails).length ? true : false;
};

/**
 * Get Permissions
 *
 * @param {Object} data employeeId, multitenancyId, client
 *
 * @returns {Array} Permissions
 */
module.exports.getPermissions = async (data) => {
	const values = [
		{ key: "EmployeeId", value: data.employeeId },
		{ key: "MultitenancyId", value: data.multitenancyId },
		{ key: "CultureCode", value: data.cultureCode },
		{ key: "ApplicationName", value: "BackOffice - Operations" }
	];

	const permissions = await sqlProcess.executeStoredProcedure(
		"PROC_Hierarchy_EmployeeAccess",
		values,
		data.client
	);

	return commonUtility.extractDataFromSPOutput(permissions);
};

/**
 * Insert User Login History
 *
 * @param {Object} data employeeId,ipAddress,browser,activity,source,loginDateTime,result,userAgent,client
 *
 * @returns {Boolean} True if history inserted successfully
 */
module.exports.addLoginHistory = async (data) => {
	const query = `INSERT INTO EmpLoginHistory (empId, ipAddress, browser, activity, source, loginDateTime, result, userAgent, multitenancyId)
				   VALUES (@employeeId, @ipAddress, @browser, @activity, @source, @loginDateTime, @result, @userAgent, @multitenancyId)`;

	const values = [
		{ key: "employeeId", value: data.employeeId },
		{ key: "ipAddress", value: data.ipAddress },
		{ key: "browser", value: data.browser },
		{ key: "activity", value: data.activity },
		{ key: "source", value: data.source },
		{ key: "loginDateTime", value: data.loginDateTime },
		{ key: "result", value: data.result },
		{ key: "userAgent", value: data.userAgent },
		{ key: "multitenancyId", value: data.multitenancyId },
	];

	const acknowledgement = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.checkIfDataInsertedInSQL(acknowledgement);
};


module.exports.getSecurityStampAndPasswordHash = async (data) => {
	const query = `SELECT securityStamp, passwordHash
				   FROM EmpMaster
				   WHERE empId = @employeeId AND multitenancyId = @multitenancyId`;

	const values = [
		{ key: "employeeId", value: data.employeeId },
		{ key: "multitenancyId", value: data.multitenancyId },
	];

	const employeeDetails = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractSingleDataFromQueryOutput(employeeDetails);
};

module.exports.changePassword = async (data) => {
	const query = `BEGIN
				       UPDATE EmpMaster
				       SET passwordHash = @passwordHash WHERE empId = @employeeId AND multitenancyId = @multitenancyId
				       SELECT 'Password updated successfully' AS SqlOutput
				   END`;

	const values = [
		{ key: "employeeId", value: data.employeeId },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "passwordHash", value: data.passwordHash },
	];

	const acknowledgement = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractSqlOutputFromSPOutput(acknowledgement);
};

module.exports.updateToken = async (data) => {
	const query = `UPDATE EmpMaster
				   SET token = @token, accessFailedCount = @accessFailedCount
				   WHERE empId = @employeeId AND multitenancyId = @multitenancyId`;

	const values = [
		{ key: "employeeId", value: data.employeeId },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "token", value: data.token },
		{ key: "accessFailedCount", value: data.accessFailedCount }
	];

	const acknowledgement = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractRowsAffectedFromQueryOutput(acknowledgement);
};

module.exports.updateLastActiveDateTime = async (data) => {
	const query = `UPDATE EmpMaster
				   SET lastAccessedDateTime = @lastAccessedDateTime
				   WHERE empId = @employeeId AND multitenancyId = @multitenancyId`;

	const values = [
		{ key: "employeeId", value: data.employeeId },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "lastAccessedDateTime", value: data.lastAccessedDateTime },
	];

	const acknowledgement = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractRowsAffectedFromQueryOutput(acknowledgement);
};


module.exports.getTokenByEmployeeId = async (data) => {
	const query = `SELECT token from EmployeeMaster
				   WHERE employeeId = @employeeId AND multitenancyId = @multitenancyId`;

	const values = [
		{ key: "employeeId", value: data.employeeId },
		{ key: "multitenancyId", value: data.multitenancyId },
	];

	const employeeDetails = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractSingleDataFromQueryOutput(employeeDetails) && commonUtility.extractSingleDataFromQueryOutput(employeeDetails).token;
};

module.exports.blackListToken = async (data) => {
	const query = `INSERT INTO EmpBlackListedToken (token, createdBy, createdDateTime, multitenancyId)
				   VALUES(@token, @createdBy, GETDATE(), @multitenancyId)`;

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "token", value: data.token },
		{ key: "createdBy", value: data.createdBy },
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractRowsAffectedFromQueryOutput(output);
};

module.exports.isBlackListed = async (data) => {
	const query = `SELECT id
				   FROM EmpBlackListedToken
				   WHERE token = @token AND multitenancyId = @multitenancyId`;

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "token", value: data.token },
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.checkIfDataExists(commonUtility.extractDataFromQueryOutput(output));
};

module.exports.updateActivationLinkDateTime = async (data) => {
	const query = `Update EmpMaster 
				   SET
				   activationLinkCreatedDateTime = @ActivationLinkCreatedDateTime,
				   isResetPasswordRequired = @isResetPasswordRequired,
				   activationLinkSentCount = @activationLinkSentCount
				   WHERE
				   multitenancyId = @multitenancyId AND
				   email = @email AND employeeName = @employeeName`;

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "ActivationLinkCreatedDateTime", value: data.currentTime },
		{ key: "activationLinkSentCount", value: data.activationLinkSentCount },
		{ key: "isResetPasswordRequired", value: data.isResetPasswordRequired },
		{ key: "email", value: data.email },
		{ key: "employeeName", value: data.employeeName }
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractRowsAffectedFromQueryOutput(output);
};

module.exports.validateUser = async (data) => {
	const query = `SELECT securityStamp, passwordHash, employeeName, emp.multitenancyId, emp.activationLinkSentCount FROM EmpMaster emp INNER JOIN LstMultitenancy LM
			ON emp.multitenancyId = LM.id
			WHERE email = @email AND activationLinkCreatedDateTime = @activationLinkCreatedDateTime AND LM.masterCode = @client
			AND isResetPasswordRequired = @isResetPasswordRequired`;

	const values = [
		{ key: "client", value: data.client },
		{ key: "activationLinkCreatedDateTime", value: data.activationLinkCreatedDateTime },
		{ key: "isResetPasswordRequired", value: 1 },
		{ key: "email", value: data.email },
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractSingleDataFromQueryOutput(output);
};

module.exports.updateNewPassword = async (data) => {
	const query = `Update EmpMaster 
				   SET 
				   activationLinkCreatedDateTime = @ActivationLinkCreatedDateTime,
				   isResetPasswordRequired = @isResetPasswordRequired,
				   passwordHash = @passwordHash,
				   accessFailedCount = @accessFailedCount,
				   passwordResetedDate = @passwordResetedDate
				   WHERE
				   multitenancyId = @multitenancyId AND
				   email = @email AND employeeName = @employeeName`;

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "ActivationLinkCreatedDateTime", value: null },
		{ key: "isResetPasswordRequired", value: 0 },
		{ key: "email", value: data.email },
		{ key: "accessFailedCount", value: 0 },
		{ key: "passwordHash", value: data.passwordHash },
		{ key: "employeeName", value: data.employeeName },
		{ key: "passwordResetedDate", value: data.passwordResetedDate }
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractRowsAffectedFromQueryOutput(output);
};

module.exports.upsertEmployee = async (data) => {
	const query = `IF EXISTS (SELECT 1 FROM EmpMaster WHERE empId = @empId AND multitenancyId = @multitenancyId)
					   BEGIN
					   		UPDATE EmpMaster
							SET email = @email,
							employeeName = @employeeName,   
					   		passwordHash = @passwordHash,
					   		securityStamp = @securityStamp,
					   		roleId = @roleId,
					   		modifiedBy = @empId,
					   		modifiedDateTime = GETDATE()
					   		WHERE multitenancyId = @multitenancyId AND empId = @empId
					   END
				   ELSE
					   BEGIN
						   INSERT INTO EmpMaster
						   VALUES (NEWID(), @multitenancyId, @email, 1, @passwordHash, @securityStamp, 0, @employeeName, @roleId, 0, GETDATE(), GETDATE(), GETDATE(),'', 1, 'System', GETDATE(),'System', GETDATE(), 0)
					   END`;

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "email", value: data.email },
		{ key: "passwordHash", value: data.passwordHash },
		{ key: "securityStamp", value: data.securityStamp },
		{ key: "employeeName", value: data.employeeName },
		{ key: "roleId", value: data.roleId },
		{ key: "empId", value: data.employeeId }
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractRowsAffectedFromQueryOutput(output);
};

module.exports.getEmployees = async (data) => {
	let query = `SELECT empId, EMP.multitenancyId, email, employeeName, EMP.roleId, lastAccessedDateTime, EMP.isActive
				   FROM EmpMaster EMP
				   WHERE EMP.multitenancyId = @multitenancyId`;

	let values = [
		{ key: "multitenancyId", value: data.multitenancyId }
	];

	if(data.employeeId){
		query+=" AND empId=@empId";
		values.push(	{ key: "empId", value: data.employeeId });
	}
	const output = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractDataFromQueryOutput(output);
};

module.exports.upsertRole = async (data) => {
	const query = `IF EXISTS (SELECT 1 FROM EmpRole WHERE id = @id AND multitenancyId = @multitenancyId)
				   	BEGIN
				   		UPDATE EmpRole
				   		SET masterCode = @masterCode,
				   			description = @description,
				   			displayName = @displayName,
				   			sequenceNumber = @sequenceNumber,
				   			isActive = @isActive,
				   			modifiedBy = @empId,
				   			modifiedDateTime = GETDATE()
				   		WHERE multitenancyId = @multitenancyId AND id = @id
				   	END
				   ELSE
				   	BEGIN
				   		INSERT INTO EmpRole
				   		VALUES (@multitenancyId, @masterCode, @description, @displayName, @sequenceNumber, @isActive, @empId, GETDATE(), @empId, GETDATE())
					   END`;

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "masterCode", value: data.masterCode },
		{ key: "description", value: data.description },
		{ key: "displayName", value: data.displayName },
		{ key: "sequenceNumber", value: data.sequenceNumber },
		{ key: "isActive", value: data.isActive },
		{ key: "empId", value: data.empId },
		{ key: "id", value: data.id },
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractRowsAffectedFromQueryOutput(output);
};

module.exports.getRoles = async (data) => {
	const query = `SELECT id, masterCode, description, sequenceNumber, isActive, displayName
				   FROM EmpRole
				   WHERE multitenancyId = @multitenancyId`;

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractDataFromQueryOutput(output);
};

module.exports.getRolesHierarchyMapping = async (data) => {
	const query = `SELECT ARM.roleid, ARM.applicationHierarchyId
				   FROM ApplicationHierarchyRoleMapping ARM
				   INNER JOIN EmpRole ER ON ARM.roleid = ER.id
				   WHERE multitenancyId = @multitenancyId

				   SELECT * FROM ApplicationHierarchy WHERE multitenancyId = @multitenancyId`;

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);

	return {
		applicationHierarchyRoleMapping: output.recordsets[0],
		applicationHierarchy: output.recordsets[1]
	};
};

module.exports.getHierarchyMappingByRoleId = async (data) => {
	const query = `SELECT ARM.roleid, ARM.applicationHierarchyId
				   FROM ApplicationHierarchyRoleMapping ARM
				   INNER JOIN EmpRole ER ON ARM.roleid = ER.id
				   WHERE multitenancyId = @multitenancyId AND ARM.roleId = @roleId AND ARM.isVisible = 0

				   SELECT * FROM ApplicationHierarchy WHERE multitenancyId = @multitenancyId`;

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "roleId", value: data.roleId },
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);

	return {
		applicationHierarchyRoleMapping: output.recordsets[0] || [],
		applicationHierarchy: output.recordsets[1] || []
	};
};

module.exports.removeHierarchyMappingByRoleId = async (data) => {
	const query = `DELETE FROM ApplicationHierarchyRoleMapping
				   WHERE roleid = @roleId`;

	const values = [
		{ key: "roleId", value: data.roleId },
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractRowsAffectedFromQueryOutput(output);
};

module.exports.addBackOfficeHierarchyToRoleId = async (data) => {
	const query = `DECLARE @applicationHierarchyId AS SMALLINT
				   SELECT @applicationHierarchyId = applicationHierarchyId FROM ApplicationHierarchy WHERE name = 'BackOffice - Operations' AND multitenancyId = @multitenancyId
				   INSERT INTO ApplicationHierarchyRoleMapping
				   VALUES (@roleId, @applicationHierarchyId, 1, 1, 1, @empId, GETDATE(), @empId, GETDATE())`;

	const values = [
		{ key: "roleId", value: data.roleId },
		{ key: "empId", value: data.employeeId },
		{ key: "multitenancyId", value: data.multitenancyId }
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);

	return  commonUtility.extractDataFromQueryOutput(output);
};


module.exports.addHierarchyMappingToRole = async (data) => {
	const query = `INSERT INTO ApplicationHierarchyRoleMapping
				   (roleid, applicationHierarchyId, isVisible, isActive, sequenceNumber, createdBy, createdDateTime, modifiedBy, modifiedDateTime)
				   VALUES(@roleId, @applicationHierarchyId, 0, 1, 1, @empId, GETDATE(), @empId, GETDATE())`;

	const values = [
		{ key: "roleId", value: data.roleId },
		{ key: "applicationHierarchyId", value: data.applicationHierarchyId },
		{ key: "empId", value: data.employeeId }
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractDataFromQueryOutput(output);
};

module.exports.getAllHierarchies = async (data) => {
	const query = "SELECT * FROM ApplicationHierarchy WHERE multitenancyId = @multitenancyId";
	const values = [{ key: "multitenancyId", value: data.multitenancyId }];
	const output = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractDataFromQueryOutput(output);
};

module.exports.createHierarchy = async (data) => {
	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "parentId", value: data.parentId },
		{ key: "name", value: data.name },
		{ key: "keyValue", value: data.keyValue },
		{ key: "apiUrl", value: data.apiUrl },
		{ key: "routeUrl", value: data.routeUrl },
		{ key: "showSideBar", value: data.showSideBar },
		{ key: "faIcon", value: data.faIcon },
		{ key: "isActive", value: data.isActive },
		{ key: "userId", value: data.userId },
	];

	const permissions = await sqlProcess.executeStoredProcedure(
		"PROC_Hierarchy_Add",
		values,
		data.client
	);

	return commonUtility.extractDataFromSPOutput(permissions);
};

module.exports.updateHierarchy = async (data) => {
	const query = `UPDATE ApplicationHierarchy
				   SET name = @name,
				   keyValue = @keyValue,
				   apiUrl = @apiUrl,
				   routeUrl = @routeUrl,
				   showSideBar = @showSideBar,
				   [fa-icon] = @faIcon,
				   isActive = @isActive
				   WHERE applicationHierarchyId = @applicationHierarchyId AND multitenancyId = @multitenancyId`;

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "name", value: data.name },
		{ key: "keyValue", value: data.keyValue },
		{ key: "apiUrl", value: data.apiUrl },
		{ key: "routeUrl", value: data.routeUrl },
		{ key: "showSideBar", value: data.showSideBar },
		{ key: "faIcon", value: data.faIcon },
		{ key: "applicationHierarchyId", value: data.applicationHierarchyId },
		{ key: "isActive", value: data.isActive },
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractDataFromQueryOutput(output);
};

module.exports.getStatusByRoleId = async (data) => {
	const query = `SELECT MAP.roleid, MAP.statusId, STS.id masterStatusId, STS.description AS statusName, MAP.tabName, MAP.others
	               FROM ApplicationTabRoleStatusMap MAP
	               RIGHT JOIN LstStatus STS ON STS.id = MAP.statusId AND roleid = @roleId
				   ORDER BY STS.sequenceNumber`;

	const values = [
		{ key: "roleId", value: data.roleId },
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractDataFromQueryOutput(output);
};
module.exports.getStatusId = async (data) => {
	const query = "SELECT DISTINCT Id FROM LstStatus WHERE masterCode = @status";
	const paramObject = [
		{ key: "status", value: data.status }
	];

	const output = await sqlProcess.executeQuery(query, paramObject, data.client);
	return commonUtility.extractDataFromQueryOutput(output);
};
module.exports.insertStatusByRoleId = async (data) => {
	const query = `INSERT INTO ApplicationTabRoleStatusMap
	               (roleid, statusId, tabName, isActive, createdBy, createdDateTime, modifiedBy, modifiedDateTime, others)
				   VALUES (@roleId, @statusId, @tabName, 1, @employeeId, GETDATE(), @employeeId, GETDATE(), '')`;

	const values = [
		{ key: "roleId", value: data.roleId },
		{ key: "statusId", value: data.statusId },
		{ key: "tabName", value: data.tabName },
		{ key: "employeeId", value: data.employeeId },
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractRowsAffectedFromQueryOutput(output);
};

module.exports.deleteAllStatusByRoleId = async (data) => {
	const query = "DELETE FROM ApplicationTabRoleStatusMap WHERE roleid = @roleId";

	const values = [
		{ key: "roleId", value: data.roleId },
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractRowsAffectedFromQueryOutput(output);
};
module.exports.getStatusId = async (data) => {
	const query = "SELECT DISTINCT Id FROM LstStatus WHERE masterCode = @status";
	const paramObject = [
		{ key: "status", value: data.status }
	];

	const output = await sqlProcess.executeQuery(query, paramObject, data.client);
	return commonUtility.extractDataFromQueryOutput(output);
};
/**
 * Get application's Biographic details
 *
 * @param {Object} data applicationId
 *
 * @returns {Array} Biographic details
 */
module.exports.getBiographicDetails = async (data) => {
	const values = [{ key: "endorsementCode", value: data.applicationId }];
	const output = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_GetBiographicDetails",
		values,
		data.client
	);
	return commonUtility.extractMultiDataFromQueryOutput(output);
};
/**
 * Get application's Biographic details
 *
 * @param {Object} data applicationId
 *
 * @returns {Array} Biographic details
 */
module.exports.getDocuments = async (data) => {
	const values = [{ key: "endorsementCode", value: data.applicationId },
		{ key: "docId", value: data.documentId ? data.documentId : "" }];
	const output = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_GetDocumentDetails",
		values,
		data.client
	);
	return commonUtility.extractDataFromQueryOutput(output);
};
module.exports.getApplicationDetails = async (data) => {
	let query = `
	Declare @webRefNum VARCHAR(50);

	select top 1 @webRefNum=TAT.webRefNo from TrnApplicationTrack TAT
	 WHERE isnull(Json_value(TAT.others, '$.idNumberEnterprenuer'),
	 Json_value(TAT.others, '$.idNumberTalent'))= @endorsementCode
	 and TAT.webRefNo IS NOT NULL order by modifiedDateTime desc;

	SELECT TAT.applicationAlphId,EMP.empId as employeeId,EMP.empId as appraiserId,TAT.statusId,TAT.multitenancyId
	from TrnApplicationTrack TAT
	inner join UserMaster USR WITH (NOLOCK)  ON USR.userId = TAT.createdBy
	inner join EmpMaster EMP  ON EMP.multitenancyId = USR.multitenancyId
	INNER JOIN LstMultitenancy LSM
	ON USR.multitenancyId = LSM.id
	where TAT.webRefNo=@webRefNum
	and LSM.masterCode = @client and EMP.employeeName='ADJVERIFIER'`;

	const values = [
		{ key: "endorsementCode", value: data.applicationId },
		{ key: "client", value: data.client },
	];

	const employeeDetails = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractSingleDataFromQueryOutput(employeeDetails);
};
/**
 * Assign Applications to Appraise
 *
 * @param {Object} data applicantGroupId, multitenancyId, appraiserId, appraiseeId client
 *
 * @returns {Array} Acknowledgement
 */
module.exports.assignApplicationGroupIdToAppraiseeMOI = async (data) => {
	const values = [
		// { key: "applicationAlphIds", value: data.applicationAlphId },
		{ key: "appraiserId", value: data.appraiserId },
		{ key: "appraiseeId", value: data.employeeId },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "cultureCode", value: data.cultureCode },
	];

	values.push({ key: "applicationAlphIds", value: (data.applicationAlphId) ? data.applicationAlphId : null });

	const acknowledgement = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_ReAssignmentAdd",
		values,
		data.client
	);

	return commonUtility.extractSqlOutputFromSPOutput(acknowledgement);
};
module.exports.addCommentsMOI = async (data) => {
	const values = [
		{ key: "empId", value: data.employeeId },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "statusId", value: data.statusId },
		{ key: "checklistMapIds", value: data.checklistMapIds },
		{ key: "Comment", value: data.comments },
	];

	const output = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_ReviewerCommentAdd",
		values,
		data.client
	);

	return commonUtility.extractSqlOutputFromSPOutput(output);
};
module.exports.getMOIAdditionalDocCheckListData = async (multitenancyId, cultureCode, client) => {
	const query = `SELECT MSCLM.id FROM LstStatusCheckListMap MSCLM
			INNER JOIN LstStatusCheckList MSCL ON MSCL.id = MSCLM.checkListId
			WHERE MSCL.description ='Please upload Additional Documents' AND MSCLM.multitenancyId = @multitenancyId
			`;

	const values = [
		{ key: "multitenancyId", value: multitenancyId },
		{ key: "cultureCode", value: cultureCode }
	];

	const output = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(output);
};
module.exports.getSubjectToMailAndCC = async (data) => {
	const query = `SELECT toMail,cc,subject FROM LstEmailTemplates
					WHERE masterCode = @masterCode AND multitenancyId = @multitenancyId`;

	const values = [
		{ key: "masterCode", value: data.masterCode },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "cultureCode", value: data.cultureCode }
	];

	const result = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractDataFromQueryOutput(result);
};
module.exports.getApplicationsByStatus = async (data) => {
	try{
		const values = [
			{ key: "masterCode", value: data.masterCode },
			{ key: "visaCatg", value: data.visaCatg ? data.visaCatg : null },
			{ key: "pageNum", value: data.pageNum ? data.pageNum : "1" },
			{ key: "pageSize", value: data.pageSize ? data.pageSize : "10" }
		];
		const output = await sqlProcess.executeStoredProcedure(
			"PROC_BackOffice_GetBiographicDetails_ByStatus",
			values,
			data.client
		);
		return commonUtility.extractDataFromSPOutput(output);
	}
	catch(err){
		throw "Failed Reason: " + err;
	}
};
