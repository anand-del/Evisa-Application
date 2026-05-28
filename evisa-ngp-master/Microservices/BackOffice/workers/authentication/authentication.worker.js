/* eslint-disable no-mixed-spaces-and-tabs */
/**
 * @module AuthenticationWorker
 * @description Authentication worker
 * @author KenySushant
 */
const { commonUtility, authentication, encryption, permissionsManager, response, statusCode } = require("./../../utility");
const { authenticationRepository, commonRepository, masterRepository, applicationRepository, emailRepository } = require("../../repositories");
const moment = require("moment");
const { configurationFactory } = require("../../factories");
const controlsFactory = require("./../../factories/controls");
const appConfig = configurationFactory().app_config;
const persistresponse = require("../../utility/visaForm/persistresponse");
const constantNames = require("../../utility/visaForm/constantNames");
const configuration = configurationFactory().app_config;
const handlebar = require("handlebars");
const piSalt = configurationFactory().app_config.PI_SALT;
// const fs = require("fs");
// const Readable = require("stream").Readable;
// const path = require("path");


module.exports.login = async function (ctx) {
	const { employeeName, password, cultureCode, client, isComingFromSSO } = ctx.params;


	// if(!isComingFromSSO){
	// 	const responseData = await commonUtility.validatecaptcha(ctx.params.captcha, ctx.meta.ipAddress);
	// 	if (!responseData.success) {
	// 		throw new response.error.APIError(statusCode.HttpStatus[403].FORBIDDEN);
	// 	}
	// }

	const employeeDetails = await authenticationRepository.getEmployeeDetails({ employeeName, cultureCode, client });
	const multitenancyId = employeeDetails && employeeDetails.multitenancyId;

	if (!employeeDetails || !employeeDetails.employeeName) {
		throw new response.error.APIError(statusCode.HttpStatus[403].INVALID_LOGIN_CREDS);
	}

	if (!employeeDetails || !employeeDetails.securityStamp) {
		throw new response.error.APIError(statusCode.HttpStatus[400].BAD_REQUEST);
	}

	if (employeeDetails.accessFailedCount >= 5) {
		throw new response.error.APIError(statusCode.HttpStatus[423].LOCKED);
	}

	const authentic = await authenticationRepository.authenticate({ employeeName, password, securityStamp: employeeDetails.securityStamp, multitenancyId, client });
	if (!authentic) {
		authenticationRepository.updateToken({
			multitenancyId,
			employeeId: employeeDetails.empId,
			token: "",
			client,
			accessFailedCount: employeeDetails.accessFailedCount + 1
		});
		throw new response.error.APIError(statusCode.HttpStatus[403].INVALID_LOGIN_CREDS);
	}
	let permissions = await authenticationRepository.getPermissions({ employeeId: employeeDetails.empId, multitenancyId, client, cultureCode });

	if (permissions && permissions[0].SqlOutput && commonUtility.strictCompare(permissions[0].SqlOutput, "hierarchy mapping not exist")) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}
	permissions = permissionsManager.formatPermissions(permissions);

	// Add Employee Login History
	const { ipAddress, userAgent } = ctx.meta;

	authenticationRepository.addLoginHistory({
		employeeId: employeeDetails.empId,
		ipAddress: ipAddress,
		browser: userAgent,
		activity: "Login",
		source: "O",
		loginDateTime: commonUtility.getCurrentDate(null),
		result: authentic,
		userAgent: userAgent,
		multitenancyId,
		client
	});

	//logout previous user if already logged in
	if (employeeDetails.token) {
		authenticationRepository.blackListToken({
			token: employeeDetails.token,
			createdBy: "SYSTEM",
			multitenancyId,
			client,
		});
	}

	const token = await authentication.generateTokenForEmployee({
		isValid: true,
		employeeId: employeeDetails.empId,
		roleId: employeeDetails.id,
		multitenancyId,
		client,
		cultureCode
	});

	const acknowledgement = await authenticationRepository.updateToken({
		multitenancyId,
		employeeId: employeeDetails.empId,
		token,
		client,
		accessFailedCount: 0
	});

	if (!acknowledgement) {
		throw new response.error.APIError();
	}
	return response.success.send(ctx, {
		data: {
			userContext: {
				employeeName: employeeDetails.employeeName,
				role: employeeDetails.roleName,
				permissions,
				lastAccessedDateTime: employeeDetails.lastAccessedDateTime,
				token,
				defaultRoute: employeeDetails.defaultRoute
			}
		}
	});

};

module.exports.changePassword = async function (ctx) {
	const { employeeId, multitenancyId, client } = ctx.meta.details.employee;
	const { oldPassword, newPassword } = ctx.params;

	const data = (await authenticationRepository.getSecurityStampAndPasswordHash({
		employeeId,
		multitenancyId,
		client,
	}));

	if (!commonUtility.checkIfDataExists(data)) {
		throw new response.error.APIError(statusCode.HttpStatus[401].INVALID_USER);
	}

	const { securityStamp, passwordHash } = data;

	const oldPasswordHash = encryption.encryptPassword(oldPassword, securityStamp);

	if (!commonUtility.strictCompare(oldPasswordHash, passwordHash)) {
		throw new response.error.APIError(statusCode.HttpStatus[403].INCORRECT_CURRENT_PASSWORD);
	}

	const newPasswordHash = encryption.encryptPassword(newPassword, securityStamp);

	const acknowledgement = await authenticationRepository.changePassword({
		employeeId,
		multitenancyId,
		passwordHash: newPasswordHash,
		client,
	});
	return response.success.send(ctx, { data: acknowledgement });
};

module.exports.forgotPassword = async function (ctx) {
	const { email, client, cultureCode, employeeName } = ctx.params;
	const currentTime = commonUtility.getCurrentDate(null);

	//verify captcha
	const responseData = await commonUtility.validatecaptcha(ctx.params.captcha, ctx.meta.ipAddress);

	if (!responseData.success) {
		throw new response.error.APIError(statusCode.HttpStatus[403].FORBIDDEN);
	}

	// Get User Details
	const userData = await authenticationRepository.getEmployeeDetails({
		email,
		cultureCode,
		client,
		employeeName
	});

	if (userData && Object.keys(userData).length) {
		if (userData.activationLinkCreatedDateTime) {
			const now = moment();
			const lastActivation = moment(userData.activationLinkCreatedDateTime);
			const duration = moment.duration(now.diff(lastActivation)).asHours();

			if (duration < 1 && userData.activationLinkSentCount > 5) {
				throw new response.error.APIError(statusCode.HttpStatus[400].BAD_REQUEST);
			} else if (duration > 1 && userData.activationLinkSentCount > 5) {
				userData.activationLinkSentCount = 0;
			}
		}

		const { multitenancyId } = userData;
		// Update User ActivationLinkDateTime
		const updateUser = await authenticationRepository.updateActivationLinkDateTime({
			email,
			currentTime,
			employeeName,
			multitenancyId,
			isResetPasswordRequired: 1,
			activationLinkSentCount: ++userData.activationLinkSentCount,
			client
		});

		if (updateUser) {
			const sign = encryption.encrypt(email + "|" + currentTime);
			const Password = configuration.angular.madonnaRootUrl + `${client}/en/reset-password?activationToken=${sign}`;
			const PasswordES = configuration.angular.madonnaRootUrl + `${client}/es/reset-password?activationToken=${sign}`;

			const emailConfiguration = {
				template: "BackOffice_Email_Forgot_Password",
				addOns: { to: email },
				addOnsTemplateBindingData: { Password, PasswordES },
				client,
				multitenancyId,
				cultureCode
			};

			ctx.call("notification.sendEmail", emailConfiguration);
			return response.success.send(ctx, { data: statusCode.HttpStatus[200].RESET_LINK_SEND_PASSWORD_SUCCESS });
		} else {
			// throw new response.error.APIError(statusCode.HttpStatus[403].FORBIDDEN);
			return response.success.send(ctx, { data: statusCode.HttpStatus[200].RESET_LINK_SEND_PASSWORD_SUCCESS });

		}
	} else {
		return response.success.send(ctx, { data: statusCode.HttpStatus[200].RESET_LINK_SEND_PASSWORD_SUCCESS });
	}
};

