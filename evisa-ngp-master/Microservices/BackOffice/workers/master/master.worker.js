/**
 * @module MasterWorker
 * @description Master worker
 * @author KenySushant
 */
const _ = require("lodash");
const { commonUtility, response, statusCode } = require("./../../utility");
const { APIError } = require("./../../utility/response_manager/error");
const { masterRepository, commonRepository } = require("./../../repositories");
const controlsFactory = require("./../../factories/controls");
const patterns = require("../../regular-expressions");
const fs = require("fs");
const moment = require("moment");

module.exports.getMaster = async function (ctx) {
	const { masterName } = ctx.params;
	const { cultureCode, multitenancyId, client } = ctx.meta.details.employee;

	const masterData = await masterRepository.getMaster({
		cultureCode,
		masterName,
		multitenancyId,
		client,
	});

	if (!commonUtility.checkIfDataExists(masterData))
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
		});

	return response.success.send(ctx, { data: masterData });
};

module.exports.getParentChildData = async function (ctx) {
	const { multitenancyId, client, cultureCode } = ctx.meta.details.employee;
	const query = {
		cultureCode,
		multitenancyId,
		whereClause: "",
		parent: !!ctx.params.parentId,
	};

	delete ctx.params.masterName;
	delete ctx.params.client;

	if (!_.isEmpty(ctx.params)) {
		Object.keys(ctx.params).map((key) => {
			query.whereClause += ` AND ${key} ='${ctx.params[key]}'`;
		});
	}

	const masterDetails = await masterRepository.getParentChildData(
		query,
		client
	);

	if (!masterDetails || !masterDetails.length)
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
		});

	return response.success.send(ctx, { data: masterDetails });
};
module.exports.getNationalityQatar = async function (ctx) {
	const isQatarResident = ctx.params.isQatarResident ? ctx.params.isQatarResident : "0";
	const { client, cultureCode } = ctx.meta.details.employee;
	const nationality = await masterRepository.getNationalityQatar(
		{
			cultureCode,
			isQatarResident
		},
		client
	);

	if (!nationality) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	return response.success.send(ctx, { data: nationality });
};
module.exports.getLanguage = async function (ctx) {
	const { client } = ctx.params;
	const cultureCode = ctx.meta.details
		? ctx.meta.details.employee.cultureCode
		: "en-US";
	const masterName = "language";
	const masterData = await masterRepository.getLanguage({
		cultureCode,
		masterName,
		client,
	});

	if (!commonUtility.checkIfDataExists(masterData))
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
		});

	return response.success.send(ctx, { data: masterData });
};
module.exports.addLanguage = async function (ctx) {
	const addlanguage = await masterRepository.addLanguage({ cultureCode: ctx.params.cultureCode }, ctx.params.client);

	if (!addlanguage) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	return response.success.send(ctx, { data: addlanguage });
};
module.exports.getLstMaster = async function (ctx) {
	const { lstMasterName, inputOptionalParameter } = ctx.params;
	const { cultureCode, multitenancyId, client } = ctx.meta.details.employee;

	//get column name for district and sub district
	const columnName = getColumnName(lstMasterName.toLowerCase());
	const masterData = await masterRepository.getLstMaster({
		cultureCode,
		lstMasterName,
		multitenancyId,
		client,
		inputOptionalParameter,
		columnName,
	});

	if (!commonUtility.checkIfDataExists(masterData))
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
		});

	return response.success.send(ctx, { data: masterData });
};

module.exports.getEmployeeRole = async (ctx) => {
	const { cultureCode, multitenancyId, client } = ctx.meta.details.employee;

	const masterData = await masterRepository.getEmployeeRole({
		cultureCode,
		multitenancyId,
		client,
	});

	if (!commonUtility.checkIfDataExists(masterData))
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
		});

	return response.success.send(ctx, { data: masterData });
};

module.exports.getResidency = async (ctx) => {
	const { cultureCode, multitenancyId, client } = ctx.meta.details.employee;

	const masterData = await masterRepository.getResidency({
		cultureCode,
		multitenancyId,
		client,
	});

	if (!commonUtility.checkIfDataExists(masterData))
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
		});

	return response.success.send(ctx, { data: masterData });
};

