/**
 * @module MasterRepository
 * @description Master repository
 * @author KenySushant
 */
const { commonUtility } = require("../../utility");
const sqlProcess = require("../../database_adapters/mssql/index");

/**
 * Get Permissions
 *
 * @param {Object} data employeeId, multitenancyId, client
 *
 * @returns {Array} Permissions
 */
module.exports.getMaster = async (data) => {
	const query = `SELECT id, masterCode, description, sequenceNumber, JSON_VALUE(displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'name'
				FROM ${"Mst" + data.masterName} WITH (NOLOCK)
				WHERE multitenancyId =  @multitenancyId AND isActive = 1
				ORDER BY sequenceNumber`;

	const values = [
		{ key: "cultureCode", value: data.cultureCode },
		{ key: "multitenancyId", value: data.multitenancyId },
	];

	const masterData = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractDataFromQueryOutput(masterData);
};

module.exports.getVisaTypesQatar = async (queryData, client) => {
	const query = `BEGIN
			DECLARE @routeId INT
			SELECT @routeId = dbo.GetRouteId(@multitenancyId, CONVERT(VARCHAR(10), @nationalityId), CONVERT(VARCHAR(10), @residencyId), CONVERT(VARCHAR(10), @destinationId))
				BEGIN
					IF (@routeId IS NULL OR @routeId = 0)
						BEGIN
						SELECT 'Invalid Input values' AS SqlOutput
						END
					ELSE
						BEGIN
						SELECT DISTINCT MRT.id routeId,MRT.masterCode route, MVT.id as visaTypeId,JSON_VALUE(MVT.displayName,'$.MultiLingual."' + @cultureCode + '"')  AS visaTypeName,
						JSON_VALUE(MVT.displayName,'$.ToolTip."' + @cultureCode + '"') AS toolTip, MVT.masterCode
						FROM LstRoute MRT WITH (NOLOCK)
						INNER JOIN LstRouteConfig MRC WITH (NOLOCK) ON MRT.id = MRC.routeId
						AND MRT.id = @routeId
						AND MRC.isActive = @isActive
						INNER JOIN LstVisaCategory MVC WITH (NOLOCK) ON MVC.id = MRC.visaCategoryId
						AND MVC.multitenancyId = @multitenancyId
						AND MVC.id = @visaCategoryId
						AND MVC.isActive = @isActive
						INNER JOIN LstVisaType MVT WITH (NOLOCK) ON MVT.id = MRC.visaTypeId
						AND MVT.multitenancyId = @multitenancyId
						AND MVT.isActive = @isActive
						${queryData.isQatarResident ? "where MVT.IsOnshore = @isQatarResident" : ""}
					END
				END
			END`;

	const values = [
		{ key: "nationalityId", value: queryData.nationalityId },
		{ key: "residencyId", value: queryData.residencyId },
		{ key: "visaCategoryId", value: queryData.visaCategoryId },
		{ key: "destinationId", value: queryData.destinationId },
		{ key: "isActive", value: 1 },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "cultureCode", value: queryData.cultureCode },
		{ key: "isQatarResident", value: queryData.isQatarResident ? queryData.isQatarResident : "" },
	];

	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(data);
};
module.exports.visatypeetqat = async (queryData, client) => {
	const query = `SELECT id, masterCode, description, sequenceNumber, JSON_VALUE(displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'name'
				FROM LstVisaType WITH (NOLOCK)
				WHERE multitenancyId =  @multitenancyId AND isActive = 1 and id in(5,6,7,8)
				ORDER BY sequenceNumber`;

	const values = [
		{ key: "cultureCode", value: queryData.cultureCode },
		{ key: "multitenancyId", value: queryData.multitenancyId },
	];

	const masterData = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(masterData);
};
module.exports.getParentChildData = async (queryData, client) => {
	const query = `SELECT DAT.id, DAT.masterCode, DAT.description, DAT.sequenceNumber, JSON_VALUE(DAT.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'displayName'
				   ${queryData.parent
		? "FROM MstParent PAR WITH (NOLOCK) INNER JOIN MstChild DAT ON PAR.id = DAT.parentId"
		: "FROM MstParent DAT WITH (NOLOCK)"
}
				   WHERE DAT.multitenancyId = @multitenancyId AND DAT.IsActive=@isActive ${queryData.whereClause
}
				   ORDER BY sequenceNumber`;

	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "isActive", value: 1 },
		{ key: "cultureCode", value: queryData.cultureCode },
	];

	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.getStatesFromCountryCode = async (queryData, client) => {
	const query = "select id,JSON_VALUE(displayName,'$.MultiLingual.\"' + @cultureCode + '\"') AS 'name'  from lststate where countryid=@countryId and isActive = @isActive ORDER BY sequenceNumber";
	const values = [
		{ key: "isActive", value: 1 },
		{ key: "cultureCode", value: queryData.cultureCode },
		{ key: "countryId", value: queryData.countryId }
	];
	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.getLstMaster = async (data) => {
	const query = `SELECT id, masterCode, description, sequenceNumber ,JSON_VALUE(displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'name' 
				FROM ${"Lst" + data.lstMasterName} WITH (NOLOCK)
				WHERE multitenancyId =  @multitenancyId AND isActive = 1 ${data.inputOptionalParameter
		? ` AND ${data.columnName} = @inputOptionalParameter`
		: ""
}				
				ORDER BY sequenceNumber`;

	const values = [
		{ key: "cultureCode", value: data.cultureCode },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "columnName", value: data.columnName },
		{ key: "inputOptionalParameter", value: data.inputOptionalParameter },
	];

	const masterData = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractDataFromQueryOutput(masterData);
};