module.exports.verifyAuth = async function (ctx) {
	const { activationToken, client } = ctx.params;
	const tokenData = encryption.decrypt(activationToken);
	const email = tokenData.split("|")[0];
	const activationLinkCreatedDateTime = tokenData.split("|")[1];

	//check for link expiry
	const currentTime = commonUtility.getCurrentDate(null);
	const diff_hours = commonUtility.diff_hours(activationLinkCreatedDateTime, currentTime);
	if (diff_hours >= 4) {
		throw new response.error.APIError(statusCode.HttpStatus[403].LINK_EXPIRED);
	}
	const checkForUser = await authenticationRepository.validateUser({
		email,
		activationLinkCreatedDateTime,
		client
	});

	if (checkForUser) {
		return response.success.send(ctx);
	}

	throw new response.error.APIError(statusCode.HttpStatus[403].LINK_EXPIRED);
};

module.exports.resetpassword = async function (ctx) {
	const { activationToken, password, client } = ctx.params;
	const tokenData = encryption.decrypt(activationToken);
	const email = tokenData.split("|")[0];
	const activationLinkCreatedDateTime = tokenData.split("|")[1];


	//verify captcha
	const responseData = await commonUtility.validatecaptcha(ctx.params.captcha, ctx.meta.ipAddress);

	if (!responseData.success) {
		throw new response.error.APIError(statusCode.HttpStatus[403].FORBIDDEN);
	}

	const checkForUser = await authenticationRepository.validateUser({
		email,
		activationLinkCreatedDateTime,
		client
	});
	//check for link expiry
	const currentTime = commonUtility.getCurrentDate(null);
	const diff_hours = commonUtility.diff_hours(activationLinkCreatedDateTime, currentTime);
	if (diff_hours >= 4) {
		throw new response.error.APIError(statusCode.HttpStatus[403].LINK_EXPIRED);
	}
	const { employeeName, multitenancyId } = checkForUser;
	if (checkForUser) {
		const existingPassword = encryption.decryptPassword(checkForUser.passwordHash, checkForUser.securityStamp);
		if (commonUtility.strictCompare(existingPassword, password)) {
			throw new response.error.APIError(statusCode.HttpStatus[403].NEW_PASSWORD_MUST_BE_DIFFERENT);
		}
		const passwordHash = encryption.encryptPassword(password, checkForUser.securityStamp);
		const updateUser = await authenticationRepository.updateNewPassword({
			email,
			passwordHash,
			employeeName,
			multitenancyId,
			passwordResetedDate: new Date(),
			client
		});
		if (updateUser) {
			return response.success.send(ctx, { data: statusCode.HttpStatus[200].PASSWORD_RESET_SUCCESS });
		}
		throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);
	} else {
		throw new response.error.APIError(statusCode.HttpStatus[403].FORBIDDEN);
	}
};

module.exports.logout = async function (ctx) {
	// TODO One password can't be used more than 3 times
	const { employeeId, multitenancyId, client } = ctx.meta.details.employee;

	// Add Employee Logout History
	const { ipAddress, userAgent } = ctx.meta;

	await authenticationRepository.addLoginHistory({
		employeeId,
		ipAddress,
		browser: userAgent,
		activity: "Logout",
		source: "O",
		loginDateTime: commonUtility.getCurrentDate(null),
		result: true,
		userAgent: userAgent,
		multitenancyId,
		client
	});

	await Promise.all([
		authenticationRepository.blackListToken({
			token: ctx.meta.token,
			createdBy: "SYSTEM",
			multitenancyId,
			client,
		}),
		authenticationRepository.updateLastActiveDateTime({
			lastAccessedDateTime: commonUtility.getCurrentDate(undefined),
			createdBy: "SYSTEM",
			multitenancyId,
			client,
			employeeId
		})
	]);
	return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[200].LOGIN_SUCCESS });
};

module.exports.upsertEmployee = async function (ctx) {
	const { multitenancyId, client, cultureCode } = ctx.meta.details.employee;

	const {
		empId,
		email,
		employeeName,
		roleId
	} = ctx.params;

	let { password } = ctx.params;

	let securityStamp = "";

	if (empId) {
		const data = await authenticationRepository.getSecurityStampAndPasswordHash({
			employeeId: empId,
			multitenancyId,
			client,
		});

		if (!data) {
			return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[404].DATA_NOT_FOUND });
		}

		securityStamp = data.securityStamp;
		password = password ? password : encryption.decrypt(data.passwordHash, securityStamp);
	} else {
		const exists = await authenticationRepository.getEmployeeDetails({
			employeeName,
			email,
			client,
			cultureCode
		});

		if (exists) {
			return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[409].DUPLICATE });
		}

		if (!password) {
			return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[400].BAD_REQUEST });
		}

		securityStamp = encryption.decrypt(configuration.PS_SALT, configuration.PI_SALT);
	}

	const hash = encryption.encryptPassword(password, securityStamp);

	await authenticationRepository.upsertEmployee({
		client,
		email,
		employeeName,
		roleId,
		securityStamp,
		employeeId: empId,
		multitenancyId,
		passwordHash: hash,
	});

	return response.success.send(ctx, {
		data: {
			data: statusCode.HttpStatus[200].ADDED,
		},
	});
};

module.exports.getEmployees = async function (ctx) {
	const { multitenancyId, client, cultureCode } = ctx.meta.details.employee;

	const columns = await commonRepository.getColumns(
		multitenancyId,
		"EmpMaster",
		client
	);

	const filteredColumns =
		columns && columns.length > 0
			? columns.filter(
				(e) =>
					!e.COLUMN_NAME.includes("multitenancyId") &&
					!e.COLUMN_NAME.includes("createdBy") &&
					!e.COLUMN_NAME.includes("createdDateTime") &&
					!e.COLUMN_NAME.includes("modifiedBy") &&
					!e.COLUMN_NAME.includes("modifiedDateTime") &&
					!e.COLUMN_NAME.includes("passwordHash") &&
					!e.COLUMN_NAME.includes("securityStamp") &&
					!e.COLUMN_NAME.includes("accessFailedCount") &&
					!e.COLUMN_NAME.includes("isResetPasswordRequired") &&
					!e.COLUMN_NAME.includes("passwordResetedDate") &&
					!e.COLUMN_NAME.includes("lastAccessedDateTime") &&
					!e.COLUMN_NAME.includes("activationLinkCreatedDateTime") &&
					!e.COLUMN_NAME.includes("token") &&
					!e.COLUMN_NAME.includes("isActive") &&
					!e.COLUMN_NAME.includes("activationLinkSentCount") &&
					!e.COLUMN_NAME.includes("emailConfirmed")
			)
			: [];

	//get rendering control object
	let completeControl = [];
	let columnsHeader = [];

	for (let i = 0; i < filteredColumns.length; i++) {
		columnsHeader.push(filteredColumns[i].COLUMN_NAME);
		const control = await controlsFactory.createControl(
			filteredColumns[i],
			{
				cultureCode,
				multitenancyId,
				client,
			},
			"EmpMaster"
		);
		completeControl.push(control);
	}

	const employees = await authenticationRepository.getEmployees({
		multitenancyId,
		client,
		cultureCode
	});

	let responseData = {
		columnsHeader: columnsHeader,
		controls: completeControl,
		data: employees,
	};

	return response.success.send(ctx, { data: responseData });
};

