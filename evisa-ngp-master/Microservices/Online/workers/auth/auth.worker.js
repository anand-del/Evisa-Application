/**
 * @module AuthWorker
 * @description Auth worker
 * @author KenySushant
 */
const moment = require("moment");

const {
	commonUtility,
	authentication,
	statusCode,
	response,
	encryption,
} = require("./../../utility");
const { userRepository, commonRepository, masterRepository, applicationRepository } = require("./../../repositories");
const { configurationFactory } = require("./../../factories");
const appConfig = configurationFactory().app_config;
const piSalt = appConfig.encryption.pii_salt;

module.exports.registration = async function (ctx) {
	const requestBody = ctx.params;
	const client = requestBody.client;
	const email = requestBody.email;
	let allowCaptcha = await commonRepository.getProductConfig({ keyName: "ALLOW_GOOGLE_CAPTCHA" }, client);
	if (allowCaptcha && commonUtility.strictCompare(allowCaptcha.keyValue, "1") && !requestBody.recaptcha) {
		//Parameter missing
		this.logger.error("Register: Captcha not found to validate for customer " + client);
		throw new response.error.APIError(statusCode.HttpStatus[401].CANNOT_FIND_TOKEN);
	} else if (requestBody.recaptcha) {
		const captchaRes = await commonUtility.validateReCaptcha(requestBody.recaptcha, requestBody.ipAddress);
		if (!captchaRes) {
			throw new response.error.APIError(statusCode.HttpStatus[403].FORBIDDEN);
		}
	}

	const userObj = await userRepository.getUser({ email }, client);
	if(client=="qat" && userObj){
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[403].USER_EXIST,
		});
	}
	let showOtpSignUp = await commonRepository.getProductConfig(
		{
			keyName: "SHOW_OTP_SIGNUP",
		},
		client
	);
	if (userObj) {
		if (showOtpSignUp && commonUtility.strictCompare(showOtpSignUp.keyValue, "1")) {
			ctx.params.showOtpSignUp = true;
			return await ctx.call("v1.auth.generateOTP", ctx.params);
		}
		//throw new response.error.APIError(statusCode.HttpStatus[403].USER_EXIST);
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[200].EMAIL_SENT,
		});
	}
	const multitenancyId = await commonRepository.getMultitenancyId(client);
	const userId = commonUtility.getUniqueID();
	const cultureCode = requestBody.cultureCode;
	// Generate the token for the User
	const token = await authentication.generateTokenForUser({
		userId,
		cultureCode,
		client,
		multitenancyId,
	});
	const { user } = await userRepository.registerUser(
		{
			userId,
			firstName: requestBody.firstName ? requestBody.firstName : null,
			lastName: requestBody.lastName ? requestBody.lastName : null,
			email,
			nationalityId: requestBody.nationalityId,
			mobileNumber: requestBody.mobileNumber,
			DateofBirth: requestBody.DateofBirth ? requestBody.DateofBirth : null,
			countryCode: requestBody.countryCode,
			multitenancyId,
			userRole: "O",
			isOtpRegistrationActive: (showOtpSignUp && commonUtility.strictCompare(showOtpSignUp.keyValue, "1")) ? 0 : 1,
			token,
		},
		client
	);
	// Error if user not created
	if (!user) {
		throw new response.error.APIError();
	}

	// Add Login History
	const userAgent = ctx.meta.userAgent;

	// Create Login History asynchronously
	userRepository.addLoginHistory(
		{
			userId,
			ipAddress: ctx.meta.ipAddress,
			browser: userAgent,
			userAgent,
			source: requestBody.source,
			activity: "registration",
			activityDateTime: commonUtility.getCurrentDate(null),
			result: commonUtility.checkIfDataExists(user) ? "Success" : "Failure",
			supportJavaScript: requestBody.supportJavaScript,
			supportCookies: requestBody.supportCookies,
			multitenancyId,
		},
		client
	);

	if (showOtpSignUp && commonUtility.strictCompare(showOtpSignUp.keyValue, "1")) {
		ctx.params.showOtpSignUp = true;
		return await ctx.call("v1.auth.generateOTP", ctx.params);
	}

	// Send the registration email to the User
	const emailConfiguration = {
		template: "Online_Email_Register",
		addOns: { to: email },
		client,
		userId,
		cultureCode,
		multitenancyId,
	};

	ctx.call("notification.sendEmail", emailConfiguration);

	// Return the User details with token as the response
	return response.success.send(ctx, {
		data: { userContext: { token } },
		responseStatus: statusCode.HttpStatus[200].REG_EMAIL_SUCCESS,
	});
};

