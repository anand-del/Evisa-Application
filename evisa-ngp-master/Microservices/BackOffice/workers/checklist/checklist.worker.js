/**
 * @module ChecklistWorker
 * @description Checklist Worker for Checklist Service
 * @author KenySushant
 */
const { checklistRepository } = require("../../repositories");
const { commonUtility, response, statusCode } = require("./../../utility");
const { configurationFactory } = require("../../factories");
const configuration = configurationFactory().app_config;

module.exports.getChecklist = async function (ctx) {
	const { statusId } = ctx.params;
	const { multitenancyId, cultureCode, client } = ctx.meta.details.employee;

	const checklist = await checklistRepository.getChecklist({
		statusId,
		multitenancyId,
		cultureCode,
		client,
	});
	const checkListData = {
		checkListHeader: configuration.checkListHeader,
		checkList: checklist
	};

	if (!checklist) throw new response.error.APIError(statusCode.HttpStatus[220].DATA_NOT_FOUND);
	return response.success.send(ctx, { data: checkListData });
};

module.exports.createChecklist = async function (ctx) {
	const {
		description,
		statusId
	} = ctx.params;

	const client = ctx.meta.details.employee.client;
	const multitenancyId = ctx.meta.details.employee.multitenancyId;

	const acknowledgement = await checklistRepository.addChecklistItem(multitenancyId, description, statusId, client);

	if (commonUtility.strictCompare(acknowledgement[0].Output, "checklist item already exists")) {
		throw new response.error.APIError(statusCode.HttpStatus[409].DUPLICATE);
	}

	const checkListResponse = {
		data: acknowledgement[0].Output,
		newCheckList: {
			checkListMapId: acknowledgement[0].checklistMapId,
			description: description,
			isActive: true
		}
	};
	return response.success.send(ctx, { data: checkListResponse }); // TODO message should send as per db response
};

module.exports.updateChecklist = async function (ctx) {
	const {
		description,
		statusId,
		isActive,
		checklistMapId
	} = ctx.params;

	const client = ctx.meta.details.employee.client;
	const multitenancyId = ctx.meta.details.employee.multitenancyId;

	const acknowledgement = await checklistRepository.updateChecklistItemByMapId(multitenancyId, checklistMapId, description, statusId, isActive, client);

	if (commonUtility.strictCompare(acknowledgement, "checklist item already exists")) {
		throw new response.error.APIError(statusCode.HttpStatus[409].DUPLICATE);
	}

	return response.success.send(ctx, { data: acknowledgement }); // TODO message should send as per db response
};