module.exports.getEmployeeRoles = async function (ctx) {
	const { multitenancyId, client } = ctx.meta.details.employee;

	const columns = await commonRepository.getColumns(
		multitenancyId,
		"EmpRole",
		client
	);

	const filteredColumns =
		columns && columns.length > 0
			? columns.filter(
				(e) =>
					!e.COLUMN_NAME.includes("multitenancyId") &&
					!e.COLUMN_NAME.includes("createdBy") &&
					!e.COLUMN_NAME.includes("createdDateTime") &&
					!e.COLUMN_NAME.includes("modifiedBy") &&
					!e.COLUMN_NAME.includes("modifiedDateTime")
			)
			: [];

	// Get rendering control object
	let completeControl = [];
	let columnsHeader = [];

	for (let i = 0; i < filteredColumns.length; i++) {
		columnsHeader.push(filteredColumns[i].COLUMN_NAME);
		const control = await controlsFactory.createControl(
			filteredColumns[i],
			{
				multitenancyId,
				client,
			},
			"EmpRole"
		);
		completeControl.push(control);
	}

	const roles = await authenticationRepository.getRoles({
		multitenancyId,
		client
	});

	let responseData = {
		columnsHeader: columnsHeader,
		controls: completeControl,
		data: roles,
	};

	return response.success.send(ctx, { data: responseData });
};

module.exports.upsertEmployeeRole = async function (ctx) {
	const { multitenancyId, client, employeeId } = ctx.meta.details.employee;

	const {
		masterCode,
		description,
		displayName,
		sequenceNumber,
		isActive,
		id,
	} = ctx.params;

	await authenticationRepository.upsertRole({
		masterCode,
		description,
		displayName,
		sequenceNumber,
		isActive,
		empId: employeeId,
		id,
		multitenancyId,
		client
	});

	return response.success.send(ctx, {
		data: {
			data: statusCode.HttpStatus[200].ADDED,
		},
	});
};

module.exports.getHierarchyByRoles = async function (ctx) {
	const { multitenancyId, client } = ctx.meta.details.employee;

	const data = await authenticationRepository.getRolesHierarchyMapping({
		multitenancyId,
		client
	});

	// Group Hierarchy By Roles from 'applicationHierarchyRoleMapping'
	const applicationHierarchyRoleMapping = [];

	data.applicationHierarchyRoleMapping.forEach((x) => {
		const roleMapping = data.applicationHierarchyRoleMapping.filter(y => {
			return x.roleid === y.roleid;
		});

		const roleId = x.roleid;

		const applicationHierarchyIDs = roleMapping.map(z => {
			return z.applicationHierarchyId;
		});

		const d = {
			roleId,
			applicationHierarchyIDs
		};

		if (!applicationHierarchyRoleMapping.find(p => p.roleId === roleId))
			applicationHierarchyRoleMapping.push(d);
	});

	const permissionByRoles = [];

	for (let i = 0; i < applicationHierarchyRoleMapping.length; i++) {
		const permission = {
			roleId: applicationHierarchyRoleMapping[i].roleId,
		};

		const permissionsSuperSet = permissionsManager.formatAllPermissions(
			data.applicationHierarchy,
			applicationHierarchyRoleMapping[i].applicationHierarchyIDs
		);

		permission.permissions = permissionsSuperSet;

		permissionByRoles.push(permission);
	}

	return response.success.send(ctx, { data: permissionByRoles });
};

module.exports.getHierarchyByRoleId = async function (ctx) {
	const { multitenancyId, client } = ctx.meta.details.employee;
	const { roleId } = ctx.params;

	const data = await authenticationRepository.getHierarchyMappingByRoleId({
		multitenancyId,
		roleId,
		client
	});

	const mapping = {
		roleId: data.applicationHierarchyRoleMapping[0] && data.applicationHierarchyRoleMapping[0].roleid,
		applicationHierarchyIDs: []
	};

	const applicationHierarchyIDs = data.applicationHierarchyRoleMapping.map(e => {
		return e.applicationHierarchyId;
	});

	mapping.applicationHierarchyIDs.push(...applicationHierarchyIDs);

	const permission = {
		roleId: mapping.roleId || ctx.params.roleId,
		permissions: []
	};

	const permissionsSuperSet = permissionsManager.formatAllPermissions(
		data.applicationHierarchy,
		mapping.applicationHierarchyIDs,
	);

	permission.permissions.push(...permissionsSuperSet);

	return response.success.send(ctx, { data: permission });
};

module.exports.upsertHierarchyByRoleId = async function (ctx) {
	const { multitenancyId, client, employeeId } = ctx.meta.details.employee;
	const { roleId, applicationHierarchyIDs } = ctx.params;

	// Remove all the hierarchies by Role ID
	await authenticationRepository.removeHierarchyMappingByRoleId({
		roleId,
		multitenancyId,
		client
	});

	const promises = [];

	// Add the new hierarchies
	for (let i = 0; i < applicationHierarchyIDs.length; i++) {
		promises.push(authenticationRepository.addHierarchyMappingToRole({
			roleId,
			applicationHierarchyId: applicationHierarchyIDs[i],
			employeeId,
			client,
		}));
	}

	// Add the back office hierarchy
	promises.push(authenticationRepository.addBackOfficeHierarchyToRoleId({
		roleId,
		employeeId,
		multitenancyId,
		client
	}));

	await Promise.all(promises);

	return response.success.send(ctx, {
		data: {
			data: statusCode.HttpStatus[200].ADDED,
		},
	});
};