module.exports.getVAC = async (ctx) => {
	const { cultureCode, multitenancyId, client } = ctx.meta.details.employee;

	const masterData = await masterRepository.getVAC({
		cultureCode,
		multitenancyId,
		nationalityId: ctx.params.nationalityId,
		client,
	});

	if (!commonUtility.checkIfDataExists(masterData))
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
		});

	return response.success.send(ctx, { data: masterData });
};

module.exports.getNationality = async (ctx) => {
	const { cultureCode, multitenancyId, client } = ctx.meta.details.employee;

	const masterData = await masterRepository.getNationality({
		cultureCode,
		multitenancyId,
		client,
	});

	if (!commonUtility.checkIfDataExists(masterData))
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
		});

	return response.success.send(ctx, { data: masterData });
};

module.exports.getOtherNationality = async (ctx) => {
	const { cultureCode, client } = ctx.meta.details.employee;

	const masterData = await masterRepository.getOtherNationality({
		cultureCode,
		client,
	});

	if (!commonUtility.checkIfDataExists(masterData))
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
		});

	return response.success.send(ctx, { data: masterData });
};

module.exports.getCountryCode = async (ctx) => {
	const { cultureCode, multitenancyId, client } = ctx.meta.details.employee;
	const masterName = "ISDCode";
	const masterData = await masterRepository.getMaster({
		cultureCode,
		masterName,
		multitenancyId,
		client,
	});

	if (!commonUtility.checkIfDataExists(masterData))
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
		});

	return response.success.send(ctx, { data: masterData });
};

module.exports.getStatusPostPayment = async (ctx) => {
	const {
		cultureCode,
		multitenancyId,
		client,
		roleId,
	} = ctx.meta.details.employee;
	const masterData = await masterRepository.getStatusPostPayment({
		cultureCode,
		multitenancyId,
		client,
		roleId,
	});

	if (!commonUtility.checkIfDataExists(masterData))
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
		});

	return response.success.send(ctx, { data: masterData });
};

module.exports.getVisaTypes = async function (ctx) {
	const { nationalityId, residencyId, visaCategoryId, destinationId } = ctx.params;

	const { multitenancyId, client, cultureCode } = ctx.meta.details.employee;

	const visaTypes = await masterRepository.getVisaTypes(
		{
			nationalityId: Number(nationalityId),
			residencyId: Number(residencyId),
			visaCategoryId: Number(visaCategoryId),
			destinationId: destinationId ? Number(destinationId) : null,
			multitenancyId,
			cultureCode,
		},
		client
	);

	if (!visaTypes) {
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
		});
	}
	return response.success.send(ctx, { data: visaTypes });
};
module.exports.visatypeetqat = async function (ctx) {
	const { cultureCode, multitenancyId, client } = ctx.meta.details.employee;

	const masterData = await masterRepository.visatypeetqat({
		cultureCode,
		multitenancyId,
	},client);

	if (!commonUtility.checkIfDataExists(masterData))
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
		});

	return response.success.send(ctx, { data: masterData });
};

module.exports.getVisaTypesQatar = async function (ctx) {
	const { nationalityId, residencyId, visaCategoryId, destinationId, isQatarResident } = ctx.params;

	const { multitenancyId, client, cultureCode } = ctx.meta.details.employee;

	const visaTypes = await masterRepository.getVisaTypesQatar(
		{
			nationalityId: Number(nationalityId),
			residencyId: Number(residencyId),
			visaCategoryId: Number(visaCategoryId),
			destinationId: destinationId ? Number(destinationId) : null,
			multitenancyId,
			cultureCode,
			isQatarResident: isQatarResident ? Number(isQatarResident) : null,
		},
		client
	);

	if (!visaTypes) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}
	return response.success.send(ctx, { data: visaTypes });
};

module.exports.addLanguage = async function (ctx) {
	const addlanguage = await masterRepository.addLanguage({ cultureCode: ctx.params.cultureCode }, ctx.params.client);

	if (!addlanguage) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	return response.success.send(ctx, { data: addlanguage });
};