module.exports.generateOTP = async function (ctx) {
	const requestBody = ctx.params;
	const { email, client, cultureCode, languageCode } = requestBody;

	const OTP = commonUtility.generateOTP();

	const userObj = await userRepository.getUser({ email }, client);
	if (!userObj) {
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[200].USER_NOT_REGISTERED_SECURE,
			//responseStatus: statusCode.HttpStatus[200].EMAIL_SENT,
		});
	}
	if (commonUtility.strictCompare(typeof requestBody.showOtpSignUp, "undefined")) {
		if (!userObj.isOtpRegistrationActive) {
			return response.success.send(ctx, {
				//responseStatus: statusCode.HttpStatus[200].OTP_SUCCESS,
				responseStatus: statusCode.HttpStatus[200].EMAIL_SENT,
			});
		}
	}

	const userId = userObj.userId;
	const multitenancyId = userObj.multitenancyId;

	if (!userObj.isActive) {
		let linkExpiredInMin = await commonRepository.getProductConfig(
			{
				keyName: "activation_acount_link_expiration_in_mins",
			},
			client
		);

		let date1 = commonUtility.getCurrentDate(null);
		let date2 = commonUtility.addDate(
			commonUtility.convertDateInUTC(userObj.activationLinkCreatedDateTime),
			linkExpiredInMin.keyValue,
			"m"
		);
		if (moment(date2).isSameOrBefore(date1)) {
			await userRepository.updateUser(
				{ userId, multitenancyId },
				{ activationLinkCreatedDateTime: commonUtility.getCurrentDate(null) },
				client
			);
			sendEmailLockAcocunt(
				{ userId, email },
				{ client, cultureCode, multitenancyId, languageCode },
				ctx
			);
		}
		throw new response.error.APIError(statusCode.HttpStatus[423].LOCKED_EMAIL);
	} else if (userObj.passwordResetedDateTime) {
		// one min time duration added between 2 consecutive email trigger
		let date1 = commonUtility.convertDateInUTC(userObj.currentDate);
		let date2 = commonUtility.addDate(
			commonUtility.convertDateInUTC(userObj.passwordResetedDateTime),
			1,
			"m"
		);
		if (moment(date1).isSameOrBefore(date2)) {
			return response.success.send(ctx, {
				//responseStatus: statusCode.HttpStatus[200].OTP_SUCCESS,
				responseStatus: statusCode.HttpStatus[200].EMAIL_SENT,
			});
		}

		let cDate = commonUtility.convertDateInUTC(userObj.currentDate);
		let lDate = commonUtility.addDate(
			commonUtility.convertDateInUTC(userObj.passwordResetedDateTime),
			30,
			"m"
		);
		//With in 30min only 5 emails are allowed
		if (userObj.otpSentCount && userObj.otpSentCount >= 5 && moment(cDate).isSameOrBefore(lDate)) {
			this.logger.error("GENERATE OTP: User exceeds the limit and trying to generate otp again. EMAIL: " + email);
			return response.success.send(ctx, {
				//responseStatus: statusCode.HttpStatus[200].OTP_SUCCESS,
				responseStatus: statusCode.HttpStatus[200].EMAIL_SENT,
			});
		}
	}

	let otpCount = userObj.otpSentCount;
	otpCount = (otpCount && parseInt(otpCount) < 5) ? (parseInt(otpCount) + 1) : 1;

	await userRepository.updateUser(
		{ userId, multitenancyId },
		{ otp: OTP, passwordResetedDateTime: 1, otpSentCount: otpCount },
		client
	);

	const emailConfiguration = {
		template: "Online_Email_SentOTP",
		addOns: { to: email },
		addOnsTemplateBindingData: { OTP: OTP },
		client,
		userId,
		multitenancyId,
		cultureCode,
	};

	ctx.call("notification.sendEmail", emailConfiguration);

	return response.success.send(ctx, {
		//responseStatus: statusCode.HttpStatus[200].OTP_SUCCESS,
		responseStatus: statusCode.HttpStatus[200].EMAIL_SENT,
	});
};