module.exports.getAllHierarchies = async function (ctx) {
	const { multitenancyId, client } = ctx.meta.details.employee;

	const hierarchies = await authenticationRepository.getAllHierarchies({
		client,
		multitenancyId
	});

	const columns = await commonRepository.getColumns(
		multitenancyId,
		"ApplicationHierarchy",
		client
	);

	const filteredColumns =
		columns && columns.length > 0
			? columns.filter(
				(e) =>
					!e.COLUMN_NAME.includes("multitenancyId") &&
					!e.COLUMN_NAME.includes("createdBy") &&
					!e.COLUMN_NAME.includes("createdDateTime") &&
					!e.COLUMN_NAME.includes("modifiedBy") &&
					!e.COLUMN_NAME.includes("modifiedDateTime") &&
					!e.COLUMN_NAME.includes("hierarchyNode") &&
					!e.COLUMN_NAME.includes("hierarchyLevel") &&
					!e.COLUMN_NAME.includes("hierarchyPath") &&
					!e.COLUMN_NAME.includes("jsonData") &&
					!e.COLUMN_NAME.includes("apiMethod")
			)
			: [];

	// Get rendering control object
	let completeControl = [];
	let columnsHeader = [];

	for (let i = 0; i < filteredColumns.length; i++) {
		columnsHeader.push(filteredColumns[i].COLUMN_NAME);
		const control = await controlsFactory.createControl(
			filteredColumns[i],
			{
				multitenancyId,
				client,
			},
			"ApplicationHierarchy"
		);
		completeControl.push(control);
	}

	const permissions = permissionsManager.formatPermissionsForAllHierarchies(hierarchies);

	return response.success.send(ctx, {
		data: {
			hierarchy: permissions,
			columnsHeader,
			completeControl
		}
	});
};

module.exports.upsertHierarchy = async function (ctx) {
	const { multitenancyId, client, employeeId } = ctx.meta.details.employee;

	const {
		parentId,
		name,
		keyValue,
		apiUrl,
		routeUrl,
		showSideBar,
		isActive,
		applicationHierarchyId,
	} = ctx.params;

	if (applicationHierarchyId) {
		await authenticationRepository.updateHierarchy({
			multitenancyId,
			client,
			apiUrl,
			name,
			keyValue,
			routeUrl,
			showSideBar,
			faIcon: ctx.params["fa-icon"],
			isActive,
			applicationHierarchyId
		});

		return response.success.send(ctx, {
			data: {
				data: statusCode.HttpStatus[200].UPDATE,
			},
		});
	}

	await authenticationRepository.createHierarchy({
		multitenancyId,
		client,
		parentId,
		name,
		keyValue,
		apiUrl,
		routeUrl,
		showSideBar,
		faIcon: ctx.params["fa-icon"],
		isActive,
		userId: employeeId,
	});

	return response.success.send(ctx, {
		data: {
			data: statusCode.HttpStatus[200].ADDED,
		},
	});
};

module.exports.getStatusByRoleId = async function (ctx) {
	const { multitenancyId, client } = ctx.meta.details.employee;
	const { roleId } = ctx.params;

	const [status, boTabs] = await Promise.all([
		authenticationRepository.getStatusByRoleId({
			multitenancyId,
			roleId,
			client
		}),
		masterRepository.getParentsByContentType({
			contentType: "BO_Tabs",
			multitenancyId,
			client,
		})
	]);

	const tabs =
		boTabs
			.map(e => {
				const access = !!(status.find(x => x.tabName = e));
				return {
					access,
					name: e.masterCode,
					child: status.map(x => {
						if (x.tabName === e.masterCode) {
							return {
								statusId: x.masterStatusId,
								name: x.statusName,
								access: !!x.statusId,
								tabName: e.masterCode
							};
						} else {
							return {
								statusId: x.masterStatusId,
								name: x.statusName,
								access: false,
								tabName: e.masterCode,
							};
						}
					}),
				};

			});


	return response.success.send(ctx, {
		data: tabs
	});
};

module.exports.upsertStatusByRoleId = async function (ctx) {
	const { client, employeeId } = ctx.meta.details.employee;
	const { roleId, statusMappings } = ctx.params;

	// Delete the previous data
	await authenticationRepository.deleteAllStatusByRoleId({
		roleId,
		client
	});

	const promises = [];

	for (let i = 0; i < statusMappings.length; i++) {
		promises.push(authenticationRepository.insertStatusByRoleId({
			roleId,
			statusId: statusMappings[i].statusId,
			tabName: statusMappings[i].tabName,
			employeeId,
			client,
		}));
	}

	await Promise.all(promises);
	return response.success.send(ctx, {
		data: {
			data: statusCode.HttpStatus[200].ADDED,
		},
	});
};

