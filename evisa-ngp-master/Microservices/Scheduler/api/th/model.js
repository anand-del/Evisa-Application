/**
 * Created by KanchanA on 28-04-2020
 */

const sqlProcess = require( "../../connection" );
const { commonUtility } = require( "../../utility" );

module.exports.getMultitenancyId = async(client) => {
	const query = "SELECT Id FROM LstMultitenancy WHERE masterCode = @masterCode AND isActive = @isActive";

	const values = [
        { key: "masterCode", value: client },
        { key: "isActive", value: 1 }
	];

	const output = await sqlProcess.executeQuery(query, values, client);
	return commonUtility.extractDataFromQueryOutput(output)[0].Id;
};

module.exports.getStatusDetails = async ( status,multitenancyId,client ) => {

	const query = `SELECT id as 'statusId', masterCode as 'name' FROM LstStatus 
            WHERE masterCode =@status AND multitenancyId = @multitenancyId`;

	const response = await sqlProcess.executeQuery( query,[ {
		key:"multitenancyId",
		value:multitenancyId
	},{
		key:"status",
		value:status
	} ],client );

	return commonUtility.extractDataFromQueryOutput( response )
};

module.exports.getDetailsByWebRefNo = async ( webRefNo,multitenancyId,client ) => {

	const query = `SELECT applicationAlphId,applicationNumId,PaymentReceiptRefNumber, PushStatusFlag,
	           isPriority , createdBy FROM TrnApplicationTrack 
            WHERE webRefNo =@webRefNo AND multitenancyId = @multitenancyId`;

	const response = await sqlProcess.executeQuery( query,[ {
		key:"webRefNo",
		value:webRefNo
	},{
		key:"multitenancyId",
		value:multitenancyId
	} ],client );

	return commonUtility.extractDataFromQueryOutput( response )
};

module.exports.updateTrack = async ( updateObj,whereObj,multitenancyId,client ) => {

	const query = `UPDATE TrnApplicationTrack 
            SET statusId =@statusId, PushStatusFlag=@pushStatusFlag, modifiedBy=@modifiedBy, modifiedDateTime=@modifiedDateTime
            WHERE applicationAlphId=@applicationAlphId AND multitenancyId = @multitenancyId`;

	const response = await sqlProcess.executeQuery( query,[ {
		key:"statusId",
		value:updateObj.statusId
	},{
		key:"pushStatusFlag",
		value:updateObj.pushStatusFlag
	},{
		key:"modifiedBy",
		value:updateObj.modifiedBy
	},{
		key:"modifiedDateTime",
		value:updateObj.modifiedDateTime
	},{
		key:"applicationAlphId",
		value:whereObj.applicationAlphId
	},{
		key:"multitenancyId",
		value:multitenancyId
	} ],client );

	return commonUtility.extractDataFromQueryOutput( response )
};

module.exports.updateTrnVisaStatus = async (updateObj,whereObj,multitenancyId,client ) => {

	const query = `UPDATE TrnVisaStatus 
	        SET VisaNumber=@visaNumber, comments=@comments,
	        modifiedBy=@modifiedBy, modifiedDateTime=@modifiedDateTime
            WHERE applicationNumId = @applicationNumId`;

	const response = await sqlProcess.executeQuery( query,[ {
		key:"visaNumber",
		value:updateObj.visaNumber
	},{
		key:"comments",
		value:updateObj.comments
	},{
		key:"modifiedBy",
		value:updateObj.modifiedBy
	},{
		key:"modifiedDateTime",
		value:updateObj.modifiedDateTime
	},{
		key:"applicationNumId",
		value:whereObj.applicationNumId
	},{
		key:"multitenancyId",
		value:multitenancyId
	} ],client );

	return commonUtility.extractDataFromQueryOutput( response )
};


module.exports.insetApplicationHistory = async ( visaStatusObj,multitenancyId,client ) => {

	const query = `INSERT INTO TrnApplicationHistory (applicationNumId, appraiserId,appraiseeId,statusId, screenName,
	comments,createdBy, createdDateTime) VALUES(@applicationNumId, @appraiserId, @appraiseeId, @statusId, @screenName,
	@comments, @createdBy, @createdDateTime )`;

	let values = [ {
		key:"applicationNumId",
		value:visaStatusObj.applicationNumId
	},{
		key:"appraiserId",
		value:visaStatusObj.appraiserId
	},{
		key:"appraiseeId",
		value:visaStatusObj.appraiseeId
	},{
		key:"statusId",
		value:visaStatusObj.statusId
	},{
		key:"screenName",
		value:visaStatusObj.screenName
	},{
		key:"comments",
		value:visaStatusObj.comments
	},{
		key:"createdBy",
		value:visaStatusObj.createdBy
	},{
		key:"createdDateTime",
		value:visaStatusObj.createdDateTime
	},{
		key:"multitenancyId",
		value:multitenancyId
	} ];
	const response = await sqlProcess.executeQuery( query,values,client );
	return commonUtility.extractDataFromQueryOutput( response )
};


module.exports.getFastTrackSeqDetails = async ( multitenancyId,client ) => {

	const query = `SELECT  id,lotSequenceNo, currentSequenceNo FROM TrnFastTrackRefNoSeq WHERE  multitenancyId = @multitenancyId`;

	const response = await sqlProcess.executeQuery( query,[ {
		key:"multitenancyId",
		value:multitenancyId
	} ],client );

	return commonUtility.extractDataFromQueryOutput( response )
};

module.exports.updateFastTrackSeq = async ( updateObj,whereObj,multitenancyId,client ) => {

	const query = `UPDATE TrnFastTrackRefNoSeq 
	        SET lotSequenceNo=@lotSequenceNo, currentSequenceNo=@currentSequenceNo ,
	        modifiedBy=@modifiedBy, modifiedDateTime=@modifiedDateTime
            WHERE id = @id AND multitenancyId = @multitenancyId`;

	const response = await sqlProcess.executeQuery( query,[ {
		key:"lotSequenceNo",
		value:updateObj.lotSequenceNo
	},{
		key:"currentSequenceNo",
		value:updateObj.currentSequenceNo
	},{
		key:"modifiedBy",
		value:updateObj.modifiedBy
	},{
		key:"modifiedDateTime",
		value:updateObj.modifiedDateTime
	},{
		key:"id",
		value:whereObj.id
	},{
		key:"multitenancyId",
		value:multitenancyId
	} ],client );

	return commonUtility.extractDataFromQueryOutput( response )

};