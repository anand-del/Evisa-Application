/**
 * @module SSORepository
 * @description SSO repository
 * @author Kanchan
 */
const {  commonUtility } = require("./../../utility");
const sqlProcess = require("../../database_adapters/mssql/index");

/**
 * This function calls the query to fetch the tenanat list againt the employee id
 * @param {Object} data Contains data which needs to passed as query params
 * @return {Object} Returns tenant list
 */
module.exports.getTenantList = async(data)=>{

	const query = `SELECT MIS.id,  JSON_VALUE(MIS.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'displayName' , MIS.masterCode as client
					FROM EmpMaster EMP
					INNER JOIN EmpMissionMap MAP ON EMP.empId = MAP.ssoEmpId
					INNER JOIN LstMissionList MIS ON MIS.id = MAP.missionId
					WHERE EMP.empid = @employeeId`;

	const values = [
		{ key: "employeeId", value: data.employeeId },
		{ key: "cultureCode", value: data.cultureCode },
		{ key: "client", value: data.client },
	];

	const employeeDetails = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractDataFromQueryOutput(employeeDetails);
};