module.exports.getLanguage = async (data) => {
	const query = `SELECT MSL.id, MSL.masterCode, MSL.description, MSL.sequenceNumber, JSON_VALUE(MSL.displayName, '$.LanguageCode') AS 'name' 
					FROM MstLanguage MSL WITH (NOLOCK) INNER JOIN LstMultitenancy LSM
					ON MSL.multitenancyId = LSM.id
					WHERE LSM.masterCode = @client AND MSL.isActive = @isActive AND isBackOffice = @isBackOffice
					ORDER BY MSL.sequenceNumber `;

	const values = [
		{ key: "cultureCode", value: data.cultureCode },
		{ key: "client", value: data.client },
		{ key: "isActive", value: 1 },
		{ key: "isBackOffice", value: 1 },
	];

	const masterData = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractDataFromQueryOutput(masterData);
};
module.exports.addLanguage = async (queryData, client) => {
	const query = `SELECT MSL.id, MSL.masterCode, JSON_VALUE(MSL.displayName,'$.MultiLingual."' + @cultureCode + '"') as description, MSL.sequenceNumber,
					MSL.masterCode AS cultureCode,
					JSON_VALUE(MSL.displayName, '$.LanguageCode') AS 'languageCode'
					FROM MstAddLanguage MSL WITH (NOLOCK)
         			INNER JOIN LstMultitenancy LSM ON MSL.multitenancyId = LSM.id
					WHERE LSM.masterCode = @client AND MSL.isActive = @isActive
					ORDER BY sequenceNumber`;

	const values = [
		{ key: "isActive", value: 1 },
		{ key: "isOnline", value: 1 },
		{ key: "cultureCode", value: queryData.cultureCode },
		{ key: "client", value: client },
	];
	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(data);
};
module.exports.getEmployeeRole = async (data) => {
	const query = `SELECT id, masterCode, description, sequenceNumber, JSON_VALUE(displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'name'
				FROM EmpRole WITH (NOLOCK)
				WHERE multitenancyId =  @multitenancyId AND isActive = @isActive
				ORDER BY sequenceNumber`;

	const values = [
		{ key: "cultureCode", value: data.cultureCode },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "isActive", value: 1 },
	];

	const masterData = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractDataFromQueryOutput(masterData);
};