module.exports.login = async function (ctx) {

	let allowCaptcha = await commonRepository.getProductConfig({ keyName: "ALLOW_GOOGLE_CAPTCHA" }, ctx.params.client);
	if (allowCaptcha && commonUtility.strictCompare(allowCaptcha.keyValue, "1") && !ctx.params.recaptcha) {
		//Parameter missing
		this.logger.error("Login: Captcha not found to validate for customer " + ctx.params.client);
		throw new response.error.APIError(statusCode.HttpStatus[401].CANNOT_FIND_TOKEN);
	} else if (ctx.params.recaptcha) {
		const captchaRes = await commonUtility.validateReCaptcha(ctx.params.recaptcha, ctx.meta.ipAddress);
		if (!captchaRes) {
			throw new response.error.APIError(statusCode.HttpStatus[403].FORBIDDEN);
		}
	}

	let isInternalLogin = await commonRepository.getProductConfig(
		{
			keyName: "INTERNAL_LOGIN_MECHANISM",
		},
		ctx.params.client
	);
	// Check whether it is Internal login is false
	if (isInternalLogin && commonUtility.strictCompare(isInternalLogin.keyValue, "0")) {
		return await externalLoginAPICall(ctx);
	} else {
		ctx.params.isLogin = true;
		return await ctx.call("v1.auth.verifyOTP", ctx.params);
	}

};
/**
 * This function is used to update the db if login is successfully
 * @param {Object}userDataObj userContext This is the context object holding request data
 * @param {Object} userContext This is the data holding the specific data set
 * @param {Object} ctx This is the context object holding request data
 * @return {any} Returns the token
 */
let loginSucess = async (userDataObj, userContext, ctx) => {

	const { client, cultureCode, multitenancyId } = userContext;
	const token = await authentication.generateTokenForUser({
		userId: userDataObj.userId,
		client,
		cultureCode,
		multitenancyId,
	});
	const dbResult = await userRepository.updateUser(
		{ userId: userDataObj.userId, multitenancyId },
		{ isActive: 1, isOtpRegistrationActive: 1, token, otp: "null", passwordHash: userDataObj.passwordHash, securityStamp: userDataObj.securityStamp, externalAPIToken: userDataObj.externalAPIToken, DateofBirth: ctx.params.DateofBirth, firstName: ctx.params.firstName,lastName: ctx.params.lastName,mobileNumber: ctx.params.mobileNumber,nationalityId: ctx.params.nationalityId,nationalityISDCode: ctx.params.nationalityISDCode },
		client
	);
	if (commonUtility.strictCompare(dbResult, "1")) {
		// Add the existing token to BlackListedTokens Table
		if (userDataObj.token) {
			userRepository.blackListToken(
				{
					token: userDataObj.token,
					createdBy: "SYSTEM",
					multitenancyId,
				},
				client
			);
		}

		let showOtpSignUp = await commonRepository.getProductConfig(
			{
				keyName: "SHOW_OTP_SIGNUP",
			},
			client
		);
		if (showOtpSignUp && commonUtility.strictCompare(showOtpSignUp.keyValue, "1") && !ctx.params.isLogin) {
			// Send the registration email to the User
			const emailConfiguration = {
				template: "Online_Email_Register",
				addOns: { to: userDataObj.email },
				client,
				userId: userDataObj.userId,
				cultureCode,
				multitenancyId,
			};

			ctx.call("notification.sendEmail", emailConfiguration);
		}
		return response.success.send(ctx, {
			data: {
				userContext: { token },
				email: userDataObj.email,
				countryCode: userDataObj.nationalityISDCode,
				nationalityId: userDataObj.nationalityId,
				mobileNumber: userDataObj.mobileNumber,
				firstName: userDataObj.firstName,
				DateofBirth: userDataObj.DateofBirth ? userDataObj.DateofBirth : null,
				isNewUser: false
			},
			responseStatus: statusCode.HttpStatus[200].LOGIN_SUCCESS,
		});
	} else {
		throw new response.error.APIError(
			statusCode.HttpStatus[403].INVALID_LOGIN_CREDS
		);
	}
};

/**
 * This function is uaed to call the external login API/webservice
 * @param {Object} ctx This is the context object holding request data
 * @return {Promise<void>} Returns the token along with required data
 */
