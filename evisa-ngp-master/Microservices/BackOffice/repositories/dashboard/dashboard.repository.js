/**
 * @module DashboardRepository
 * @description Respository for Dashboard
 * @author KenySushant
 */
const sqlProcess = require("./../../database_adapters/mssql/index");
const commonUtility = require("../../utility/common-utility_manager");

module.exports.getDashboard = async (data) => {
	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "employeeId", value: data.employeeId },
		{ key: "cultureCode", value: data.cultureCode },
		{
			key: "fromDate",
			value: commonUtility.checkIfDataExists(data.startDate) ? commonUtility.convertDateInUTC(data.startDate + " 00:00:01.000") : commonUtility.subtractDate(commonUtility.getCurrentDate(null), 3, "M")
		},
		{
			key: "toDate",
			value: commonUtility.checkIfDataExists(data.endDate) ? commonUtility.convertDateInUTC(data.endDate + " 23:59:59.000") : commonUtility.getCurrentDate(null)
		},
	];

	const dashboard = await sqlProcess.executeStoredProcedure(
		"PROC_BackOffice_DashboardGet",
		values,
		data.client
	);

	return commonUtility.extractDataFromSPOutput(dashboard, true);
};