module.exports.getResidency = async (data) => {
	const query = `SELECT NAT.id, JSON_VALUE(NAT.displayName,'$.MultiLingual."' + @cultureCode + '"') AS name
				FROM MstNationality NAT
				WHERE multitenancyId = @multitenancyId AND isActive = @isActive AND isResidency = @isResidency
				ORDER BY sequenceNumber`;

	const values = [
		{ key: "cultureCode", value: data.cultureCode },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "isActive", value: 1 },
		{ key: "isResidency", value: 1 },
	];

	const masterData = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractDataFromQueryOutput(masterData);
};
module.exports.getNationality = async (data) => {
	const query = `SELECT NAT.id, JSON_VALUE(NAT.displayName,'$.MultiLingual."' + @cultureCode + '"') AS name
					FROM MstNationality NAT
					WHERE multitenancyId = @multitenancyId AND isActive = @isActive AND isNationality = @isNationality
					ORDER BY sequenceNumber`;

	const values = [
		{ key: "cultureCode", value: data.cultureCode },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "isActive", value: 1 },
		{ key: "isNationality", value: 1 },
	];

	const masterData = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractDataFromQueryOutput(masterData);
};
module.exports.getNationalityQatar = async (queryData, client) => {
	let query = "";
	if(queryData.isQatarResident=="1" && client=="qat"){
		query = `SELECT NAT.id AS nationalityId, JSON_VALUE(NAT.displayName,'$.MultiLingual."' + @cultureCode + '"') AS nationalityName
		FROM MstNationality NAT
		INNER JOIN LstMultitenancy LSM ON NAT.multitenancyId = LSM.id
		WHERE LSM.masterCode = @client 	AND NAT.masterCode = @client
		ORDER BY NAT.sequenceNumber`;
	}else if(queryData.isQatarResident=="2" && client=="qat"){
		query = `SELECT NAT.id AS nationalityId, JSON_VALUE(NAT.displayName,'$.MultiLingual."' + @cultureCode + '"') AS nationalityName
		FROM MstNationality NAT
		INNER JOIN LstMultitenancy LSM ON NAT.multitenancyId = LSM.id
		WHERE LSM.masterCode = @client AND NAT.isActive = @isActive AND isNationality = @isNationality
		ORDER BY NAT.sequenceNumber`;
	}
	else{
		query = `SELECT NAT.id AS nationalityId, JSON_VALUE(NAT.displayName,'$.MultiLingual."' + @cultureCode + '"') AS nationalityName
		FROM MstNationality NAT
		INNER JOIN LstMultitenancy LSM ON NAT.multitenancyId = LSM.id
		WHERE LSM.masterCode = @client AND NAT.isActive = @isActive
		ORDER BY NAT.sequenceNumber`;
	}

	const values = [
		{ key: "client", value: client },
		{ key: "cultureCode", value: queryData.cultureCode },
		{ key: "isActive", value: 1 },
		{ key: "isNationality", value: 1 },
	];
	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.getOtherNationality = async (data) => {
	const query = `select id,JSON_VALUE(displayName,'$.MultiLingual."'+ @cultureCode +'"') as name  from Mstnationality 
					where othernationality = @otherNationality and isActive = @isActive
					ORDER BY sequenceNumber`;

	const values = [
		{ key: "cultureCode", value: data.cultureCode },
		{ key: "isActive", value: 1 },
		{ key: "otherNationality", value: 1 },
	];

	const masterData = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractDataFromQueryOutput(masterData);
};

module.exports.getVAC = async (data) => {
	const query = `SELECT VAC.id, JSON_VALUE(VAC.displayName,'$.MultiLingual."' + @cultureCode + '"') AS displayName, masterCode, description, sequenceNumber
				   FROM  LstVAC VAC
				   WHERE multitenancyId = @multitenancyId AND isActive = @isActive AND nationalityId = @nationalityId
				   ORDER BY sequenceNumber`;

	const values = [
		{ key: "cultureCode", value: data.cultureCode },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "isActive", value: 1 },
		{ key: "nationalityId", value: data.nationalityId },
	];

	const masterData = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractDataFromQueryOutput(masterData);
};

module.exports.getStatusPostPayment = async (data) => {
	const query = `SELECT LST.id, LST.masterCode, LST.description, LST.sequenceNumber ,JSON_VALUE(LST.displayName, '$.BackOffice."' + @cultureCode + '"') AS 'name'
	FROM ApplicationTabRoleStatusMap MAP WITH (NOLOCK)
	INNER JOIN LstStatus LST WITH (NOLOCK)
	ON LST.id = MAP.statusId
	WHERE multitenancyId =  @multitenancyId AND MAP.isActive = @isActive AND IsAfterPayment = @inputOptionalParameter AND MAP.roleid = @roleId
	ORDER BY sequenceNumber`;

	const values = [
		{ key: "cultureCode", value: data.cultureCode },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "inputOptionalParameter", value: 1 },
		{ key: "isActive", value: 1 },
		{ key: "roleId", value: data.roleId },
	];

	const masterData = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractDataFromQueryOutput(masterData);
};

module.exports.getAllStampingLocation = async (queryData, client) => {
	const query = `SELECT id, masterCode, description, sequenceNumber ,JSON_VALUE(displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'displayName' 
                   FROM lstStampingLocation WITH (NOLOCK)
                   ORDER BY sequenceNumber `;

	const values = [
		{ key: "cultureCode", value: queryData.cultureCode }
	];
	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};

/**
 * Get Visa Category
 * @param {Object} queryData query object
 * @param {String} client  Client name
 * @returns {Array} Visa Categories
 */
