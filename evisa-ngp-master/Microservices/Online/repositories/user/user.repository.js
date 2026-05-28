/**
 * @module UserRepository
 * @description Respository for User
 * @author KenySushant
 */
const { commonUtility } = require("./../../utility");
const sqlProcess = require("./../../database_adapters/mssql/index");
let stringBuilder = require("string-builder");

/**
 * Register User
 * @param {object} queryData // queryData object
 * @param {String} client Client name
 * @returns {Object} Output and User Details
 */


module.exports.registerUser = async (queryData, client) => {
	const query = `BEGIN
				    	INSERT INTO UserMaster (userId, multitenancyId, email, mobileNumber, nationalityISDcode, token,firstName, lastName,nationalityId, activationLinkCreatedDateTime, createdDateTime, isActive, createdBy, modifiedBy, userRole, externalAPIToken, OTP,
				    	passwordHash, securityStamp, isOtpRegistrationActive
						${queryData.DateofBirth ? ", DateofBirth" : "" })
				    	OUTPUT inserted.userId, inserted.isActive, inserted.createdDateTime, inserted.createdBy
				    	VALUES (@userId, @multitenancyId, @email, @mobileNumber, @nationalityISDcode, @token,@firstName, @lastName, @nationalityId, GETDATE(), GETDATE(), @isActive, @userId, @userId, @userRole, @externalAPIToken,
				    	@OTP, @passwordHash, @securityStamp, @isOtpRegistrationActive
						${queryData.DateofBirth ? ", @DateofBirth" : "" })
				   END`;

	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "userId", value: queryData.userId },
		{ key: "firstName", value: queryData.firstName ? queryData.firstName : null },
		{ key: "lastName", value: queryData.lastName ? queryData.lastName : null },
		{ key: "token", value: queryData.token },
		{ key: "nationalityId", value: queryData.nationalityId },
		{ key: "email", value: queryData.email },
		{ key: "mobileNumber", value: queryData.mobileNumber },
		{ key: "DateofBirth", value: queryData.DateofBirth ? queryData.DateofBirth : null },
		{ key: "nationalityISDcode", value: queryData.countryCode },
		{ key: "userRole", value: queryData.userRole },
		{ key: "isActive", value: 1 },
		{ key: "isOtpRegistrationActive", value: queryData.isOtpRegistrationActive },
		{ key: "externalAPIToken", value: queryData.externalAPIToken },
		{ key: "OTP", value: queryData.OTP },
		{ key: "passwordHash", value: queryData.passwordHash },
		{ key: "securityStamp", value: queryData.securityStamp },
	];
	const data = await sqlProcess.executeQuery(query, values, client);
	if (commonUtility.checkIfDataExists(data)) {
		return {
			output: data.recordsets[0].Output,
			user: data.recordsets[0],
		};
	}

	return null;
};

/**
 * Insert User Login History
 * @param {object} queryData // queryData object
 * @param {String} client Client name
 * @returns {Boolean} True if history inserted successfully
 */
module.exports.addLoginHistory = async (queryData, client) => {
	const query = `INSERT INTO UserLoginHistory (userId, multitenancyId, iPAddress, browser, activity, source, activityDateTime, result, userAgent, supportCookies, supportJavaScript)
				   VALUES (@userId, @multitenancyId, @ipAddress, @browser, @activity, @source, @activityDateTime, @result, @userAgent, @supportCookies, @supportJavaScript)`;

	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "userId", value: queryData.userId },
		{ key: "ipAddress", value: queryData.ipAddress },
		{ key: "browser", value: queryData.browser },
		{ key: "activity", value: queryData.activity },
		{ key: "source", value: queryData.source },
		{ key: "activityDateTime", value: queryData.activityDateTime },
		{ key: "result", value: queryData.result },
		{ key: "userAgent", value: queryData.userAgent },
		{ key: "supportCookies", value: queryData.supportCookies },
		{ key: "supportJavaScript", value: queryData.supportJavaScript },
	];

	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractRowsAffectedFromQueryOutput(data);
};

/**
 * Find email id exist  in UserMaster
 * @param {object} queryData // queryData object
 * @param {String} client Client name
 * @returns {Boolean} false on successful updation
 * @returns {Boolean} ture on successful updation
 */
