/**
 * @module ChecklistRepository
 * @description Respository for Checklist
 * @author KenySushant
 */
const sqlProcess = require("../../database_adapters/mssql/index");
const { commonUtility } = require("./../../utility");

/**
 * Return checklist
 *
 * @param {Number} data statusId, multitenancyId, cultureCode, client
 * @param {String} client Client name
 * @returns {Array} Checklist
 */
module.exports.getChecklist = async (data) => {
	const query = `SELECT MST.id, JSON_VALUE(MST.displayName, '$.BackOffice."' + @cultureCode + '"') AS 'statusName', 
				SCL.id, JSON_VALUE(SCL.displayName, '$.MultiLingual."' + @cultureCode + '"') AS 'description', SCL.isActive, SCM.id AS checkListMapId
				FROM LstStatusCheckListMap SCM WITH (NOLOCK)
				INNER JOIN LstStatus MST WITH (NOLOCK) ON MST.id = SCM.statusId
				INNER JOIN LstStatusCheckList SCL WITH (NOLOCK) ON SCL.id = SCM.checkListId
				WHERE MST.id = @statusId AND MST.multitenancyId = @multitenancyId`;

	const values = [
		{ key: "statusId", value: data.statusId },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "cultureCode", value: data.cultureCode }
	];

	const details = await sqlProcess.executeQuery(query, values, data.client);

	return commonUtility.extractDataFromSPOutput(details);
};

/**
 * Add checklist item
 *
 * @param {Number} multiTenancyId multiTenancyId
 * @param {Number} description Checklist item's descripiton
 * @param {String} statusId StatusID of Checklist
 * @param {String} client Client name
 * @returns {String} Acknowledgement
 */
module.exports.addChecklistItem = async (multiTenancyId, description, statusId, client) => {
	const query = `IF EXISTS (SELECT 1 AS SqlOutput
					FROM LstStatusCheckList SCL INNER JOIN LstStatusCheckListMap SCM
					ON SCL.id = SCM.checkListId
					WHERE SCL.description = @comment AND SCM.statusId = @statusId
					)
		 		BEGIN
			 		SELECT 'Checklist item already exists' AS Output;
		 		END
	 			ELSE
		 		BEGIN
			 		DECLARE @NewGeneratedId TABLE (id INT)
			 		DECLARE @id INT
			 		DECLARE @SequenceNumber INT = (SELECT (MAX(SequenceNumber) + 1) FROM LstStatusCheckList WHERE multitenancyId = @multitenancyId)
			 		INSERT INTO LstStatusCheckList (multitenancyId, description, displayName, sequenceNumber, isActive, createdBy, createdDateTime, modifiedBy, modifiedDateTime)
			 		OUTPUT inserted.id
			 		INTO @NewGeneratedId
			 		VALUES (@multiTenancyId, @comment, '', 1, 1, @createdBy, GETDATE(), @createdBy, GETDATE())
					 SELECT @id = id FROM @NewGeneratedId
					 DELETE FROM @NewGeneratedId
			 		SELECT @SequenceNumber  = (MAX(SequenceNumber) + 1) FROM LstStatusCheckListMap WHERE multitenancyId = @multitenancyId AND statusId = @statusId
					 INSERT INTO LstStatusCheckListMap ( multitenancyId, statusId, checkListId, sequenceNumber, isActive,createdBy, createdDateTime, modifiedBy, modifiedDateTime)
					 OUTPUT inserted.id
					 INTO @NewGeneratedId
			 		VALUES (@multiTenancyId, @statusId, @id, @SequenceNumber, 1, @createdBy, GETDATE(), @createdBy, GETDATE() )
					 SELECT 'Checklist item added' AS Output, id AS 'checklistMapId'
					 FROM @NewGeneratedId;
		 		END`;

	const values = [
		{ key: "comment", value: description },
		{ key: "statusId", value: statusId },
		{ key: "createdBy", value: "System" },
		{ key: "multiTenancyId", value: multiTenancyId }
	];

	const acknowledgement = await sqlProcess.executeQuery(query, values, client);

	if (acknowledgement && acknowledgement.recordset && acknowledgement.recordset.length) {
		return commonUtility.extractDataFromSPOutput(acknowledgement);
	}

	return null;
};

/**
 * Edit checklist item
 *
 * @param {Number} multitenancyId multiTenancyId
 * @param {String} checkListMapId Checklist Map ID
 * @param {Number} description Checklist item's descripiton
 * @param {String} statusId StatusID of Checklist
 * @param {Number} isActive Activate/De-activate flag
 * @param {String} client Client name
 * @returns {String} Acknowledgement
 */
module.exports.updateChecklistItemByMapId = async (multitenancyId, checkListMapId, description, statusId, isActive, client) => {
	const query = `BEGIN
					IF EXISTS (SELECT 1 AS SqlOutput
			   		FROM LstStatusCheckList SCL INNER JOIN LstStatusCheckListMap SCM
			   		ON SCL.id = SCM.checkListId
			   		WHERE SCM.id <> @checkListMapId AND SCL.description = @comment AND SCM.statusId = @statusId AND SCL.multitenancyId = @multitenancyId AND SCM.multitenancyId = @multitenancyId
			  		)
				BEGIN
					SELECT 'Checklist item already exists' AS Output;
				END
				ELSE
				BEGIN
					DECLARE @CheckListId INT = (SELECT checkListId FROM LstStatusCheckListMap WHERE id = @checkListMapId AND multitenancyId = @multiTenancyId)
					UPDATE LstStatusCheckListMap SET isActive = @isActive WHERE id = @checkListMapId AND multitenancyId = @multiTenancyId;
					UPDATE LstStatusCheckList SET description = @comment, isActive = @isActive WHERE id = @CheckListId AND multitenancyId = @multiTenancyId;
					SELECT 'Checklist item updated successfully' As SqlOutput;
				END
			END`;

	const values = [
		{ key: "comment", value: description },
		{ key: "statusId", value: statusId },
		{ key: "checkListMapId", value: checkListMapId },
		{ key: "isActive", value: isActive },
		{ key: "multiTenancyId", value: multitenancyId }
	];

	const acknowledgement = await sqlProcess.executeQuery(query, values, client);

	if (acknowledgement && acknowledgement.recordset && acknowledgement.recordset.length) {
		return acknowledgement.recordset[0].SqlOutput;
	}

	return null;
};