module.exports.getVisaCategory = async (queryData, client) => {
	const query = `BEGIN
				    DECLARE @routeId INT
				    SELECT @routeId = dbo.GetRouteId(@multitenancyId, CONVERT(VARCHAR(10), @nationalityId), CONVERT(VARCHAR(10), @residencyId), CONVERT(VARCHAR(10), @destinationId))
				        BEGIN
				            IF (@routeId IS NULL OR @routeId = 0)
				                BEGIN
				                SELECT 'Invalid Input values' AS SqlOutput
				                END
				            ELSE
				                BEGIN
				                SELECT DISTINCT MRT.id AS routeId, MVC.id AS visaCategoryId,MVC.noofDays,
				                JSON_VALUE(MVC.displayName, '$.MultiLingual."' + @cultureCode + '"') AS visaCategoryName,
								JSON_VALUE(MVC.displayName,'$.ToolTip."' + @cultureCode + '"') AS toolTip
				                FROM LstRoute MRT WITH (NOLOCK)
				                INNER JOIN LstRouteConfig MRC WITH (NOLOCK) ON MRT.id = MRC.routeId
				                AND MRT.id = @routeId
				                AND MRC.isActive = @isActive
				                INNER JOIN LstVisaCategory MVC WITH (NOLOCK) ON MVC.id = MRC.visaCategoryId
				                AND MVC.multitenancyId = @multitenancyId
				                AND MVC.isActive = @isActive
				                END
				        END
				    END`;

	const values = [
		{ key: "nationalityId", value: queryData.nationalityId },
		{ key: "residencyId", value: queryData.residencyId },
		{ key: "destinationId", value: queryData.destinationId },
		{ key: "isActive", value: 1 },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "cultureCode", value: queryData.cultureCode },
	];
	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.visacategoryetqat = async (queryData, client) => {
	const query = `SELECT id, masterCode, description, sequenceNumber, JSON_VALUE(displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'name'
				FROM LstVisaCategory WITH (NOLOCK)
				WHERE multitenancyId =  @multitenancyId AND isActive = 1 and id=2
				ORDER BY sequenceNumber`;

	const values = [
		{ key: "cultureCode", value: queryData.cultureCode },
		{ key: "multitenancyId", value: queryData.multitenancyId }
	];
	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(data);
};
/**
 * Get Visa Category
 * @param {Object} queryData query object
 * @param {String} client  Client name
 * @returns {Array} Visa Categories
 */
module.exports.getThaiVisaCategory = async (queryData, client) => {
	const query = `SELECT LVC.masterCode as visaCategoryCode, LVC.id as visaCategoryId, LVC.description as visaCategoryName, LCVC.mastercode as currentVisaCategoryCode
	FROM LstVisaCategoryMapping LVCM
	JOIN LstVisaCategory LVC on LVC.Id = LVCM.newVisaCategoryId
	JOIN LstCurrentVisaCategory LCVC on LCVC.id = LVCM.currentVisaCategoryid where LVCM.isActive = @isActive
	${queryData.currentVisaCategoryId ? "and currentvisacategoryid = @currentVisaCategoryId;" : ";"}`;


	const values = [
		{ key: "currentVisaCategoryId", value: queryData.currentVisaCategoryId },
		{ key: "isActive", value: 1 }
	];
	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(data);
};

/**
 * Get Visa Category
 * @param {Object} queryData query object
 * @param {String} client  Client name
 * @returns {Array} Visa Categories
 */
module.exports.getCurrentVisaSubCategory = async (queryData, client) => {
	const query = `
	SELECT LCSVC.masterCode as visaCategoryCode, LCSVC.id as visaCategoryId, LCSVC.description as visaCategoryName, LCVC.mastercode as currentVisaCategoryCode
		FROM LstCurrentSubVisaCategory LCSVC
		INNER JOIN LstCurrentVisaCategory LCVC on LCVC.id = LCSVC.currentVisaCategoryid where LCSVC.isActive = @isActive
	${queryData.currentVisaCategoryId ? "and currentvisacategoryid = @currentVisaCategoryId;" : ";"}`;


	const values = [
		{ key: "currentVisaCategoryId", value: queryData.currentVisaCategoryId },
		{ key: "isActive", value: 1 }
	];
	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(data);
};

/**
 * Get Current Visa Category
 * @param {Object} queryData query object
 * @param {String} client  Client name
 * @returns {Array} Visa Categories
 */
