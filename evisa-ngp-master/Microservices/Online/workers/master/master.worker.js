/**
 * @module MasterWorker
 * @description Master worker
 * @author KenySushant
 */
const { masterRepository, commonRepository } = require("./../../repositories");
const { statusCode, response, commonUtility } = require("./../../utility");
const moment = require("moment");

module.exports.getMaster = async function (ctx) {

	const { multitenancyId, client, cultureCode } = ctx.meta.details.user;
	let requestParams=ctx.params;
	const query = {
		cultureCode,
		multitenancyId,
		tableName: `Mst${requestParams.masterName}`,
		whereClause: ""
	};
	delete requestParams.masterName;
	delete requestParams.client;

	if (!commonUtility.isEmptyObject(requestParams)) {
		Object.keys(requestParams).map((key) => {
			query.whereClause += ` AND ${key} ='${requestParams[key]}'`;
		});
	}
	const masterDetails = await masterRepository.getMaster(query, client);

	if (!masterDetails || !masterDetails.length)
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });

	return response.success.send(ctx, { data: masterDetails });
};

module.exports.getParentChildData = async function (ctx) {
	const { multitenancyId, client, cultureCode } = ctx.meta.details.user;
	let requestParams = ctx.params;
	const query = {
		cultureCode,
		multitenancyId,
		whereClause: "",
		parent: !!requestParams.parentId
	};

	delete requestParams.masterName;
	delete requestParams.client;

	if (!commonUtility.isEmptyObject(requestParams)) {
		Object.keys(ctx.params).map((key) => {
			query.whereClause += ` AND ${key} ='${requestParams[key]}'`;
		});
	}

	const masterDetails = await masterRepository.getParentChildData(query, client);

	if (!masterDetails || !masterDetails.length)
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });

	return response.success.send(ctx, { data: masterDetails });
};

module.exports.getStatesFromCountryCode = async function (ctx) {
	const { client, cultureCode } = ctx.meta.details.user;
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

module.exports.getOtherNationality = async (ctx) => {
	const { cultureCode, client } = ctx.meta.details.user;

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

module.exports.getZipCodesFromCountryAndStateCode = async function (ctx) {
	const { client, cultureCode } = ctx.meta.details.user;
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
	const { client, cultureCode } = ctx.meta.details.user;
	const masterDetails = await masterRepository.getJurisdictionFromCountryStateAndZipCode(
		{
			cultureCode,
			countryId: ctx.params.nationalityId,
			stateId: ctx.params.stateOrProvinceofAddressId,
			zipcodeId: ctx.params.zipcodeIdOfAddress
		},
		client
	);

	if (!masterDetails || !masterDetails.length)
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });

	return response.success.send(ctx, { data: masterDetails });
};

module.exports.getList = async function (ctx) {
	const { multitenancyId, client, cultureCode } = ctx.meta.details.user;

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

module.exports.getAllStampingLocation = async function (ctx) {

	const { client, cultureCode } = ctx.meta.details.user;

	const masterDetails = await masterRepository.getAllStampingLocation({
		cultureCode
	}, client);

	if (!masterDetails || !masterDetails.length)
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });

	return response.success.send(ctx, { data: masterDetails });
};

/**
 * This function get the column name depending upon the table name
 *
 * @param {String} masterName The name of the master
 * @returns {string} Return the column name
 */
const getColumnName = (masterName) => {
	switch (masterName) {
		case "district":
			return "cityId";
		case "subdistrict":
			return "districtId";
		case "state":
			return "countryId";
		case "city":
			return "stateId";
	}
};
module.exports.getCountryCode = async function (ctx) {
	const { cultureCode, client } = ctx.params;

	const query = {
		cultureCode,
		tableName: "MstISDCode",
		whereClause: ""
	};

	const masterData = await masterRepository.getMaster(query, client);

	if (!masterData || !masterData.length)
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });

	return response.success.send(ctx, { data: masterData });
};