let externalLoginAPICall = async (ctx) => {
	const requestBody = ctx.params;
	const { client, missionCode, residencyCode, email } = requestBody;

	let [multitenancyId, externalLoginUrl] = await Promise.all([
		commonRepository.getMultitenancyId(client),
		commonRepository.getProductConfig(
			{
				keyName: "EXTERNAL_LOGIN_URL",
			},
			client
		)]);

	// Call external login API with username passed
	const loginAPIResponse = await commonUtility.callingExternalLoginAPI(externalLoginUrl.keyValue, {
		email, password: requestBody.OTP, missionCode, residencyCode
	});

	// Check whether passed username exist in external site DB
	if (loginAPIResponse && loginAPIResponse.accessToken) {
		return await externalApplicationAPICall(loginAPIResponse.accessToken, requestBody, {
			multitenancyId,
			userAgent: ctx.meta.userAgent,
			ipAddress: ctx.meta.ipAddress,
		}
		, ctx);
	} else {
		const userObj = await userRepository.getUser({ email }, client);
		if (userObj) {
			if (JSON.stringify(loginAPIResponse).toLowerCase().indexOf("locked") != -1) {
				await userRepository.updateUser(
					{ userId: userObj.userId, multitenancyId },
					{ isActive: 0 },
					client
				);
				throw new response.error.APIError(
					statusCode.HttpStatus[423].LOCKED
				);
			}

		}

		throw new response.error.APIError(
			statusCode.HttpStatus[401].INVALID_USER_LIFT
		);
	}
};

/**
 * This function is used to call the external applications API/webservice
 * @param {String} accessToken This is token used for  calling th external API/webservice
 * @param {Object} requestBody This is the object holding data to be used for processing
 * @param {Object} addOns This is the additional data object
 * @param {Object} ctx This is the context object holding request data
 * @return {Promise<void>} Returns the token along with required data
 */
let externalApplicationAPICall = async (accessToken, requestBody, addOns, ctx) => {

	const { client, cultureCode, missionCode, residencyCode, email } = requestBody;
	const multitenancyId = addOns.multitenancyId;

	const externalApplicationUrl = await commonRepository.getProductConfig(
		{
			keyName: "EXTERNAL_APPLICATION_URL",
		},
		client
	);
	let externalApplicationResp = await commonUtility.callingExternalApplicationAPI(externalApplicationUrl.keyValue, accessToken, { email, missionCode, residencyCode });

	if (externalApplicationResp) {

		const userObj = await userRepository.getUser({ email }, client);

		// Existing User
		if (userObj) {

			userObj.externalAPIToken = accessToken;

			if (userObj.passwordHash) {
				// Check whether the password is existing or updated
				if (!commonUtility.strictCompare(requestBody.OTP, encryption.decrypt(userObj.passwordHash, userObj.securityStamp))) {
					userObj.securityStamp = commonUtility.getPasswordSALT();
					userObj.passwordHash = encryption.encrypt(requestBody.OTP, userObj.securityStamp);
				}
			} else {
				userObj.securityStamp = commonUtility.getPasswordSALT();
				userObj.passwordHash = encryption.encrypt(requestBody.OTP, userObj.securityStamp);
			}


			// Pulling all the URN from the Application API response
			let urnList = externalApplicationResp.map(e => e.urn);

			// Pull the records from the DB macthing with the URN list from application API response
			let existingApplicationMFAKeys = await applicationRepository.getGroupByURNs({
				urnList,
				multitenancyId
			}, client);

			// Pulling all the URN from the DB records
			existingApplicationMFAKeys = existingApplicationMFAKeys.map(e => e.groupMFAKey);

			let newExternalGroupApp = [];

			// Filter the newly added group
			externalApplicationResp.map((app) => {
				if (!existingApplicationMFAKeys.includes(app.urn))
					newExternalGroupApp.push(app);
			});

			// Check if there are new groups
			if (!commonUtility.isEmptyArray(newExternalGroupApp)) {
				// Populate the new groups in the DB
				await callExternalAPI(newExternalGroupApp, { nationalityId: userObj.nationalityId, userId: userObj.userId, multitenancyId },
					requestBody, ctx);
			}
			return await loginSucess(userObj, { client, cultureCode, multitenancyId }, ctx);
		}
		// First Time Registration

		// Pulling first applicant from first applicant group to get nationality and contact number
		let defaultApplicant = externalApplicationResp[0].applicants[0];

		// Mapping the nationalityCode from external site DB with vfs-evisa application DB
		let nationality = await masterRepository.getMaster({
			cultureCode,
			tableName: "MstNationality",
			whereClause: ""
		}, client);

		let nationalityIdLocal = nationality.filter(e => e.masterCode === defaultApplicant.nationalityCode);
		nationalityIdLocal = commonUtility.isEmptyArray(nationalityIdLocal) ? nationality[0] : nationalityIdLocal[0];

		const userId = commonUtility.getUniqueID();

		// Register the user from external site DB to vfs-evisa application DB
		let externalUserInDB = await registerExternalUser(requestBody,
			{
				...addOns, countryCode: defaultApplicant.dialCode,
				nationalityId: nationalityIdLocal.id,
				mobileNumber: defaultApplicant.contactNumber, accessToken, userId
			});

		// Create the groups in the DB
		await callExternalAPI(externalApplicationResp, { nationalityId: nationalityIdLocal.id, userId, multitenancyId }, requestBody, ctx);
		return externalUserInDB;

	} else {
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[401].INVALID_USER_LIFT,
		});
	}
};
/**
 * This function is used to register the external user
 * @param {Object} requestBody The data to be used for processing
 * @param {Object} addOns The useragent received from the request
 * @return {Promise<void>} Return the token and the data required for processing
 */