module.exports.getCurrentVisaCategory = async (queryData, client) => {
	const query = `BEGIN
				    DECLARE @routeId INT
				    SELECT @routeId = dbo.GetRouteId(@multitenancyId, CONVERT(VARCHAR(10), @nationalityId), CONVERT(VARCHAR(10), @residencyId),CONVERT(VARCHAR(10), @destinationId))
				        BEGIN
				            IF (@routeId IS NULL OR @routeId = 0)
				                BEGIN
				                SELECT 'Invalid Input values' AS SqlOutput
				                END
				            ELSE
				                BEGIN
				                SELECT DISTINCT MVC.id AS visaCategoryId,MVC.noofDays,MVC.masterCode,
				                JSON_VALUE(MVC.displayName, '$.MultiLingual."' + @cultureCode + '"') AS visaCategoryName,
								JSON_VALUE(MVC.displayName,'$.ToolTip."' + @cultureCode + '"') AS toolTip
				                FROM LstCurrentVisaCategory MVC 
				                WHERE MVC.isActive = @isActive AND MVC.multitenancyId = @multitenancyId
				                END
				        END
				    END`;

	const values = [
		{ key: "nationalityId", value: queryData.nationalityId },
		{ key: "residencyId", value: queryData.residencyId },
		{ key: "destinationId", value: queryData.destinationId },
		{ key: "isActive", value: 1 },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "cultureCode", value: queryData.cultureCode },
	];
	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(data);
};

/**
 * Get Sub Visa Category
 * @param {Object} queryData query object
 * @param {String} client  Client name
 * @returns {Array} Visa Categories
 */
module.exports.getSubVisaCategory = async (queryData, client) => {
	const query = `BEGIN
				    DECLARE @routeId INT
				    SELECT @routeId = dbo.GetRouteId(@multitenancyId, CONVERT(VARCHAR(10), @nationalityId), CONVERT(VARCHAR(10), @residencyId),CONVERT(VARCHAR(10), @destinationId))
				        BEGIN
				            IF (@routeId IS NULL OR @routeId = 0)
				                BEGIN
				                SELECT 'Invalid Input values' AS SqlOutput
				                END
				            ELSE
				                BEGIN
								SELECT DISTINCT MRT.id AS routeId, MSVC.id AS visaSubCategoryId,MVC.id as VisaCategoryId, MVC.noofDays,MSVC.masterCode,
				                JSON_VALUE(MSVC.displayName, '$.MultiLingual."' + @cultureCode + '"') AS visaSubCategoryName,
								JSON_VALUE(MSVC.displayName,'$.ToolTip."' + @cultureCode + '"') AS toolTip
				                FROM LstRoute MRT WITH (NOLOCK)
				                INNER JOIN LstRouteConfig MRC WITH (NOLOCK) ON MRT.id = MRC.routeId
				                AND MRT.id = @routeId
				                AND MRC.isActive = @isActive
								INNER JOIN LstVisaCategory MVC WITH (NOLOCK) ON MVC.id = MRC.visaCategoryId
								INNER JOIN LstSubVisaCategory MSVC WITH (NOLOCK) ON MSVC.visaCategoryId = MVC.id				                AND MVC.multitenancyId = @multitenancyId
				                AND MSVC.visaCategoryId = @visaCategoryId AND MSVC.currentVisaCategoryId = @currentVisaCategoryId
								AND MSVC.isActive = @isActive and MSVC.currentVisaCategoryId = @currentVisaCategoryId
				                END
				        END
				    END`;

	const values = [
		{ key: "nationalityId", value: queryData.nationalityId },
		{ key: "residencyId", value: queryData.residencyId },
		{ key: "destinationId", value: queryData.destinationId },
		{ key: "visaCategoryId", value: queryData.visaCategoryId },
		{ key: "currentVisaCategoryId", value: queryData.currentVisaCategoryId },
		{ key: "isActive", value: 1 },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "cultureCode", value: queryData.cultureCode },
	];
	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(data);
};

/**
 * Get Visa Types
 * @param {object} queryData // Object
 * @param {String} client Client name
 * @returns {Array} Visa Types
 */