module.exports.getAllStampingLocation = async function (ctx) {
	const { client, cultureCode } = ctx.meta.details.employee;
	const masterDetails = await masterRepository.getAllStampingLocation({
		cultureCode
	}, client);

	if (!masterDetails || !masterDetails.length)
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });

	return response.success.send(ctx, { data: masterDetails });
};

module.exports.getVisaCategories = async function (ctx) {
	const { nationalityId, residencyId, destinationId } = ctx.params;

	const { multitenancyId, client, cultureCode } = ctx.meta.details.employee;

	const visaCategories = await masterRepository.getVisaCategory(
		{
			nationalityId: Number(nationalityId),
			residencyId: Number(residencyId),
			destinationId: destinationId ? Number(destinationId) : null,
			cultureCode,
			multitenancyId,
		},
		client
	);

	if (!visaCategories) {
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
		});
	}

	return response.success.send(ctx, { data: visaCategories });
};

module.exports.getVisaStatus = async function(ctx) {

	const { multitenancyId, client, cultureCode } = ctx.meta.details.employee;

	const data = await masterRepository.getVisaStatus({
		cultureCode,
		multitenancyId,
		client
	});

	if (!commonUtility.checkIfDataExists(data)) {
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND
		});
	}

	return response.success.send(ctx, { data });
};

module.exports.visacategoryetqat = async function (ctx) {
	const { cultureCode, multitenancyId, client } = ctx.meta.details.employee;

	const masterData = await masterRepository.visacategoryetqat({
		cultureCode,
		multitenancyId,
	},client);

	if (!commonUtility.checkIfDataExists(masterData))
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
		});

	return response.success.send(ctx, { data: masterData });
};
module.exports.getThaiVisaTypes = async function (ctx) {
	const { passport_expiry_date, nationalityId, residencyId, visaCategoryId, destinationId } = ctx.params;

	const { multitenancyId, client, cultureCode } = ctx.meta.details.employee;

	let visaTypes = await masterRepository.getVisaTypes(
		{
			nationalityId: Number(nationalityId),
			residencyId: Number(residencyId),
			visaCategoryId: Number(visaCategoryId),
			destinationId: destinationId ? Number(destinationId) : null,
			multitenancyId,
			cultureCode
		},
		client
	);

	if (!visaTypes) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	const today = moment().format("MM/DD/YYYY");
	const fieldValObj = moment(passport_expiry_date);
	const diffDays = fieldValObj.diff(today, "days");
	if(diffDays <= 1) {
		visaTypes = visaTypes.filter((type => (type.masterCode != "EXPRESS" && type.masterCode != "REGULAR")));
	} else if(diffDays > 1 && diffDays <=5) {
		visaTypes = visaTypes.filter((type => type.masterCode != "REGULAR"));
	}
	return response.success.send(ctx, { data: visaTypes });
};

module.exports.getThaiVisaCategories = async function (ctx) {
	const { currentVisaCategoryId } = ctx.params;
	const { multitenancyId, client, cultureCode } = ctx.meta.details.employee;

	const visaCategories = await masterRepository.getThaiVisaCategory(
		{
			currentVisaCategoryId: Number(currentVisaCategoryId)
		},
		client
	);

	if (!visaCategories) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	return response.success.send(ctx, { data: visaCategories });
};


module.exports.getCurrentVisaCategories = async function (ctx) {
	const { nationalityId, residencyId, destinationId } = ctx.params;

	const { multitenancyId, client, cultureCode } = ctx.meta.details.employee;

	const visaCategories = await masterRepository.getCurrentVisaCategory(
		{
			nationalityId: Number(nationalityId),
			residencyId: Number(residencyId),
			destinationId: destinationId ? Number(destinationId) : null,
			cultureCode,
			multitenancyId
		},
		client
	);

	if (!visaCategories) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	return response.success.send(ctx, { data: visaCategories });
};

module.exports.getCurrentVisaSubCategories= async function (ctx) {
	const { currentVisaCategoryId } = ctx.params;
	const { multitenancyId, client, cultureCode } = ctx.meta.details.employee;

	const visaCategories = await masterRepository.getCurrentVisaSubCategory(
		{
			currentVisaCategoryId: Number(currentVisaCategoryId)
		},
		client
	);

	if (!visaCategories) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	return response.success.send(ctx, { data: visaCategories });
};