let registerExternalUser = async (requestBody, addOns) => {

	const { client, email, cultureCode } = requestBody;
	const multitenancyId = addOns.multitenancyId;
	const userId = addOns.userId;
	const userAgent = addOns.userAgent;
	// Generate the token for the User
	const token = await authentication.generateTokenForUser({
		userId,
		cultureCode,
		client,
		multitenancyId,
	});
	let passwordSALT = commonUtility.getPasswordSALT();
	const { user } = await userRepository.registerUser(
		{
			...addOns,
			email,
			userRole: "O",
			token,
			securityStamp: passwordSALT,
			passwordHash: encryption.encrypt(requestBody.OTP, passwordSALT)
		},
		client
	);
	// Checks whether user registered successfully
	if (user && user[0].userId) {
		userRepository.addLoginHistory(
			{
				userId,
				ipAddress: addOns.ipAddress,
				browser: userAgent,
				userAgent,
				source: addOns.source,
				activity: "registration",
				activityDateTime: commonUtility.getCurrentDate(null),
				result: commonUtility.checkIfDataExists(user) ? "Success" : "Failure",
				supportJavaScript: requestBody.supportJavaScript,
				supportCookies: requestBody.supportCookies,
				multitenancyId,
			},
			client
		);
		// Returns token and data required as the response
		return {
			userContext: { token },
			email,
			nationalityId: addOns.nationalityId,
			mobileNumber: addOns.mobileNumber,
			countryCode: addOns.countryCode,
			isNewUser: true,
			residencyId: addOns.residencyId
		};
	}
	return null;
};

/**
 * This function is used to verify the OTP
 * @param {Object} ctx This the context object of the request
 * @return {any} Return the token and data to be sent in the response
 */