module.exports.getUser = async (queryData, client) => {
	let query;
	if(client=="qat"){
		query = `SELECT USM.userId, USM.firstName, USM.lastName,USM.DateofBirth, USM.nationalityISDCode,USM.OTP, USM.mobileNumber, USM.nationalityId, USM.email, USM.isActive, USM.externalAPIToken,

                 USM.token,USM.activationLinkCreatedDateTime, GETDATE() as currentDate, USM.passwordResetedDateTime, LSM.id AS multitenancyId,

                 USM.passwordHash, USM.securityStamp, USM.accessFailedCount, USM.isOtpRegistrationActive, USM.xRefId AS otpSentCount

                 FROM UserMaster USM

                 INNER JOIN LstMultitenancy LSM  ON USM.multitenancyId = LSM.id

                 WHERE LSM.masterCode=@client and LSM.isActive=@isActive`;

	}

	else{

		query = `SELECT USM.userId, USM.firstName, USM.lastName, USM.nationalityISDCode,USM.OTP, USM.mobileNumber, USM.nationalityId, USM.email, USM.isActive, USM.externalAPIToken,

        USM.token,USM.activationLinkCreatedDateTime, GETDATE() as currentDate, USM.passwordResetedDateTime, LSM.id AS multitenancyId,

        USM.passwordHash, USM.securityStamp, USM.accessFailedCount, USM.isOtpRegistrationActive, USM.xRefId AS otpSentCount

        FROM UserMaster USM

        INNER JOIN LstMultitenancy LSM  ON USM.multitenancyId = LSM.id

        WHERE LSM.masterCode=@client and LSM.isActive=@isActive`;

	}
	const values = [

		{ key: "client", value: client },
		{ key: "isActive", value: 1 },
	];
	if (queryData.email) {
		query += " AND USM.email = @email";
		values.push({ key: "email", value: queryData.email });
	}
	if (queryData.userId) {
		query += " AND USM.userId = @userId";
		values.push({ key: "userId", value: queryData.userId });
	}

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractSingleDataFromQueryOutput(data);
};

/**
 * insert token in Blacklisted token Listed
 *
 * @param {Object} queryData queryData
 * @param {String} client Client name
 * @returns {boolean} True on successful insertion
 */
module.exports.blackListToken = async (queryData, client) => {
	const query = `INSERT INTO UserBlackListedToken (token, createdBy, createdDateTime, multitenancyId)
				   VALUES(@token, @createdBy, GETDATE(), @multitenancyId)`;

	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "token", value: queryData.token },
		{ key: "createdBy", value: queryData.createdBy },
	];

	const output = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractRowsAffectedFromQueryOutput(output);
};

/**
 * Check is token is Black Listed
 *
 * @param {Object} queryData queryData
 * @param {String} client Client name
 * @returns {boolean} true or false
 */
module.exports.isBlackListed = async (queryData, client) => {
	const query = `SELECT id
				   FROM UserBlackListedToken
				   WHERE token = @token AND multitenancyId = @multitenancyId`;

	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "token", value: queryData.token },
	];

	const output = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractSingleDataFromQueryOutput(output);
};

/**
 * Updates the user and returns true on successful updation
 *
 * @param {Object} queryData queryData
 * @param {Object} updateData Data to be updated
 * @param {String} client Client name
 * @returns {String} Returns rows affected
 */