module.exports.getVisaTypes = async (queryData, client) => {
	const query = `BEGIN
				   	DECLARE @routeId INT
				   	SELECT @routeId = dbo.GetRouteId(@multitenancyId, CONVERT(VARCHAR(10), @nationalityId), CONVERT(VARCHAR(10), @residencyId), CONVERT(VARCHAR(10), @destinationId))
				   		BEGIN
				   			IF (@routeId IS NULL OR @routeId = 0)
				   				BEGIN
				   				SELECT 'Invalid Input values' AS SqlOutput
				   				END
				   			ELSE
				   				BEGIN
				   				SELECT DISTINCT MRT.id routeId, MVT.id visaTypeId,JSON_VALUE(MVT.displayName,'$.MultiLingual."' + @cultureCode + '"')  AS visaTypeName,
				   				JSON_VALUE(MVT.displayName,'$.ToolTip."' + @cultureCode + '"') AS toolTip
				   				FROM LstRoute MRT WITH (NOLOCK)
				   				INNER JOIN LstRouteConfig MRC WITH (NOLOCK) ON MRT.id = MRC.routeId
				   				AND MRT.id = @routeId
				   				AND MRC.isActive = @isActive
				   				INNER JOIN LstVisaCategory MVC WITH (NOLOCK) ON MVC.id = MRC.visaCategoryId
				   				AND MVC.id = @visaCategoryId
				   				AND MVC.isActive = @isActive
				   				INNER JOIN LstVisaType MVT WITH (NOLOCK) ON MVT.id = MRC.visaTypeId
				   				AND MVT.isActive = @isActive
				   				END
				   		END
				   END`;

	const values = [
		{ key: "nationalityId", value: queryData.nationalityId },
		{ key: "residencyId", value: queryData.residencyId },
		{ key: "visaCategoryId", value: queryData.visaCategoryId },
		{ key: "destinationId", value: queryData.destinationId },
		{ key: "isActive", value: 1 },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "cultureCode", value: queryData.cultureCode },
	];
	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};


/**
 * Get Sub District
 * @param {object} queryData // Object
 * @param {String} client Client name
 * @returns {Array} Visa Types
 */