module.exports.getVisaTypes = async function (ctx) {
	const { nationalityId, residencyId, visaCategoryId, destinationId } = ctx.params;

	const { multitenancyId, client, cultureCode } = ctx.meta.details.user;

	const visaTypes = await masterRepository.getVisaTypes(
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
	return response.success.send(ctx, { data: visaTypes });
};

module.exports.getVisaTypesQatar = async function (ctx) {
	const { nationalityId, residencyId, visaCategoryId, destinationId, isQatarResident } = ctx.params;

	const { multitenancyId, client, cultureCode } = ctx.meta.details.user;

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

module.exports.getThaiVisaTypes = async function (ctx) {
	const { passport_expiry_date, nationalityId, residencyId, visaCategoryId, destinationId } = ctx.params;

	const { multitenancyId, client, cultureCode } = ctx.meta.details.user;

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
	if(diffDays <= 3) {
		visaTypes = visaTypes.filter((type => (type.masterCode != "EXPRESS" && type.masterCode != "REGULAR")));
	} else if(diffDays > 3 && diffDays <=7) {
		visaTypes = visaTypes.filter((type => type.masterCode != "REGULAR"));
	}
	return response.success.send(ctx, { data: visaTypes });
};

module.exports.getVisaCategories = async function (ctx) {
	const { nationalityId, residencyId, destinationId } = ctx.params;

	const { multitenancyId, client, cultureCode } = ctx.meta.details.user;

	const visaCategories = await masterRepository.getVisaCategory(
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

module.exports.getThaiVisaCategories = async function (ctx) {
	const { currentVisaCategoryId } = ctx.params;
	const { multitenancyId, client, cultureCode } = ctx.meta.details.user;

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


module.exports.getCurrentVisaSubCategories = async function (ctx) {
	const { currentVisaCategoryId } = ctx.params;
	const { multitenancyId, client, cultureCode } = ctx.meta.details.user;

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

module.exports.getApplyingLocation = async function (ctx) {
	const { visaCategoryId, ImmigrationOffice } = ctx.params;
	const { multitenancyId, client, cultureCode } = ctx.meta.details.user;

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


module.exports.getCurrentVisaCategories = async function (ctx) {
	const { nationalityId, residencyId, destinationId } = ctx.params;

	const { multitenancyId, client, cultureCode } = ctx.meta.details.user;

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

module.exports.getSubVisaCategories = async function (ctx) {
	const { visaCategoryId, currentVisaCategoryId, nationalityId, residencyId, destinationId } = ctx.params;

	const { multitenancyId, client, cultureCode } = ctx.meta.details.user;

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

	const { multitenancyId, client, cultureCode } = ctx.meta.details.user;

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

module.exports.getLanguage = async function (ctx) {
	const language = await masterRepository.getLanguage(null, ctx.params.client);

	if (!language) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	return response.success.send(ctx, { data: language });
};

module.exports.addLanguage = async function (ctx) {
	const addlanguage = await masterRepository.addLanguage({ cultureCode: ctx.params.cultureCode }, ctx.params.client);

	if (!addlanguage) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	return response.success.send(ctx, { data: addlanguage });
};

module.exports.getNationality = async function (ctx) {
	const { client, cultureCode } = ctx.params;
	const nationality = await masterRepository.getNationality(
		{
			cultureCode
		},
		client
	);

	if (!nationality) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}
	return response.success.send(ctx, { data: nationality });
};

module.exports.getNationalityQatar = async function (ctx) {
	const isQatarResident = ctx.params.isQatarResident ? ctx.params.isQatarResident : "0";
	const { client, cultureCode } = ctx.meta.details.user;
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
module.exports.getResidency = async function (ctx) {
	const { multitenancyId, client, cultureCode } = ctx.meta.details.user;

	const residency = await masterRepository.getResidency(
		{
			multitenancyId,
			cultureCode
		},
		client
	);

	if (!residency) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	return response.success.send(ctx, { data: residency });
};

module.exports.getClockConfig = async function (ctx) {
	const { client } = ctx.params;

	const productConfigPromise = ["time_standard", "time_timeZone", "client_name"].map((key) =>
		commonRepository.getProductConfig(
			{
				keyName: key
			},
			client
		)
	);

	const [timeStandard, timeZone, clientName] = await Promise.all(productConfigPromise);

	if (timeStandard && timeZone && clientName) {
		return response.success.send(ctx, {
			data: {
				timeStandard: timeStandard.keyValue,
				timeZone: timeZone.keyValue,
				clientName: clientName.keyValue
			}
		});
	}

	return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
};

module.exports.getKeyFlag = async function (ctx) {
	const { client, keyName } = ctx.params;
	const productConfig = await commonRepository.getProductConfig(
		{
			keyName
		},
		client
	);
	if (productConfig) {
		return response.success.send(ctx, { data: productConfig });
	}
	return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
};

module.exports.getDestinationCountries = async function (ctx) {
	const { cultureCode, client, multitenancyId } = ctx.meta.details.user;
	const { residencyId } = ctx.params;

	const destinations = await masterRepository.getDestinationCountries(
		{
			cultureCode,
			multitenancyId,
			residencyId
		},
		client
	);

	if (!destinations || !destinations.length)
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });

	return response.success.send(ctx, { data: destinations });
};

module.exports.getPreDestinationCountries = async function (ctx) {

	const { client, cultureCode, residencyCode } = ctx.params;

	const multitenancyId = await commonRepository.getMultitenancyId(client);

	const destinations = await masterRepository.getDestinationCountries(
		{
			cultureCode,
			multitenancyId,
			residencyCode
		},
		client
	);

	if (!destinations || !destinations.length)
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });

	return response.success.send(ctx, { data: destinations });
};

module.exports.getPreResidency = async function (ctx) {

	const { client, cultureCode } = ctx.params;

	const multitenancyId= await commonRepository.getMultitenancyId( client );

	const residency = await masterRepository.getResidency(
		{
			cultureCode,
			multitenancyId
		},
		client
	);

	if (!residency || !residency.length)
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });

	return response.success.send(ctx, { data: residency });
};

module.exports.getMapping = async function(ctx){
	const { control, durationId, stateId, visaCategoryId, subCategoryId, subCategoryId2 } = ctx.params;
	const { cultureCode, client, multitenancyId } = ctx.meta.details.user;

	let mappingJson = await commonRepository.getProductConfig(
		{
			keyName: "dataJSONMapping"
		},
		client);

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

		if(!commonUtility.isEmptyArray(contentType)){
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
					if(commonUtility.isEmptyArray(contentType)) {
						contentType=null;
					}else{
						contentType=contentType[0];
						if(!subCategoryId2){
							if(contentType && contentType.msg){
								return response.success.send(ctx, { data: contentType.msg });
							}
						}
						contentType = contentType.subCategoryId2Mapping.filter(m => m.subCategoryId2.find(m2 => m2 === subCategoryId2));
						if(commonUtility.isEmptyArray(contentType)) {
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
	console.log(ctx.params);
	const { modeOfTransport } = ctx.params;
	const { cultureCode, client, multitenancyId } = ctx.meta.details.user;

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
	const { cultureCode, client, multitenancyId } = ctx.meta.details.user;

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