module.exports.getSubVisaCategories = async function (ctx) {
	const { visaCategoryId, currentVisaCategoryId, nationalityId, residencyId, destinationId } = ctx.params;

	const { multitenancyId, client, cultureCode } = ctx.meta.details.employee;

	const visaCategories = await masterRepository.getSubVisaCategory(
		{
			visaCategoryId: Number(visaCategoryId),
			currentVisaCategoryId: Number(currentVisaCategoryId),
			nationalityId: Number(nationalityId),
			residencyId: Number(residencyId),
			cultureCode,
			multitenancyId
		},
		client
	);

	if (!visaCategories) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	return response.success.send(ctx, { data: visaCategories });
};


module.exports.getSubDistrict = async function (ctx) {
	const { districtId } = ctx.params;

	const { multitenancyId, client, cultureCode } = ctx.meta.details.employee;

	const subDistrictList = await masterRepository.getSubDistrict(
		{
			districtId: Number(districtId),
			cultureCode,
			multitenancyId
		},
		client
	);

	if (!subDistrictList) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	return response.success.send(ctx, { data: subDistrictList });
};

/**
 *
 * @param {string} masterName master name
 * @returns {string} column name
 */
const getColumnName = (masterName) => {
	switch (masterName) {
		case "district":
			return "cityId";
		case "subdistrict":
			return "districtId";
		case "state":
			return "countryId";
	}
};

module.exports.getDestinationCountries = async function (ctx) {
	const { cultureCode, multitenancyId, client } = ctx.meta.details.employee;

	const destinations = await masterRepository.getDestinationCountries(
		{
			cultureCode,
			multitenancyId,
		},
		client
	);

	if (!destinations || !destinations.length)
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
		});

	return response.success.send(ctx, { data: destinations });
};

module.exports.getMasters = async (ctx) => {
	const { client } = ctx.meta.details.employee;
	const { masterType } = ctx.params;

	const mastersList = await masterRepository.getMasters(masterType, client);

	if (!mastersList || !mastersList.length)
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
		});

	return response.success.send(ctx, { data: mastersList });
};

module.exports.getMasterData = async (ctx) => {
	const { multitenancyId, client, cultureCode } = ctx.meta.details.employee;
	const { masterName } = ctx.params;

	const masterColumns = await masterRepository.getMasterColumns(
		multitenancyId,
		masterName,
		client
	);
	const filteredColumns =
		masterColumns && masterColumns.length > 0
			? masterColumns.filter(
				(e) =>
					!e.COLUMN_NAME.includes("multitenancyId") &&
					!e.COLUMN_NAME.includes("createdBy") &&
					!e.COLUMN_NAME.includes("createdDateTime") &&
					!e.COLUMN_NAME.includes("modifiedBy") &&
					!e.COLUMN_NAME.includes("modifiedDateTime")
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
			masterName
		);
		completeControl.push(control);
	}

	//get master data
	const masterData = await masterRepository.getMasterData(
		multitenancyId,
		masterName,
		client,
		columnsHeader.join(",")
	);

	let responseData = {
		columnsHeader: columnsHeader,
		controls: completeControl,
		data: masterData,
	};
	return response.success.send(ctx, { data: responseData });
};

module.exports.saveMasterData = async (ctx) => {
	const { multitenancyId, client } = ctx.meta.details.employee;
	const { masterName } = ctx.params;
	ctx.params.multitenancyId = multitenancyId;
	delete ctx.params.masterName;

	//format date
	Object.entries(ctx.params).map(([key, value]) => {
		if (
			commonUtility.strictCompare(key.toLowerCase().indexOf("date"), -1) &&
			!new RegExp(patterns.freeTextPattern).test(value)
		) {
			throw new APIError(statusCode.HttpStatus[422].UNPROCESSABLE_ENTITY, {
				message: "There is a pattern mismatch",
			});
		}

		if (key.toLowerCase().indexOf("date") > -1 && value) {
			ctx.params[key] = commonUtility.convertJSONInDate(ctx.params[key]);
		}
	});

	let masterData;
	const identity_column =
		masterName === "LstRouteConfigTax"
			? ctx.params.routeConfigId
			: ctx.params.id;
	if (
		(identity_column &&
			identity_column > 0 &&
			masterName != "LstRouteConfigTax") ||
		(masterName === "LstRouteConfigTax" && ctx.params.operation === "update")
	) {
		delete ctx.params.operation;
		masterData = await masterRepository.updateMasterData(
			masterName,
			ctx.params,
			client
		);
	} else {
		delete ctx.params.operation;
		masterData = await masterRepository.saveMasterData(
			masterName,
			ctx.params,
			client
		);
	}

	const id =
		masterData && masterData.length > 0 && masterData[0].id
			? masterData[0].id
			: "";
	return response.success.send(ctx, {
		data: {
			data: statusCode.HttpStatus[200].ADDED,
			id,
		},
	});
};