// let verifyOTP = async (ctx) => {
module.exports.verifyOTP = async function (ctx) {

	const requestBody = ctx.params;
	const client = requestBody.client;
	const email = requestBody.email;
	const cultureCode = requestBody.cultureCode;
	const languageCode = requestBody.languageCode;

	const userDataObj = await userRepository.getUser({ email }, client);

	if (!userDataObj) {
		throw new response.error.APIError(
			statusCode.HttpStatus[403].USER_NOT_REGISTERED
		);
	}
	if (requestBody.isLogin && !userDataObj.isOtpRegistrationActive) {
		throw new response.error.APIError(
			statusCode.HttpStatus[403].USER_NOT_REGISTERED
		);
	}
	const userId = userDataObj.userId;
	const multitenancyId = userDataObj.multitenancyId;

	if (!userDataObj.isActive) {
		let linkExpiredInMin = await commonRepository.getProductConfig(
			{
				keyName: "activation_acount_link_expiration_in_mins",
			},
			client
		);

		let date1 = commonUtility.getCurrentDate(null);
		let date2 = commonUtility.addDate(
			commonUtility.convertDateInUTC(userDataObj.activationLinkCreatedDateTime),
			linkExpiredInMin.keyValue,
			"m"
		);
		if (moment(date2).isSameOrBefore(date1)) {
			await userRepository.updateUser(
				{ userId, multitenancyId },
				{ activationLinkCreatedDateTime: commonUtility.getCurrentDate(null) },
				client
			);
			sendEmailLockAcocunt(
				{ userId, email },
				{ client, cultureCode, multitenancyId, languageCode },
				ctx
			);
		}
		throw new response.error.APIError(statusCode.HttpStatus[423].LOCKED_EMAIL);
	}

	let dbResult = await userRepository.loginCheck(
		{
			multitenancyId,
			email,
			otp: requestBody.OTP,
			ipAddress: ctx.meta.ipAddress,
			browser: ctx.meta.userAgent,
			source: requestBody.source,
			userAgent: ctx.meta.userAgent,
			supportJavaScript: requestBody.supportJavaScript,
			supportCookies: requestBody.supportCookies,
		},
		client
	);

	dbResult = commonUtility.extractSqlOutputFromObject(dbResult);
	if (commonUtility.strictCompare(dbResult, "ValidUser")) {

		return await loginSucess(userDataObj, { client, cultureCode, multitenancyId }, ctx);

	} else if (commonUtility.strictCompare(dbResult, "InvalidOTP")) {
		return await logoutSuccess(userDataObj, { client, cultureCode, multitenancyId }, ctx);
	} else if (commonUtility.strictCompare(dbResult, "AccountLocked")) {
		await userRepository.updateUser(
			{ userId, multitenancyId },
			{ activationLinkCreatedDateTime: commonUtility.getCurrentDate(null) },
			client
		);
		sendEmailLockAcocunt(
			{ userId, email },
			{ client, cultureCode, multitenancyId, languageCode },
			ctx
		);
		throw new response.error.APIError(statusCode.HttpStatus[423].LOCKED_EMAIL);
	} else if (commonUtility.strictCompare(dbResult, "OTPExpired")) {
		throw new response.error.APIError(
			statusCode.HttpStatus[440].SESSION_EXPIRED
		);
	} else {
		throw new response.error.APIError(
			statusCode.HttpStatus[404].DATA_NOT_FOUND
		);
	}
};

/**
 * This function is used to sendEmail
 *
 * @param {Object} userObj The user object
 * @param {Object} context The user context
 * @param {Object} ctx The context object to call for notification
 * @returns {Promise<void>}  Returns null
 */
let sendEmailLockAcocunt = (userObj, context, ctx) => {
	let { client, languageCode } = context;
	// Send the registration email to the User
	const emailConfiguration = {
		template: "Online_Email_Unlock",
		addOns: { to: userObj.email },
		addOnsTemplateBindingData: {
			activateAccountLink:
				commonUtility.frontendURLByMission(client, appConfig.angular.login, languageCode) + "?token=" + encryption.encrypt(`${userObj.email}|${client}`, piSalt),
			globalAssetURL: commonUtility.assetURLByMission("global"),
			frontendURL: commonUtility.frontendURLByMission(client, "", languageCode),
			currentYear: commonUtility.getCurrentDate("YYYY"),
		},
		client,
		userId: userObj.userId,
		cultureCode: context.cultureCode,
		multitenancyId: context.multitenancyId,
	};

	ctx.call("notification.sendEmail", emailConfiguration);
};

module.exports.checkEmailExist = async function (ctx) {
	const requestBody = ctx.params;

	const user = await userRepository.getUser(
		{ email: requestBody.email },
		requestBody.client
	);
	return response.success.send(ctx, {
		data: { exist: !user ? false : (user.isOtpRegistrationActive) },
		responseStatus: !user
			? statusCode.HttpStatus[200].OK
			: (user.isOtpRegistrationActive ? statusCode.HttpStatus[403].USER_EXIST : statusCode.HttpStatus[200].OK),
	});
};

module.exports.logout = async function (ctx) {
	const { client, userId, multitenancyId } = ctx.meta.details.user;

	const { ipAddress, userAgent } = ctx.meta;

	const requestBody = ctx.params;

	await userRepository.updateUser(
		{ userId, multitenancyId },
		{ token: "null", externalAPIToken: null, otpSentCount: 0 },
		client
	);
	userRepository.addLoginHistory(
		{
			userId,
			ipAddress,
			browser: userAgent,
			userAgent,
			source: requestBody.source,
			activity: "logout",
			activityDateTime: commonUtility.getCurrentDate(null),
			result: "Success",
			supportJavaScript: requestBody.supportJavaScript,
			supportCookies: requestBody.supportCookies,
			multitenancyId,
		},
		client
	);
	// Add the token to BlackListedTokens Table
	let dbResult = await userRepository.blackListToken(
		{
			token: ctx.meta.token,
			createdBy: "SYSTEM",
			multitenancyId,
		},
		client
	);

	if (!commonUtility.strictCompare(dbResult, "1")) {
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[424].LOGGED_OUT_FAILED,
		});
	}
	return response.success.send(ctx, {
		responseStatus: statusCode.HttpStatus[200].LOGGED_OUT_SUCCESS,
	});
};