module.exports.updateUser = async (queryData, updateData, client) => {
	let strBuilder = new stringBuilder();

	strBuilder.append(
		"UPDATE UserMaster set modifiedBy = @modifiedBy, modifiedDateTime=@currentDate"
	);

	const values = [
		{ key: "modifiedBy", value: queryData.userId },
		{ key: "currentDate", value: commonUtility.getCurrentDate(null) },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "userId", value: queryData.userId },
	];
	if (!commonUtility.strictCompare(
		typeof updateData.isActive,
		"undefined"
	)) {
		strBuilder.append(", isActive =@isActive ");
		values.push({ key: "isActive", value: updateData.isActive });
	}
	if (updateData.token) {
		strBuilder.append(", token =@token ");
		values.push({ key: "token", value: updateData.token });
	}
	if (updateData.otp) {
		strBuilder.append(", otp =@otp ");
		values.push({ key: "otp", value: updateData.otp });
	}
	if (updateData.DateofBirth) {
		strBuilder.append(", DateofBirth =@DateofBirth ");
		values.push({ key: "DateofBirth", value: updateData.DateofBirth });
	}
	if (updateData.firstName) {
		strBuilder.append(", firstName =@firstName ");
		values.push({ key: "firstName", value: updateData.firstName });
	}
	if (updateData.lastName) {
		strBuilder.append(", lastName =@lastName ");
		values.push({ key: "lastName", value: updateData.lastName });
	}
	if (updateData.mobileNumber) {
		strBuilder.append(", mobileNumber =@mobileNumber ");
		values.push({ key: "mobileNumber", value: updateData.mobileNumber });
	}
	if (updateData.nationalityId) {
		strBuilder.append(", nationalityId =@nationalityId ");
		values.push({ key: "nationalityId", value: updateData.nationalityId });
	}
	if (updateData.nationalityISDCode) {
		strBuilder.append(", nationalityISDCode =@nationalityISDCode ");
		values.push({ key: "nationalityISDCode", value: updateData.nationalityISDCode });
	}
	if (
		!commonUtility.strictCompare(
			typeof updateData.accessFailedCount,
			"undefined"
		)
	) {
		strBuilder.append(", accessFailedCount =@accessFailedCount ");
		values.push({
			key: "accessFailedCount",
			value: updateData.accessFailedCount,
		});
	}

	if (!commonUtility.strictCompare(typeof updateData.otpSentCount, "undefined")) {
		strBuilder.append(", xRefId = @otpcount ");
		values.push({ key: "otpcount", value: updateData.otpSentCount });
	}

	if (updateData.passwordResetedDateTime) {
		strBuilder.append(", passwordResetedDateTime = GETDATE() ");
	}
	if (updateData.activationLinkCreatedDateTime) {
		strBuilder.append(
			", activationLinkCreatedDateTime = @activationLinkCreatedDateTime "
		);
		values.push({
			key: "activationLinkCreatedDateTime",
			value: updateData.activationLinkCreatedDateTime,
		});
	}
	if (updateData.externalAPIToken) {
		strBuilder.append(", externalAPIToken = @externalAPIToken ");
		values.push({
			key: "externalAPIToken",
			value: updateData.externalAPIToken,
		});
	}
	if (updateData.passwordHash) {
		strBuilder.append(", passwordHash = @passwordHash, securityStamp=@securityStamp ");
		values.push({
			key: "passwordHash",
			value: updateData.passwordHash,
		});
		values.push({
			key: "securityStamp",
			value: updateData.securityStamp,
		});
	}
	if (!commonUtility.strictCompare(
		typeof updateData.isOtpRegistrationActive,
		"undefined"
	)) {
		strBuilder.append(", isOtpRegistrationActive =@isOtpRegistrationActive ");
		values.push({ key: "isOtpRegistrationActive", value: updateData.isOtpRegistrationActive });
	}
	strBuilder.append(
		" WHERE userId = @userId AND multitenancyId = @multitenancyId "
	);
	const data = await sqlProcess.executeQuery(
		strBuilder.toString(),
		values,
		client
	);

	return commonUtility.extractRowsAffectedFromQueryOutput(data);
};

module.exports.loginCheck = async (params, client) => {
	const values = [
		{ key: "multitenancyId", value: params.multitenancyId },
		{ key: "email", value: params.email },
		{ key: "otp", value: params.otp },
		{ key: "ipAddress", value: params.ipAddress },
		{ key: "browser", value: params.browser },
		{ key: "source", value: params.source },
		{ key: "userAgent", value: params.userAgent },
		{ key: "supportCookies", value: params.supportCookies },
		{ key: "supportJavaScript", value: params.supportJavaScript },
	];
	const dbResult = await sqlProcess.executeStoredProcedure(
		"PROC_Online_LoginCheck",
		values,
		client
	);
	return commonUtility.extractSingleDataFromQueryOutput(dbResult);
};