module.exports.getProductConfig = async (ctx) => {
	const { multitenancyId, client, cultureCode } = ctx.meta.details.employee;

	let data = await commonRepository.getProductConfig(
		multitenancyId,
		ctx.params.keyName?ctx.params.keyName:null,
		client
	);

	if (!data) {
		throw new response.error.APIError(
			statusCode.HttpStatus[404].DATA_NOT_FOUND
		);
	}
	if (
		ctx.params.keyName &&
    commonUtility.strictCompare(data.valueDataType.toLowerCase(), "file") &&
    ctx.params.isDownloaded
	) {
		return response.success.send(ctx, {
			data: data.keyValue,
			responseType: "application/json",
		});
	}
	const configurations = {
		controls: [],
		data: [],
		columnHeaders: []
	};

	for (let i = 0; i < data.length; i++) {
		// Get rendering control object
		let completeControl = [];
		let columnsHeader = [];

		for (const property in data[i]) {
			let val = {
				COLUMN_NAME: property,
				IS_NULLABLE: commonUtility.strictCompare(property, "keyValue")
					? "YES"
					: "NO",
				IDENTITY_COLUMN: false,
				PRIMARY_TABLE: null,
				fileName: data[i].keyName,
				DATA_TYPE: commonUtility.strictCompare(property, "keyName")
					? "VARCHAR"
					: data[i].valueDataType,
			};

			if (!commonUtility.strictCompare(property, "valueDataType")) {
				columnsHeader.push(property);
				const control = await controlsFactory.createControl(val, {
					cultureCode,
					multitenancyId,
					client,
				});
				completeControl.push(control);
			}
		}

		let valueDataType = data[i].valueDataType;

		if (commonUtility.strictCompare(valueDataType, "file")) {
			data[i].keyValue = "";
		}

		delete data[i].valueDataType;

		configurations.data.push(data[i]);
		configurations.columnHeaders = columnsHeader;
		configurations.controls.push({
			controlName: data[i].keyName,
			formControls: completeControl
		});
	}

	return response.success.send(ctx, { data: configurations });
};

module.exports.updateProductConfig = async (ctx) => {
	const { multitenancyId, client, employeeId } = ctx.meta.details.employee;

	let masterData = await masterRepository.saveProductConfig(
		{ ...ctx.params, multitenancyId, employeeId },
		client
	);
	if (!commonUtility.strictCompare(masterData, "1"))
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[424].OPERATION_FAILED,
		});
	return response.success.send(ctx, {
		data: {
			data: statusCode.HttpStatus[200].ADDED,
		},
	});
};

module.exports.uploadFileConfig = async function (ctx) {
	const fileContent = await commonUtility.getBufferData(ctx.params);

	let keyName = ctx.meta.$multipart.keyName;
	await commonUtility.writeFileFromBuffer(fileContent, keyName);

	if (
		!commonUtility.strictCompare(ctx.meta.mimetype, "text/plain") &&
		!commonUtility.strictCompare(ctx.meta.mimetype, "application/json")
	) {
		throw new response.error.APIError(statusCode.HttpStatus[400].BAD_REQUEST);
	}
	let val = await fs.promises.readFile(keyName, "utf-8");

	await fs.promises.unlink(keyName);

	const { multitenancyId, client, employeeId } = ctx.meta.details.employee;

	let masterData = await masterRepository.saveProductConfig(
		{
			keyValue: val,
			keyName,
			valueDataType: "file",
			multitenancyId,
			employeeId,
		},
		client
	);
	if (!commonUtility.strictCompare(masterData, "1"))
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[424].OPERATION_FAILED,
		});
	return response.success.send(ctx, {
		data: {
			data: statusCode.HttpStatus[200].ADDED,
		},
	});
};