/**
 * This function is used to update the db if not logout successfully
 * @param {Object}userDataObj userContext This is the context object holding request data
 * @param {Object} userContext This is the data holding the specific data set
 * @param {Object} ctx This is the context object holding request data
 * @return {any} Returns the token
 */
let logoutSuccess = async function (userDataObj, userContext, ctx) {
	const { client, multitenancyId } = userContext;
	const userId= userDataObj.userId;
	const { ipAddress, userAgent } = ctx.meta;

	const requestBody = ctx.params;

	await userRepository.updateUser(
		{ userId, multitenancyId },
		{ token: "null", externalAPIToken: null, otpSentCount: 0 },
		client
	);
	userRepository.addLoginHistory(
		{
			userId,
			ipAddress,
			browser: userAgent,
			userAgent,
			source: requestBody.source,
			activity: "logout",
			activityDateTime: commonUtility.getCurrentDate(null),
			result: "Success",
			supportJavaScript: requestBody.supportJavaScript,
			supportCookies: requestBody.supportCookies,
			multitenancyId,
		},
		client
	);
	// Add the token to BlackListedTokens Table
	let dbResult = await userRepository.blackListToken(
		{
			token: userDataObj.token,
			createdBy: "SYSTEM",
			multitenancyId,
		},
		client
	);

	if (!commonUtility.strictCompare(dbResult, "1")) {
		throw new response.error.APIError(
			statusCode.HttpStatus[424].LOGGED_OUT_FAILED
		);
	}
	throw new response.error.APIError(
		statusCode.HttpStatus[403].INVALID_LOGIN_CREDS
	);
};

module.exports.activateUser = async function (ctx) {
	let token = encryption.decrypt(ctx.params.token, piSalt);
	token = token.split("|");
	let email = token[0];
	let client = token[1];
	const userData = await userRepository.getUser({ email }, client);
	if (!userData) {
		throw new response.error.APIError(
			statusCode.HttpStatus[403].INVALID_LOGIN_CREDS
		);
	}
	if (userData.isActive) {
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[440].ACTIVE_ACCOUNT,
		});
	}
	let linkExpiredInMin = await commonRepository.getProductConfig(
		{
			keyName: "activation_acount_link_expiration_in_mins",
		},
		client
	);

	let date1 = commonUtility.getCurrentDate(null);
	let date2 = commonUtility.addDate(
		commonUtility.convertDateInUTC(userData.activationLinkCreatedDateTime),
		linkExpiredInMin.keyValue,
		"m"
	);
	if (moment(date2).isSameOrBefore(date1)) {
		throw new response.error.APIError(
			statusCode.HttpStatus[440].ACTIVATION_LINK_EXPIRED
		);
	}
	const dbResult = await userRepository.updateUser(
		{ userId: userData.userId, multitenancyId: userData.multitenancyId },
		{ isActive: 1, otp: "null", accessFailedCount: 0 },
		client
	);
	if (commonUtility.strictCompare(dbResult, "1")) {
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[200].ACCOUNT_UNLOCKED,
		});
	}
	return response.success.send(ctx, {
		responseStatus: statusCode.HttpStatus[424].UPDATE_FAILED,
	});
};

/**
 * This function is used to create group and applciant
 * @param {Object} externalApplicationResp The reposne form the external API url
 * @param {Object} addOnsData The nationality Id and UserId
 * @param {Object} requestBody The JSON request body
 * @param {Object} ctx The context object
 * @returns {any} Returns null
 */