module.exports.getNotification = async function (ctx) {

	const client = "bra";
	const requestData =  ctx.params;
	const authorization = requestData.eVisaUpdate.visa[0].imagem[0];

	let isAuthenticated = true;
	/*
	if(appConfig.is_authentication_required) {
		if (!req.headers || !req.headers['authorization']) {
			isAuthenticated = false;
			return response.success.send(ctx, {
				data: {
					statusCode: constantNames.actionStatus.accessDenied,
					msg: "authorization header missing in the current request"
				},
			});
		} else {
			const encoded = req.headers.authorization.split(' ')[1];
			const decoded = encryption.decrypt(encoded);
			const userName = decoded.split(':')[0];
			const password = decoded.split(':')[1];
			if(!utils.strictCompare(userName, encryption.decrypt(appConfig.key_apiUsername)) || !utils.strictCompare(password, encryption.decrypt(appConfig.key_apiPassoword))) {
				isAuthenticated = false;
				return response.success.send(ctx, {
					data: {
						statusCode: constantNames.actionStatus.authenticatonFailed,
						msg: "api authentication failed in the current request"
					},
				});
			}
		}
	}*/

	if(isAuthenticated) {
		let objStatus = {};
		let visaUpdate = requestData.eVisaUpdate ? requestData.eVisaUpdate : "";
		try {
			if(!visaUpdate) {
				return response.success.send(ctx, {
					data: {
						statusCode: constantNames.actionStatus.invalidXml,
						msg: "Xml data missing in the current request for SCI identifier",
					},
				});
			} else {
				if(!visaUpdate.status || visaUpdate.status < 0 || visaUpdate.status > 5) {
					return response.success.send(ctx, {
						data: {
							statusCode: constantNames.actionStatus.invalidXml,
							msg: "Xml data missing in the current request for SCI identifier " +  visaUpdate.protocolosci,
						},
					});
				} else if(!visaUpdate.visa && commonUtility.strictCompare(constantNames.mofaResStatus.VisaGranted,visaUpdate.status)) {
					return response.success.send(ctx, {
						data: {
							statusCode: constantNames.actionStatus.invalidXml,
							msg: "Xml data missing in the current request for SCI identifier " +  visaUpdate.protocolosci,
						},
					});
				} else {

					objStatus = await persistresponse.checkresponse(visaUpdate, client);

					if(commonUtility.strictCompare(objStatus.Status, constantNames.actionStatus.exception)) {
						return response.success.send(ctx, {
							data: {
								statusCode: constantNames.actionStatus.error,
								msg: "Error occured while updating the visa details in the VFS System",
							},
						});
					} else if(commonUtility.strictCompare(objStatus.Status, constantNames.actionStatus.noRecordsFound)) {
						return response.success.send(ctx, {
							data: {
								statusCode: constantNames.actionStatus.noRecordsFound,
								msg: "SCI's identifier {" + visaUpdate.protocolosci + "} Application details not found in VFS System",
							},
						});
					} else if(commonUtility.strictCompare(objStatus.Status, constantNames.actionStatus.success)) {
						return response.success.send(ctx, {
							data: {
								statusCode: constantNames.actionStatus.noRecordsFound,
								msg: "SCI's identifier {" + visaUpdate.protocolosci + "} With Visa Status Updated in VFS System",
							},
						});
					} else {
						return response.success.send(ctx, {
							data: {
								statusCode: constantNames.actionStatus.noAction,
								msg: "Request is not processed.Please contact VFS admin",
							},
						});
					}
				}
			}
		} catch (error) {
			return  response.success.send(ctx, {
				data: {
					statusCode: constantNames.actionStatus.error,
					msg: "Updating SCI's identifier {" + visaUpdate.protocolosci + "} Error occured while updating record... Error Details : " + error,
				},
			});
		}
	}
};
module.exports.getBiographicDetails = async function (ctx) {
	const { applicationId, client="qat" } = ctx.params;
	try{
		const biographicDetails = await authenticationRepository.getBiographicDetails({
			applicationId,
			client
		});
		let getDocData=biographicDetails[1];
		let doccArr=[];
		for(let i=0;i<getDocData.length;i++){
			let documentId=getDocData[i].id;
			let applicationAlphId=getDocData[i].applicationAlphId;
			doccArr.push({
				"category": getDocData[i].category,
				"id": getDocData[i].id,
				"filename": getDocData[i].filename,
				"extension": getDocData[i].extension,
				"url": configurationFactory().app_config.api_endpoint + "v1/api/bi/documentdownload/" + client + "/" + documentId + "/" + applicationAlphId
			});
		}
		if(biographicDetails && biographicDetails[0]){
			const formatData=
			{
				"applicationId": biographicDetails[0][0].applicationId,
				"endorsementCode": biographicDetails[0][0].endorsementCode,
				"status": biographicDetails[0][0].status,
				"nationality": biographicDetails[0][0].nationality,
				"visaCategory": biographicDetails[0][0].visaCategory,
				"visaType": biographicDetails[0][0].visaType,
				"visaNumber": biographicDetails[0][0].visaNumber,
				"createdDateTime": biographicDetails[0][0].createdDateTime ? moment(biographicDetails[0][0].createdDateTime).format("YYYY-MM-DD hh:mm:ss") : "NA",
				"isQatarResident": biographicDetails[0][0].isQatarResident,
				"talentVisaType": biographicDetails[0][0].talentVisaType,
				"entrepreneurVisaType": biographicDetails[0][0].entrepreneurVisaType,
				"sponsorship": biographicDetails[0][0].sponsorship,
				"latestJobStatus": biographicDetails[0][0].latestJobStatus,
				"qualification": biographicDetails[0][0].qualification,
				"businessPlanName": biographicDetails[0][0].businessPlanName,
				"businessPlanSector": biographicDetails[0][0].businessPlanSector,
				"estimatedBudget": biographicDetails[0][0].estimatedBudget,
				"businessPlanDescription": biographicDetails[0][0].businessPlanDescription,
				"fundingEntityName": biographicDetails[0][0].fundingEntityName,
				"fundingEntityCountry": biographicDetails[0][0].fundingEntityCountry,
				"interestRate": biographicDetails[0][0].interestRate,
				"passportType": biographicDetails[0][0].passportType,
				"passportNumber": biographicDetails[0][0].passportNumber ? encryption.decrypt(biographicDetails[0][0].passportNumber,configuration.PI_SALT) : "NA",
				"passportIssueDate": biographicDetails[0][0].passportIssueDate ? moment(biographicDetails[0][0].passportIssueDate).format("YYYY-MM-DD") : "NA",
				"passportExpiryDate": biographicDetails[0][0].passportExpiryDate ? moment(biographicDetails[0][0].passportExpiryDate).format("YYYY-MM-DD") : "NA",
				"passportIssuedAt": biographicDetails[0][0].passportIssuedAt,
				"firstName": biographicDetails[0][0].firstName ? encryption.decrypt(biographicDetails[0][0].firstName,configuration.PI_SALT) : "NA",
				"middleName": biographicDetails[0][0].middleName!="NA" ? encryption.decrypt(biographicDetails[0][0].middleName,configuration.PI_SALT) : "NA",
				"lastName": biographicDetails[0][0].lastName!="NA" ? encryption.decrypt(biographicDetails[0][0].lastName,configuration.PI_SALT) : "NA",
				"dob": biographicDetails[0][0].dob ? moment(biographicDetails[0][0].dob).format("YYYY-MM-DD") : "NA",
				"birthCountry": biographicDetails[0][0].birthCountry,
				"gender": biographicDetails[0][0].gender,
				"maritalStatus": biographicDetails[0][0].maritalStatus,
				"profession": biographicDetails[0][0].profession,
				"previousExperience": biographicDetails[0][0].previousExperience,
				"previousOrg": biographicDetails[0][0].previousOrg,
				"addressPreviousOrg": biographicDetails[0][0].addressPreviousOrg,
				"contactPreviousOrg": biographicDetails[0][0].contactPreviousOrg,
				"jobOrg": biographicDetails[0][0].jobOrg,
				"addressJobOrg": biographicDetails[0][0].addressJobOrg,
				"contactJobOrg": biographicDetails[0][0].contactJobOrg,
				"qatarOrg": biographicDetails[0][0].qatarOrg,
				"addressQatarOrg": biographicDetails[0][0].addressQatarOrg,
				"contactQatarOrg": biographicDetails[0][0].contactQatarOrg,
				"sponsorName": biographicDetails[0][0].sponsorName,
				"sponsorAddress": biographicDetails[0][0].sponsorAddress,
				"sponsorContact": biographicDetails[0][0].sponsorContact,
				"companyDetail": biographicDetails[0][0].companyDetail,
				"valueAdd": biographicDetails[0][0].valueAdd,
				"haveInvestment": biographicDetails[0][0].haveInvestment,
				"investmentDetail": biographicDetails[0][0].investmentDetail,
				"opsCost": biographicDetails[0][0].opsCost,
				"fundedBy": biographicDetails[0][0].fundedBy,
				"email": biographicDetails[0][0].email,
				"contact": biographicDetails[0][0].contact,
				"address1": biographicDetails[0][0].address1,
				"address2": biographicDetails[0][0].address2,
				"country": biographicDetails[0][0].country,
				"qatarAddress1": biographicDetails[0][0].qatarAddress1,
				"qatarAddress2": biographicDetails[0][0].qatarAddress2,
				"qatarContactName": biographicDetails[0][0].qatarContactName,
				"qatarContactAddress": biographicDetails[0][0].qatarContactAddress,
				"qatarContactNo": biographicDetails[0][0].qatarContactNo,
				"language": biographicDetails[0][0].language,
				"document": doccArr
			};
			return response.success.send(ctx, { data: formatData });
		}else{
			return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[404].DATA_NOT_FOUND });
		}
	}catch(err){
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[404].DATA_NOT_FOUND, message: err });
	}
};
module.exports.getDocuments = async function (ctx) {
	const { applicationId, client="qat" } = ctx.params;
	let documentId=ctx.params.documentId ? ctx.params.documentId : "";
	try{
		const documentDetails = await authenticationRepository.getDocuments({
			applicationId,
			documentId,
			client
		});
		let docArr=[];
		if(documentDetails && documentDetails[0]){
			if(!documentId){
				for(let i=0;i<documentDetails.length;i++){
					docArr.push({
						"category": documentDetails[i].category,
						"id": documentDetails[i].id,
						"filename": documentDetails[i].filename,
						"file": documentDetails[i].file,
						"extension": documentDetails[i].extension
					});
				}
				return response.success.send(ctx, { data: docArr });
			}else{
				return response.success.send(ctx, { data: documentDetails });
			}
		}else{
			return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[404].DATA_NOT_FOUND });
		}
	}catch(err){
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[404].DATA_NOT_FOUND, message: err });
	}
};
module.exports.rejectApplicationMOI = async function (ctx) {
	//get applicant data
	let applicationIdInp=ctx.params.applicationId ? ctx.params.applicationId : "";
	let comments=ctx.params.comments ? ctx.params.comments : "";
	if(!comments || !applicationIdInp){
		throw new response.error.APIError(statusCode.HttpStatus[406].NOT_ACCEPTABLE);
	}
	let client= "qat";
	let cultureCode= "en-US";
	const getApplicationData= await authenticationRepository.getApplicationDetails({ applicationId: applicationIdInp, client });
	//assignApplicationsToAppraisee
	const {
		employeeId,
		appraiserId,
		applicationAlphId,
		statusId,
		multitenancyId
	} = getApplicationData;
	let getApplicationStatusData= await authenticationRepository.getStatusId({ status: "MOIRejected", client });
	if(getApplicationStatusData[0] && getApplicationStatusData[0].Id==statusId){
		throw new response.error.APIError(statusCode.HttpStatus[409].CONFLICT);
	}
	const assignData = await authenticationRepository.assignApplicationGroupIdToAppraiseeMOI({
		applicantGroupAlphId: [],
		applicationAlphId: applicationAlphId,
		employeeId,
		appraiserId: appraiserId,
		multitenancyId,
		client,
		cultureCode: "en-US"
	});
	if (assignData && commonUtility.strictCompare(assignData, "405")) {
		throw new response.error.APIError(statusCode.HttpStatus[405].METHOD_NOT_ALLOWED);
	}

	if (assignData=="Successfully Assigned") {
		// addComments
		let getApplicationUpdatedData= await authenticationRepository.getStatusId({ status: "MOIRejected", client });
		//assignApplicationsToAppraisee
		let statusId;
		if(getApplicationUpdatedData && getApplicationUpdatedData[0]){
			statusId=getApplicationUpdatedData[0].Id;
		}
		const res = await authenticationRepository.addCommentsMOI({
			checklistMapIds: "",
			applicationAlphId,
			statusId,
			multitenancyId,
			employeeId,
			comments,
			client,
		});
		if (res && commonUtility.strictCompare(res, "401")) {
			throw new response.error.APIError(statusCode.HttpStatus[401].UNAUTHORIZED);
		}
		if (res && commonUtility.strictCompare(res, "405")) {
			throw new response.error.APIError(statusCode.HttpStatus[405].METHOD_NOT_ALLOWED);
		}
		const getStatusName = await applicationRepository.getApplicationStatusAndDate({
			multitenancyId,
			applicationAlphId,
			cultureCode: "en-US",
			client: "qat"
		});

		const getDetails=await applicationRepository.getApplicationInfo({ applicationAlphId, multitenancyId, client });
		if (getStatusName && commonUtility.strictCompare(getStatusName.masterCode, "MOIRejected") && client == "qat") {
			const emailConfiguration = {
				addOns: { to: getDetails.email, cc: getDetails.primaryEmail },
				addOnsTemplateBindingData: {
					Reason: comments,
					WebRefNo: getDetails.webRefNo,
					CurrentDate: moment(commonUtility.getCurrentDate()).format("YYYY-MM-DD"),
					ApplicantName: getDetails.applicantName ? encryption.decrypt(getDetails.applicantName, configuration.PI_SALT) : null
				},
				client,
				multitenancyId,
				cultureCode
			};
			emailConfiguration.template = "BackOffice_Email_Rejected";
			let getCallsArr = [
				commonRepository.getApplicationEvisa({
					applicationAlphId: applicationAlphId,
					cultureCode,
					multitenancyId,
				}, client),
				emailRepository.getEmailTemplateByName(
					"BackOffice_Email_Rejected",
					multitenancyId,
					client,
					cultureCode)
			];
			let getCallsArrResult = await Promise.all(getCallsArr);
			let applicantsArr = getCallsArrResult[0];
			if (applicantsArr.length <= 0) {
				throw new response.error.APIError(statusCode.HttpStatus[404].RECEIPT_DATA_NOT_FOUND);
			}
			let primaryApplicant = applicantsArr[0];
			let emailTempalteObj = getCallsArrResult[1];
			if (applicantsArr && applicantsArr.length && !Object.prototype.hasOwnProperty.call(applicantsArr, "SqlOutput")) {
				let applicationData = applicantsArr[0];
				primaryApplicant.PPNumber = (applicationData.PPNumber ? encryption.decrypt(applicationData.PPNumber, configuration.PI_SALT) : "");
				primaryApplicant.Date=moment(applicationData.TransactionDate).format("YYYY-MM-DD");
				primaryApplicant.TransactionTime=moment(applicationData.TransactionDate).format("HH:mm");
				primaryApplicant.DueDate=moment(new Date(applicationData.TransactionDate.setDate(applicationData.TransactionDate.getDate() + 3))).format("YYYY-MM-DD");
				primaryApplicant.ApplicantName = encryption.decrypt(primaryApplicant.FullName, piSalt);
				primaryApplicant.BalAmount = applicationData.Amount-applicationData.DeductAmount;
			}
			if (emailTempalteObj.attachmentPath) {
				try{
					let pdfBuffer = null;
					let pdfBufferContent = null;
					Object.assign(primaryApplicant, { client, languageCode: emailTempalteObj.languageCode });
					let template = handlebar.compile(emailTempalteObj.attachmentPath);
					handlebar.registerHelper("inc", function (value) {
						return parseInt(value) + 1;
					});
					const result = template(primaryApplicant);
					pdfBufferContent = await commonUtility.generatePDF(result);
					pdfBuffer = pdfBufferContent.toString("base64");
					emailConfiguration.addOns.attachment = [{ "filename": "receipt.pdf", "content": pdfBuffer, "encoding": "base64" }];
				}
				catch(error){
					this.logger.error(error.stack);
					throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);
				}
			}
			if (getDetails && emailConfiguration.template) ctx.call("notification.sendEmail", emailConfiguration);
			return response.success.send(ctx, { data: { status: "rejected", reason: comments } });
		}
	}
};
module.exports.approveApplicationMOI = async function (ctx) {
	//get applicant data
	let client= "qat";
	let applicationIdInp=ctx.meta.$multipart.applicationId ? ctx.meta.$multipart.applicationId : "";
	let visaNumber=ctx.meta.$multipart.visaNumber ? ctx.meta.$multipart.visaNumber : "";
	if(!applicationIdInp){
		throw new response.error.APIError(statusCode.HttpStatus[406].NOT_ACCEPTABLE);
	}
	let comments=ctx.meta.$multipart.comments ? ctx.meta.$multipart.comments : "";
	let cultureCode= "en-US";
	if(!ctx.params){
		throw new response.error.APIError(statusCode.HttpStatus[406].NOT_ACCEPTABLE);
	}
	const visaFile = await commonUtility.getBufferData(ctx.params);
	const getApplicationData= await authenticationRepository.getApplicationDetails({ applicationId: applicationIdInp, client });
	//assignApplicationsToAppraisee
	let {
		employeeId,
		appraiserId,
		applicationAlphId,
		statusId,
		multitenancyId
	} = getApplicationData;
	let getApplicationStatusData= await authenticationRepository.getStatusId({ status: "MOIApproved", client });
	if(getApplicationStatusData[0] && getApplicationStatusData[0].Id==statusId){
		throw new response.error.APIError(statusCode.HttpStatus[409].CONFLICT);
		// return new response.error.APIError(statusCode.HttpStatus[409].CONFLICT);
	}
	// const assignData = await authenticationRepository.assignApplicationGroupIdToAppraiseeMOI({
	// 	applicantGroupAlphId: [],
	// 	applicationAlphId: applicationAlphId,
	// 	employeeId,
	// 	appraiserId: appraiserId,
	// 	multitenancyId,
	// 	client,
	// 	cultureCode: "en-US"
	// });
	// if (assignData && commonUtility.strictCompare(assignData, "405")) {
	// 	throw new response.error.APIError(statusCode.HttpStatus[405].METHOD_NOT_ALLOWED);
	// }

	// if (assignData=="Successfully Assigned") {
	// addComments
	let getApplicationUpdatedData= await authenticationRepository.getStatusId({ status: "MOIApproved", client });
	//assignApplicationsToAppraisee
	// let statusId;
	if(getApplicationUpdatedData && getApplicationUpdatedData[0]){
		statusId=getApplicationUpdatedData[0].Id;
	}
	const res = await authenticationRepository.addCommentsMOI({
		checklistMapIds: "",
		applicationAlphId,
		statusId,
		multitenancyId,
		employeeId,
		comments,
		client,
	});
	if (res && commonUtility.strictCompare(res, "401")) {
		throw new response.error.APIError(statusCode.HttpStatus[401].UNAUTHORIZED);
	}
	if (res && commonUtility.strictCompare(res, "405")) {
		throw new response.error.APIError(statusCode.HttpStatus[405].METHOD_NOT_ALLOWED);
	}
	const getStatusName = await applicationRepository.getApplicationStatusAndDate({
		multitenancyId,
		applicationAlphId,
		cultureCode: "en-US",
		client: "qat"
	});
	const getDetails=await applicationRepository.getApplicationInfo({ applicationAlphId, multitenancyId, client });
	const getSubject=await authenticationRepository.getSubjectToMailAndCC({ masterCode: "Approval_And_Issuance_of_Visa_Application", multitenancyId, client });
	if (getStatusName && commonUtility.strictCompare(getStatusName.masterCode, "MOIApproved") && client == "qat") {
		const emailConfiguration = {
			addOns: { to: getDetails.email, cc: getDetails.primaryEmail, subject: getSubject[0].subject + " (" + visaNumber + ")" },
			addOnsTemplateBindingData: {
				Reason: comments,
				VisaNumber: visaNumber ? visaNumber : null,
				WebRefNo: getDetails.webRefNo,
				CurrentDate: moment(commonUtility.getCurrentDate()).format("YYYY-MM-DD"),
				ApplicantName: getDetails.applicantName ? encryption.decrypt(getDetails.applicantName, configuration.PI_SALT) : null
			},
			client,
			multitenancyId,
			cultureCode
		};
		let fileName,bufferContent;
		if(visaFile && visaFile.buffer){
			fileName=ctx.meta.filename;
			bufferContent= visaFile.toString("base64");
		}
		await applicationRepository.updateVisaDetails({
			multitenancyId,
			applicationAlphId,
			visaNumber,
			comments,
			visaIssueDate: "",
			visaValidFrom: "",
			visaExpiry: "",
			numberEntries: "",
			stayDuration: "",
			employeeId,
			visaxpiryId: "",
			client
		});
		let commentsVisaNumber=comments + ". Visa number/ sponsorship change approval: " + visaNumber;
		await applicationRepository.updateComments({ multitenancyId,applicationAlphId,commentsVisaNumber,client });
		//upload evoa
		let VisaCategoryName="";
		const dataInput= { applicationAlphId: applicationAlphId,multitenancyId: multitenancyId, cultureCode: cultureCode };
		const ApplicationInfo = await commonRepository.getApplicationEvisa(dataInput, client);
		if (ApplicationInfo && ApplicationInfo.length && !Object.prototype.hasOwnProperty.call(ApplicationInfo[0], "SqlOutput")) {
			const applicationData = ApplicationInfo[0];
			applicationData.PPNumber = (applicationData.PPNumber ? encryption.decrypt(applicationData.PPNumber, configuration.PI_SALT) : "");
			let getVisaCategory=await applicationRepository.getVisaCategoryName({ applicationAlphId, multitenancyId }, client);
			if(getVisaCategory[0].masterCode=="TOURIST"){
				VisaCategoryName="Talent";
			}else{
				VisaCategoryName="Entrepreuner";
			}
			//send mail
			emailConfiguration.template = "Approval_And_Issuance_of_Visa_Application";
			emailConfiguration.addOns.attachment = [{ "filename": fileName, "content": bufferContent, "encoding": "base64" }];
		}
		emailConfiguration.template = "Approval_And_Issuance_of_Visa_Application";
		emailConfiguration.addOnsTemplateBindingData.PostalAddress = getDetails.PostalAddress;
		emailConfiguration.addOnsTemplateBindingData.VisaCategoryName = VisaCategoryName?VisaCategoryName:null;
		if (getDetails && emailConfiguration.template) ctx.call("notification.sendEmailSub", emailConfiguration);
	}
	return response.success.send(ctx, { data: { status: "approved", reason: comments } });
	// }
};
module.exports.requestAdditionalDocApplicationMOI = async function (ctx) {
	//get applicant data
	let client= "qat";
	let applicationIdInp=ctx.params.applicationId ? ctx.params.applicationId : "";
	let comments=ctx.params.comments ? ctx.params.comments : "";
	if(!comments || !applicationIdInp){
		throw new response.error.APIError(statusCode.HttpStatus[406].NOT_ACCEPTABLE);
	}
	let cultureCode= "en-US";
	const getApplicationData= await authenticationRepository.getApplicationDetails({ applicationId: applicationIdInp, client });
	//assignApplicationsToAppraisee
	const {
		employeeId,
		appraiserId,
		applicationAlphId,
		statusId,
		multitenancyId
	} = getApplicationData;
	let getApplicationStatusData= await authenticationRepository.getStatusId({ status: "AdditionalDocuments", client });
	if(getApplicationStatusData[0] && getApplicationStatusData[0].Id==statusId){
		throw new response.error.APIError(statusCode.HttpStatus[409].CONFLICT);
	}
	const assignData = await authenticationRepository.assignApplicationGroupIdToAppraiseeMOI({
		applicantGroupAlphId: [],
		applicationAlphId: applicationAlphId,
		employeeId,
		appraiserId: appraiserId,
		multitenancyId,
		client,
		cultureCode: "en-US"
	});
	if (assignData && commonUtility.strictCompare(assignData, "405")) {
		throw new response.error.APIError(statusCode.HttpStatus[405].METHOD_NOT_ALLOWED);
	}

	if (assignData=="Successfully Assigned") {
		// addComments
		let getApplicationUpdatedData= await authenticationRepository.getStatusId({ status: "AdditionalDocuments", client });
		//assignApplicationsToAppraisee
		let statusId;
		if(getApplicationUpdatedData && getApplicationUpdatedData[0]){
			statusId=getApplicationUpdatedData[0].Id;
		}
		const getChecklistMapIds=await authenticationRepository.getMOIAdditionalDocCheckListData(multitenancyId,cultureCode,client);
		const res = await authenticationRepository.addCommentsMOI({
			checklistMapIds: getChecklistMapIds[0].id.toString(),
			applicationAlphId,
			statusId,
			multitenancyId,
			employeeId,
			comments,
			client,
		});
		if (res && commonUtility.strictCompare(res, "401")) {
			throw new response.error.APIError(statusCode.HttpStatus[401].UNAUTHORIZED);
		}
		if (res && commonUtility.strictCompare(res, "405")) {
			throw new response.error.APIError(statusCode.HttpStatus[405].METHOD_NOT_ALLOWED);
		}
		const getStatusName = await applicationRepository.getApplicationStatusAndDate({
			multitenancyId,
			applicationAlphId,
			cultureCode: "en-US",
			client: "qat"
		});

		const getDetails=await applicationRepository.getApplicationInfo({ applicationAlphId, multitenancyId, client });
		const getCheckListData=await applicationRepository.getCheckListData(getChecklistMapIds[0].id.toString(), multitenancyId, cultureCode, client);
		const emailConfiguration = {
			addOns: { to: getDetails.email, cc: getDetails.primaryEmail },
			addOnsTemplateBindingData: {
				Reason: comments,
				checkListItems: getCheckListData ? getCheckListData.map(o => o.description) : null,
				WebRefNo: getDetails.webRefNo,
				CurrentDate: moment(commonUtility.getCurrentDate()).format("YYYY-MM-DD"),
				ApplicantName: getDetails.applicantName ? encryption.decrypt(getDetails.applicantName, configuration.PI_SALT) : null
			},
			client,
			multitenancyId,
			cultureCode
		};
		if (getStatusName && commonUtility.strictCompare(getStatusName.masterCode, "AdditionalDocuments") &&  client == "qat") {
			const token = await authentication.generateTokenForOnline({
				userId: getDetails.userId,
				client: client,
				cultureCode,
				multitenancyId,
				applicationAlphId,
				applicantGroupAlphId: getDetails.applicantGroupAlphId,
				isTravelAgent: getDetails.travelAgentId
			});
			const applicantCultureCode=applicationRepository.getApplicantCultureCode({ applicationAlphId, multitenancyId }, client);
			emailConfiguration.template = "MOI_Email_Additional_Documents";
			emailConfiguration.addOnsTemplateBindingData.link = configuration.angular.rootUrl + `${client}/${applicantCultureCode.languageCode}/user/additional-document?key=${token}`;
			if (getDetails && emailConfiguration.template) ctx.call("notification.sendEmail", emailConfiguration);
		}
		return response.success.send(ctx, { data: { status: "additional_documents_requested", reason: comments } });
	}
};
module.exports.getApplicationsByStatus = async function (ctx) {
	const { masterCode, client, pageNum, pageSize, visaCatg } = ctx.params;
	if (!(masterCode || client)) {
		throw new response.error.APIError(statusCode.HttpStatus[536].REQUIRED_MORE_ARGUMENT);
	}
	const applicationDetails = await authenticationRepository.getApplicationsByStatus({ masterCode, pageNum, pageSize, visaCatg , client });
	if (!applicationDetails || applicationDetails.length== 0) {
		throw new response.error.APIError(statusCode.HttpStatus[220].DATA_NOT_FOUND);
	}
	let application=[];
	applicationDetails.forEach(element => {
		application.push({
			"applicationId": element.applicationId,
			"endorsementCode": element.endorsementCode,
			"status": element.status,
			"nationality": element.nationality,
			"visaCategory": element.visaCategory,
			"visaType": element.visaType,
			"visaNumber": element.visaNumber,
			"createdDateTime": element.createdDateTime ? moment(element.createdDateTime).format("YYYY-MM-DD hh:mm:ss") : "NA",
			"isQatarResident": element.isQatarResident,
			"talentVisaType": element.talentVisaType,
			"entrepreneurVisaType": element.entrepreneurVisaType,
			"sponsorship": element.sponsorship,
			"latestJobStatus": element.latestJobStatus,
			"qualification": element.qualification,
			"businessPlanName": element.businessPlanName,
			"businessPlanSector": element.businessPlanSector,
			"estimatedBudget": element.estimatedBudget,
			"businessPlanDescription": element.businessPlanDescription,
			"fundingEntityName": element.fundingEntityName,
			"fundingEntityCountry": element.fundingEntityCountry,
			"interestRate": element.interestRate,
			"passportType": element.passportType,
			"passportNumber": element.passportNumber ? encryption.decrypt(element.passportNumber,configuration.PI_SALT) : "NA",
			"passportIssueDate": element.passportIssueDate ? moment(element.passportIssueDate).format("YYYY-MM-DD") : "NA",
			"passportExpiryDate": element.passportExpiryDate ? moment(element.passportExpiryDate).format("YYYY-MM-DD") : "NA",
			"passportIssuedAt": element.passportIssuedAt,
			"firstName": element.firstName ? encryption.decrypt(element.firstName,configuration.PI_SALT) : "NA",
			"middleName": element.middleName!="NA" ? encryption.decrypt(element.middleName,configuration.PI_SALT) : "NA",
			"lastName": element.lastName!="NA" ? encryption.decrypt(element.lastName,configuration.PI_SALT) : "NA",
			"dob": element.dob ? moment(element.dob).format("YYYY-MM-DD") : "",
			"birthCountry": element.birthCountry,
			"gender": element.gender,
			"maritalStatus": element.maritalStatus,
			"profession": element.profession,
			"previousExperience": element.previousExperience,
			"previousOrg": element.previousOrg,
			"addressPreviousOrg": element.addressPreviousOrg,
			"contactPreviousOrg": element.contactPreviousOrg,
			"jobOrg": element.jobOrg,
			"addressJobOrg": element.addressJobOrg,
			"contactJobOrg": element.contactJobOrg,
			"qatarOrg": element.qatarOrg,
			"addressQatarOrg": element.addressQatarOrg,
			"contactQatarOrg": element.contactQatarOrg,
			"sponsorName": element.sponsorName,
			"sponsorAddress": element.sponsorAddress,
			"sponsorContact": element.sponsorContact,
			"companyDetail": element.companyDetail,
			"valueAdd": element.valueAdd,
			"haveInvestment": element.haveInvestment,
			"investmentDetail": element.investmentDetail,
			"opsCost": element.opsCost,
			"fundedBy": element.fundedBy,
			"email": element.email,
			"contact": element.contact,
			"address1": element.address1,
			"address2": element.address2,
			"country": element.country,
			"qatarAddress1": element.qatarAddress1,
			"qatarAddress2": element.qatarAddress2,
			"qatarContactName": element.qatarContactName,
			"qatarContactAddress": element.qatarContactAddress,
			"qatarContactNo": element.qatarContactNo,
			"language": element.language,
			"modifiedDateTime": element.modifiedDateTime ? moment(element.modifiedDateTime).format("YYYY-MM-DD HH:mm:ss") : "",
		});
	});
	return response.success.send(ctx, { data: application });
};