module.exports.getRouteConfig = async (ctx) => {
	const { multitenancyId, client, cultureCode } = ctx.meta.details.employee;
	const { routeType } = ctx.params;

	const masterColumns = await masterRepository.getMasterColumns(
		multitenancyId,
		routeType,
		client
	);
	const filteredColumns =
		masterColumns && masterColumns.length > 0
			? masterColumns.filter(
				(e) =>
					!e.COLUMN_NAME.includes("multitenancyId") &&
					!e.COLUMN_NAME.includes("createdBy") &&
					!e.COLUMN_NAME.includes("createdDateTime") &&
					!e.COLUMN_NAME.includes("modifiedBy") &&
					!e.COLUMN_NAME.includes("modifiedDateTime") &&
					!e.COLUMN_NAME.includes("routeConfigId")
			)
			: [];
	//get rendering control object
	let completeControl = [];
	let columnsHeader = [];

	for (let i = 0; i < filteredColumns.length; i++) {
		columnsHeader.push(filteredColumns[i].COLUMN_NAME);
		filteredColumns[i].PRIMARY_TABLE =
			commonUtility.strictCompare(routeType, "LstRoute") &&
				["nationalityId", "residencyId", "travellingTo"].indexOf(
					filteredColumns[i].COLUMN_NAME
				) > -1
				? "MstNationality"
				: filteredColumns[i].PRIMARY_TABLE;
		const control = await controlsFactory.createControl(
			filteredColumns[i],
			{
				cultureCode,
				multitenancyId,
				client,
			},
			routeType
		);
		completeControl.push(control);
	}

	//get master data
	const masterData = await masterRepository.getMasterData(
		multitenancyId,
		routeType,
		client,
		columnsHeader.join(",")
	);

	let responseData = {
		columnsHeader: columnsHeader,
		controls: completeControl,
		data: masterData,
	};
	return response.success.send(ctx, { data: responseData });
};

module.exports.getMapping = async function(ctx){
	const { control, durationId, stateId, visaCategoryId, subCategoryId, subCategoryId2 } = ctx.params;
	const { cultureCode, client, multitenancyId } = ctx.meta.details.employee;

	let mappingJson = await commonRepository.getProductConfig(multitenancyId,"dataJSONMapping",client);

	if (!mappingJson) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	let mapper =  JSON.parse(mappingJson.keyValue).mapping.filter(m => m.durationIdArr.find(m2 => m2 === durationId) && m.stateIdArr.find(m2 => m2 === stateId));
	mapper = mapper && mapper.length > 0 ? mapper[0] : null;
	if(!mapper){
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}
	let contentType = null;
	let isVisaCategory=true;
	if(visaCategoryId && commonUtility.strictCompare(control, "otherCategory")) {
		contentType = mapper.categoryIdMapping.filter(m => m.visaCategoryId.find(m2 => m2 === visaCategoryId));
		if(commonUtility.isEmptyArray(contentType)){
			contentType=contentType[0];
			if(!contentType) {
				contentType=null;
			}else{
				if(!subCategoryId){
					if(contentType && contentType.msg){
						return response.success.send(ctx, { data: contentType.msg });
					}
					contentType=contentType[control];
				}else{
					contentType = contentType.subCategoryIdMapping.filter(m => m.subCategoryId.find(m2 => m2 === subCategoryId));
					if(!commonUtility.isEmptyArray(contentType)) {
						contentType=null;
					}else{
						contentType=contentType[0];
						if(!subCategoryId2){
							if(contentType && contentType.msg){
								return response.success.send(ctx, { data: contentType.msg });
							}
						}
						contentType = contentType.subCategoryId2Mapping.filter(m => m.subCategoryId2.find(m2 => m2 === subCategoryId2));
						if(!commonUtility.isEmptyArray(contentType)) {
							contentType=null;
						}else{
							contentType=contentType[0];
							return response.success.send(ctx, { data: contentType.msg });
						}

					}
				}
			}
		}else{
			if(subCategoryId){
				contentType=null;
			}else{
				contentType=contentType.msg;
			}
		}
		isVisaCategory=false;
	} else {
		contentType = mapper[control];
	}

	let masterData=[];
	if(contentType){
		masterData = await masterRepository.getMapping({
			cultureCode,
			multitenancyId,
			contentType,
			isVisaCategory
		},
		client);
	}

	if (!masterData) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}
	return response.success.send(ctx, { data: masterData });
};

