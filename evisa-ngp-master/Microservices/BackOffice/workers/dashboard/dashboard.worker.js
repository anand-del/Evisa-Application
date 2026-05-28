/**
 * @module DashboardWorker
 * @description Dashboard Worker for Dashboard Service
 * @author KenySushant
 */
const { dashboardRepository } = require("./../../repositories");
const { commonUtility, response, statusCode } = require("./../../utility");

module.exports.getDashboard = async function (ctx) {
	if (ctx.meta.details.employee.client) {
		ctx.params.client = ctx.meta.details.employee.client;
	}
	if (ctx.meta.details.employee.employeeId) {
		ctx.params.employeeId = ctx.meta.details.employee.employeeId;
	}
	if (ctx.meta.details.employee.cultureCode) {
		ctx.params.cultureCode = ctx.meta.details.employee.cultureCode;
	}
	if (ctx.meta.details.employee.multitenancyId) {
		ctx.params.multitenancyId = ctx.meta.details.employee.multitenancyId;
	}

	const dashboard = await dashboardRepository.getDashboard(ctx.params);
	if(dashboard && dashboard.length > 0 && commonUtility.checkMessage(dashboard[0], "401")) {
		throw new response.error.APIError( statusCode.HttpStatus[401].UNAUTHORIZED);
	}
	if (dashboard && Number.isInteger(dashboard.length)) {
		return response.success.send(ctx, { data: formatData(dashboard) });
	}
	return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
};

/**
 *
 * @param {Object} dataVal object which is to be formatted
 * @returns {Array} Return formatted array
 */
let formatData = dataVal => {
	let formattedData = [];
	for (let i = 0; i < dataVal.length; i++) {
		if (dataVal[i].length != 0) {
			let arr = dataVal[i];
			let tabObj = {
				type: arr[0].ChartType,
				title: arr[0].title,
				totalCount: 0,
				data: []
			};
			let totalNumber = 0;
			for (let j = 0; j < arr.length; j++) {
				tabObj.data.push([arr[j].label, arr[j].y]);
				totalNumber += arr[j].y;
			}
			tabObj.totalCount = totalNumber;
			formattedData.push(tabObj);
		}
	}
	return formattedData;
};