let callExternalAPI = async (externalApplicationResp, addOnsData, requestBody, ctx) => {

	const { client, residencyId, cultureCode } = requestBody;
	let reposenLength = externalApplicationResp.length;
	const { nationalityId, userId, multitenancyId } = addOnsData;
	let schemaDetails = await commonRepository.getProductConfig({ multitenancyId, keyName: "PostLoginSchema_Json" }, client);
	if (!schemaDetails) {
		throw new response.error.APIError(statusCode.HttpStatus[404].DATA_NOT_FOUND);

	}
	schemaDetails = JSON.parse(schemaDetails["keyValue"]);
	const flowSequence = Array.from(schemaDetails["modules"]).map((m) => m["logicalName"]);
	// Group looping
	for (let index = 0; index < reposenLength; index++) {

		let groupObj = externalApplicationResp[index];
		let applicantArr = groupObj.applicants;
		let groupAppLength = applicantArr.length;
		applicantArr = applicantArr.sort((a, b) => (a.arn > b.arn) ? 1 : -1);
		let applicantGroupAlphId = null;

		// Applicant looping
		for (let index2 = 0; index2 < groupAppLength; index2++) {

			let applicantObj = applicantArr[index2];

			let visaCategory = await masterRepository.getVisaCategory({
				nationalityId: Number(nationalityId),
				residencyId: Number(residencyId),
				cultureCode,
				multitenancyId
			}, client);
			if (commonUtility.isEmptyArray(visaCategory)) {
				continue;
			}

			let visaCatLocal = visaCategory.filter(e => e.masterCode === groupObj.visaCategoryCode);
			visaCategory = commonUtility.isEmptyArray(visaCatLocal) ? visaCategory[0] : visaCatLocal[0];

			let visaType = await masterRepository.getVisaTypes({
				nationalityId: Number(nationalityId),
				residencyId: Number(residencyId),
				visaCategoryId: Number(visaCategory.visaCategoryId),
				multitenancyId,
				cultureCode
			}, client);
			if (commonUtility.isEmptyArray(visaType)) {
				continue;
			}
			let visaTypeLocal = visaType.filter(e => e.masterCode === groupObj.visaType);
			visaType = commonUtility.isEmptyArray(visaTypeLocal) ? visaType[0] : visaTypeLocal[0];

			let externalVacMasterURL = await commonRepository.getProductConfig({ multitenancyId, keyName: "EXTERNAL_MASTER_URL" }, client);
			externalVacMasterURL.keyValue = externalVacMasterURL.keyValue.replace(":mission", groupObj.missionCode).replace(":country", groupObj.countryCode);

			let vacList = await commonUtility.callingExternalMasterAPI(externalVacMasterURL.keyValue);
			let vacname = vacList.filter(e => e.isoCode === groupObj.vacCode);

			// Create group and applicant
			const eligibilityObj = {
				routeId: visaCategory.routeId,
				email: applicantObj.emailId,
				countryCode: applicantObj.dialCode,
				mobileNumber: parseInt(applicantObj.contactNumber),
				applicationAlphId: null,
				applicantGroupAlphId: applicantGroupAlphId,
				documentIdentifierId: null,
				flowSequence,
				nationalityId,
				residencyId,
				destinationId: requestBody.destinationId,
				groupMFAKey: groupObj.urn,
				applicationMFAKey: applicantObj.arn,
				posLocation: residencyId,
				visaCategoryId: visaCategory.visaCategoryId,
				visaTypeId: visaType.visaTypeId,
				isDraft: false,
				stage: flowSequence[0],
				residencyCode: requestBody.residencyCode,
				missionCode: requestBody.missionCode,
				vacName: vacname ? vacname[0].centerName : null

			};
			// Creating the usercontext object
			ctx.meta = { details: { user: { client, userId, multitenancyId, cultureCode } } };
			let eligibitlyAPIResult = await ctx.call("v1.application.submitEligibility", eligibilityObj);
			if (!eligibitlyAPIResult) {
				continue;
			}
			eligibitlyAPIResult = eligibitlyAPIResult.data;
			applicantGroupAlphId = eligibitlyAPIResult.applicantGroupAlphId;

			// Add Passport details
			ctx.call("v1.passport.upsertPassportDraft", {
				isDraft: true,
				applicationAlphId: eligibitlyAPIResult.applicationAlphId,
				applicantGroupAlphId,
				givenName: applicantObj.firstName.toUpperCase(),
				surName: applicantObj.lastName.toUpperCase(),
				passportNumber: applicantObj.passportNumber.toUpperCase(),
				dateOfBirth: commonUtility.convertStringToDate(applicantObj.dateOfBirth),
				nationalityId,
				birthCountryId: nationalityId,
				nationalityAtBirthId: nationalityId,
				issuedBy: nationalityId,
				genderId: applicantObj.gender,
				expiryDate: applicantObj.parentPassportExpiry ? commonUtility.convertStringToDate(applicantObj.parentPassportExpiry) : null
			});
		}
	}
	return;
};