module.exports.getPortOfEntry = async function (ctx) {
	const { modeOfTransport } = ctx.params;
	const { multitenancyId, client, cultureCode } = ctx.meta.details.employee;

	const entryList = await masterRepository.getPortOfEntry(
		{
			modeOfTransportationId: Number(modeOfTransport),
			cultureCode,
			multitenancyId
		},
		client
	);

	if (!entryList) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	return response.success.send(ctx, { data: entryList });
};

module.exports.getPermittedBefore = async function (ctx) {
	const { enabledForField } = ctx.params;
	const { cultureCode, client, multitenancyId } = ctx.meta.details.employee;

	const entryList = await masterRepository.getPermittedBefore(
		{
			enabledForFieldId: Number(enabledForField),
			cultureCode,
			multitenancyId
		},
		client
	);

	if (!entryList) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	return response.success.send(ctx, { data: entryList });
};

module.exports.getApplyingLocation = async function (ctx) {
	const { visaCategoryId, ImmigrationOffice } = ctx.params;
	const { multitenancyId, client, cultureCode } = ctx.meta.details.employee;

	const ApplyingLocation = await masterRepository.getStampingLocation(
		{
			VisaCategoryId: visaCategoryId,
			ImmigrationofficeId: ImmigrationOffice,
			cultureCode: cultureCode
		},

		client
	);

	if (!ApplyingLocation) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	return response.success.send(ctx, { data: ApplyingLocation });
};

module.exports.getStatesFromCountryCode = async function (ctx) {
	const { client, cultureCode } = ctx.meta.details.employee;
	const masterDetails = await masterRepository.getStatesFromCountryCode(
		{
			cultureCode,
			countryId: ctx.params.nationalityId
		},
		client
	);

	if (!masterDetails || !masterDetails.length)
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });

	return response.success.send(ctx, { data: masterDetails });
};

module.exports.getList = async function (ctx) {
	const { multitenancyId, client, cultureCode } = ctx.meta.details.employee;

	let listName = ctx.params.listName;

	const masterDetails = await masterRepository.getList(
		{
			cultureCode,
			multitenancyId,
			tableName: `Lst${listName}`,
			inputOptionalParameter: ctx.params.inputOptionalParameter,
			columnName: getColumnName(listName.toLowerCase())
		},
		client
	);

	if (!masterDetails || !masterDetails.length)
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });

	return response.success.send(ctx, { data: masterDetails });
};

module.exports.getZipCodesFromCountryAndStateCode = async function (ctx) {
	const { client, cultureCode } = ctx.meta.details.employee;
	const masterDetails = await masterRepository.getZipCodeFromCountryAndStateCode(
		{
			cultureCode,
			countryId: ctx.params.nationalityId,
			stateId: ctx.params.stateOrProvinceofAddressId
		},
		client
	);

	if (!masterDetails || !masterDetails.length)
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });

	return response.success.send(ctx, { data: masterDetails });
};

module.exports.getJurisdictionFromCountryStateAndZipCode = async function (ctx) {
	const { client, cultureCode } = ctx.meta.details.employee;
	let masterDetails = [];
	if(!Object.keys(ctx.params).length > 0){
		masterDetails = await masterRepository.getJurisdictions(
			client
		);
	}else{
		masterDetails = await masterRepository.getJurisdictionFromCountryStateAndZipCode(
			{
				cultureCode,
				countryId: ctx.params.nationalityId,
				stateId: ctx.params.stateOrProvinceofAddressId,
				zipcodeId: ctx.params.zipcodeIdOfAddress
			},
			client
		);
	}
	if (!masterDetails || !masterDetails.length)
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });

	return response.success.send(ctx, { data: masterDetails });
};