module.exports.getSubDistrict = async (queryData, client) => {
	const query = `
				BEGIN
				SELECT DISTINCT LSD.id, LSD.masterCode, LSD.description description, LSD.description name
				FROM LstSubDistrict LSD WITH (NOLOCK)
				INNER JOIN LstDistrict LD WITH (NOLOCK) ON LD.id = LSD.districtId
				where LSD.districtId = @districtId and LSD.isActive = @isActive
				   END`;

	const values = [
		{ key: "districtId", value: queryData.districtId },
		{ key: "isActive", value: 1 },
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "cultureCode", value: queryData.cultureCode }
	];

	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.getDestinationCountries = async (queryData, client) => {
	const query = `SELECT DISTINCT TTO.id, JSON_VALUE(TTO.displayName,'$.MultiLingual."' + @cultureCode + '"') AS name
				   FROM LstRoute RTE
				   INNER JOIN  MstNationality TTO
				   ON RTE.travellingTo = TTO.id
				   WHERE RTE.multitenancyId = @multitenancyId
				   AND TTO.multitenancyId = @multitenancyId`;

	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "cultureCode", value: queryData.cultureCode },
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.getMasters = async (masterType, client) => {
	const query =
		"SELECT name FROM sys.tables WHERE type = 'U' AND name LIKE '' + @tableType + '%'";

	const values = [
		{ key: "tableType", value: masterType === "Masters" ? "Mst" : "Lst" },
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.getMasterData = async (
	multitenancyId,
	masterName,
	client,
	columns,
	whereClause = ""
) => {
	const query = `DECLARE @SqlQuery VARCHAR(MAX)
				SET @SqlQuery = 'SELECT ' + @columns + ' FROM ' + @TableName + ' WHERE multitenancyId = ''' + @multitenancyId + ''' ' + @whereClause + ' '				
				EXEC (@SqlQuery)`;

	const values = [
		{ key: "multitenancyId", value: multitenancyId },
		{ key: "TableName", value: masterName },
		{ key: "columns", value: columns },
		{ key: "whereClause", value: whereClause },

	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.saveMasterData = async (masterName, masterDataObj, client) => {
	delete masterDataObj.id;
	const output = masterName === "LstRouteConfigTax" ? null : "id";
	const queryObj = commonUtility.createInsertStatement(
		masterName,
		masterDataObj,
		"System",
		output
	);
	const data = await sqlProcess.executeQuery(
		queryObj.query,
		queryObj.val,
		client
	);
	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.updateMasterData = async (masterName, masterDataObj, client) => {
	const idKey = (masterName === "LstRouteConfigTax") ? { key: "routeConfigId", value: masterDataObj.routeConfigId } : { key: "id", value: masterDataObj.id };
	const whereObj = [
		{ key: "multitenancyId", value: masterDataObj.multitenancyId },
	];
	whereObj.push(idKey);
	delete masterDataObj.id;
	delete masterDataObj.routeConfigId;
	delete masterDataObj.multitenancyId;
	delete masterDataObj.masterCode;
	const output = masterName === "LstRouteConfigTax" ? null : "id";
	const queryObj = commonUtility.createUpdateStatement(
		masterName,
		masterDataObj,
		"System",
		whereObj,
		output
	);
	const data = await sqlProcess.executeQuery(
		queryObj.query,
		queryObj.val,
		client
	);
	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.getMasterColumns = async (
	multitenancyId,
	masterName,
	client
) => {
	const query = `SELECT COLUMN_NAME, DATA_TYPE, ICOL.IS_NULLABLE, CHARACTER_MAXIMUM_LENGTH,
              SCHEMA_NAME(pk_tab.schema_id) + '.' + pk_tab.name as PRIMARY_TABLE,
              CASE WHEN COLUMN_NAME = IDN.name THEN 1 ELSE 0 END AS IDENTITY_COLUMN
              FROM sys.tables TAB
              INNER JOIN sys.columns COL
              ON COL.object_id = TAB.object_id
              LEFT OUTER JOIN sys.foreign_key_columns FK_COLS
              ON FK_COLS.parent_object_id = TAB.object_id
              AND FK_COLS.parent_column_id = COL.column_id
              LEFT OUTER JOIN sys.tables PK_TAB
              ON PK_TAB.object_id = FK_COLS.referenced_object_id
              INNER JOIN INFORMATION_SCHEMA.COLUMNS ICOL
              ON object_id(ICOL.TABLE_NAME) = TAB.object_id AND COL.name = ICOL.COLUMN_NAME
              LEFT JOIN sys.identity_columns IDN
              ON OBJECT_NAME(IDN.object_id) = @TableName
              WHERE TAB.name = @TableName
              ORDER BY schema_name(tab.schema_id) + '.' + TAB.name,
              COL.column_id`;

	const values = [
		{ key: "multitenancyId", value: multitenancyId },
		{ key: "TableName", value: masterName },
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.saveProductConfig = async (params, client) => {
	const query = `UPDATE ProductConfiguration
					SET keyValue = @keyValue,
					createdBy = @empId,
					createdDateTime = GETDATE(),
					modifiedBy = @empId,
					modifiedDateTime = GETDATE()
					WHERE multitenancyId = @multitenancyId AND keyName = @keyName`;

	const values = [
		{ key: "multitenancyId", value: params.multitenancyId },
		{ key: "keyName", value: params.keyName },
		{ key: "keyValue", value: params.keyValue },
		{ key: "empId", value: params.employeeId },
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractRowsAffectedFromQueryOutput(data);
};

module.exports.getParentsByContentType = async (data) => {
	const query = `SELECT * FROM MstParent
				   WHERE
				   multitenancyId = @multitenancyId AND
				   isActive = 1 AND
				   contentType = @contentType`;

	const values = [
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "contentType", value: data.contentType },
	];

	const output = await sqlProcess.executeQuery(query, values, data.client);
	return commonUtility.extractDataFromQueryOutput(output);
};

module.exports.getMapping = async (queryData, client) => {

	const query = `SELECT ${queryData.isVisaCategory ? "LVC.id" : " MSC.id"}, MSC.masterCode, MSC.description, MSC.sequenceNumber ,JSON_VALUE(MSC.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'displayName' 
                   FROM MstChild MSC 
				   INNER JOIN MstParent MSP on MSC.parentId = MSP.id				   
			   ${queryData.isVisaCategory ? " INNER JOIN LstVisaCategory LVC on MSC.masterCode = LVC.masterCode " : ""}
                   WHERE MSC.multitenancyId =  @multitenancyId AND MSC.isActive = @isActive AND MSP.contentType = @contentType 
                   ORDER BY sequenceNumber
				   `;

	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "isActive", value: 1 },
		{ key: "cultureCode", value: queryData.cultureCode },
		{ key: "contentType", value: queryData.contentType },
	];
	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};

/**
 * Get port of Entry
 * @param {Object} queryData query object
 * @param {String} client  Client name
 * @returns {Array} Visa Categories
 */
module.exports.getPortOfEntry = async (queryData, client) => {
	const query = `SELECT MP.masterCode, MP.id, MP.description, JSON_VALUE(MP.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'displayName' 
	FROM MstPortOfEntry MP
	JOIN MstModeOfTransportation MT on MT.Id = MP.mstTransportationId
    where MT.isActive = @isActive 
	${queryData.modeOfTransportationId ? "and MT.id = @transportationId;" : ";"}`;


	const values = [
		{ key: "transportationId", value: queryData.modeOfTransportationId },
		{ key: "cultureCode", value: queryData.cultureCode },
		{ key: "isActive", value: 1 }
	];
	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(data);
};

/**
 * Get Permitted Before
 * @param {Object} queryData query object
 * @param {String} client  Client name
 * @returns {Array} Visa Categories
 */
module.exports.getPermittedBefore = async (queryData, client) => {
	const query = `SELECT MB.masterCode, MB.id, MB.description, JSON_VALUE(MB.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'displayName' 
	FROM MstBoolean MB 
    where MB.enabledForField=@enabledForFieldId;`;

	const values = [
		{ key: "enabledForFieldId", value: queryData.enabledForFieldId },
		{ key: "cultureCode", value: queryData.cultureCode }
	];
	const data = await sqlProcess.executeQuery(query, values, client);

	return commonUtility.extractDataFromQueryOutput(data);
};

/**
 * Get Stamping Location
 * @param {Object} queryData query object
 * @param {String} client  Client name
 * @returns {Array} Stamping location
 */
module.exports.getStampingLocation = async (queryData, client) => {
	const values = [
		{ key: "Visacategoryid", value: queryData.VisaCategoryId },
		{ key: "immigrationofficeid", value: queryData.ImmigrationofficeId },
		{ key: "cultureCode", value: queryData.cultureCode }
	];
	const data = await sqlProcess.executeStoredProcedure("GetStampingLocation", values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.getList = async (queryData, client) => {
	const query = `SELECT id, masterCode, description, sequenceNumber ,JSON_VALUE(displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'displayName' 
                   FROM ${queryData.tableName} WITH (NOLOCK)
                   WHERE multitenancyId =  @multitenancyId AND isActive = @isActive  ${queryData.inputOptionalParameter
		? ` AND ${queryData.columnName} = @inputOptionalParameter`
		: ""
}
                   ORDER BY sequenceNumber `;

	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "isActive", value: 1 },
		{ key: "cultureCode", value: queryData.cultureCode },
		{ key: "inputOptionalParameter", value: queryData.inputOptionalParameter },
		{ key: "columnName", value: queryData.columnName },
	];
	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.getVisaStatus = async (data) => {

	const query = `SELECT id, JSON_VALUE(displayName, '$.BackOffice."' + @cultureCode + '"') AS 'name'
				   FROM LstStatus WITH (NOLOCK)
				   WHERE multitenancyId = @multitenancyId AND isActive = 1
				   ORDER BY sequenceNumber`;

	const values = [
		{ key: "cultureCode", value: data.cultureCode },
		{ key: "multitenancyId", value: data.multitenancyId },
	];

	const result = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractDataFromQueryOutput(result);
};

module.exports.getZipCodeFromCountryAndStateCode = async (queryData, client) => {
	const query = `select MJ.id as zipCodeId, MJ.zipcode, MJ.countryId, LS.id as stateId, JSON_VALUE(displayName,'$.MultiLingual."' + @cultureCode + '"') as stateName, MJ.jurisdiction

	 	from LstState as LS INNER JOIN MstministryJurisdiction as MJ ON LS.description = MJ.statename
		where LS.countryid=@countryId and LS.isActive = @isActive and LS.id = @stateId and MJ.isActive = @isActive 
    ORDER BY MJ.zipcode `;
	const values = [
		{ key: "isActive", value: 1 },
		{ key: "cultureCode", value: queryData.cultureCode },
		{ key: "countryId", value: queryData.countryId },
		{ key: "stateId", value: queryData.stateId }
	];
	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};

module.exports.getJurisdictionFromCountryStateAndZipCode = async (queryData, client) => {

	const query = `select MJ.jurisdictionid as id, MJ.id as zipCodeId, MJ.zipcode, MJ.countryId, LS.id as stateId, JSON_VALUE(displayName,'$.MultiLingual."' + @cultureCode + '"') as stateName, MJ.jurisdiction as name
	from LstState as LS INNER JOIN MstministryJurisdiction as MJ ON LS.description = MJ.statename
	where LS.countryid=@countryId and LS.isActive = @isActive and LS.id = @stateId and MJ.isActive = @isActive  and  MJ.id = @zipcodeId`;

	const values = [
		{ key: "isActive", value: 1 },
		{ key: "cultureCode", value: queryData.cultureCode },
		{ key: "countryId", value: queryData.countryId },
		{ key: "stateId", value: queryData.stateId },
		{ key: "zipcodeId", value: queryData.zipcodeId }
	];
	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};


module.exports.getJurisdictions = async (client) => {
	const query = "select distinct jurisdictionid as id, jurisdiction as name from mstministryjurisdiction where isActive = @isActive order by jurisdictionid";
	const values = [
		{ key: "isActive", value: 1 },
	];

	const data = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(data);
};
