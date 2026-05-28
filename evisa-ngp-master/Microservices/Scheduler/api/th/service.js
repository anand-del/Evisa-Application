/**
 * Created by KanchanA on 28-04-2020
 */

'use strict';

const model = require( './model' );
const commonModels = require("../../commonModels");
const constsnts = require( './constants' );

const { commonUtility, logger } = require( "../../utility" );

module.exports.updateEVOAStatus = async ( req,res ) => {
	try {
		logger.info("update EVO status API called:"+JSON.stringify(req.body));		
		if ( ! req.headers || ! req.headers[ 'authorization' ] ) {
			logger.error('Unauthorized');
			res.send( 'Unauthorized' );
		}

		let isAuthenticated = true;
		const encoded = req.headers.authorization.split( ' ' )[ 1 ];
		const decoded = commonUtility.getDecodedValue( encoded );
		const userName = decoded.split( ':' )[ 0 ];
		const password = decoded.split( ':' )[ 1 ];
		if ( userName !== commonUtility.getDecodedValue( constsnts.MOFA.key_apiUsername ) ) {
			isAuthenticated = false;
			logger.error('Incorrect User');
			res.send( 'Incorrect User' );
		}

		if ( password !== commonUtility.getDecodedValue( constsnts.MOFA.key_apiPassoword ) ) {
			isAuthenticated = false;
			logger.error('Incorrect Password');
			res.send( 'Incorrect Password' );
		}
		if ( ! req.body ) {
			isAuthenticated = false;
			logger.error('Incorrect data');
			res.send( 'Incorrect data' );
		}

		if ( isAuthenticated ) {
			let multitenancyId = await commonModels.getMultitenancyId( constsnts.CLIENT );
			let response = await updateVisaStatusInDB( req.body,multitenancyId,constsnts.CLIENT );
			logger.info('EVOA status updated successfully '+JSON.stringify(response));
			res.send( response );
		}
	} catch ( error ) {
		logger.error('Error occurred while updating: '+ JSON.stringify(error));
		res.send( {
			Status:constsnts.MOFA.ACTION_STATUS.exception,
			Message:'Error occurred while updating',
			exception:error
		} );
	}

};


let updateVisaStatusInDB = async ( requestBody,multitenancyId,client ) => {
	let objStatus = {};
	try {
		//get visa approved status
		let status = ( requestBody.APPROVE_STATUS === 'A'?'EVOAApproved':'EVOANONapproved' );
                logger.info("Get Approved status"+JSON.stringify(requestBody));
logger.info('Status:'+status);
		let getArrCall = [ model.getStatusDetails( status,multitenancyId,client ),model.getDetailsByWebRefNo( requestBody.TOKEN,multitenancyId,client ) ];

		let getArrResult = await Promise.all( getArrCall );

		let statusDBResult = getArrResult[ 0 ][ 0 ];
		let objTrnVisaStatus = getArrResult[ 1 ][ 0 ];

		if ( objTrnVisaStatus ) {

			await model.updateTrack( {
					statusId:statusDBResult.statusId,
					pushStatusFlag:objTrnVisaStatus.PaymentReceiptRefNumber?1:0,modifiedBy:objTrnVisaStatus.createdBy,
					modifiedDateTime:commonUtility.getCurrentDate( undefined )
				},
				{ applicationAlphId:objTrnVisaStatus.applicationAlphId },multitenancyId,client );
			objStatus.ApplicationAlphId = objTrnVisaStatus.applicationAlphId;
			
			//update transaction visa status
			await model.updateTrnVisaStatus( {
				visaNumber:requestBody.TM6NO,
				comments:requestBody.REASON,				
				modifiedBy:objTrnVisaStatus.createdBy,
				modifiedDateTime:commonUtility.getCurrentDate( undefined )
			},{ applicationNumId:objTrnVisaStatus.applicationNumId },multitenancyId,client );

			//insert in application history
			await model.insetApplicationHistory( {
				applicationNumId:objTrnVisaStatus.applicationNumId,
				appraiserId:null,
				appraiseeId:null,
				statusId:statusDBResult.statusId,
				screenName:'VFS Inbound Service api Request',
				comments:requestBody.success?'EVOA Approved Successfully':requestBody.reason,
				createdBy:objTrnVisaStatus.createdBy,
				createdDateTime:commonUtility.getCurrentDate( undefined )
			},multitenancyId,client );

			objStatus.Status = constsnts.MOFA.ACTION_STATUS.success;
			objStatus.Message = 'SUCCESS';

		} else {
			objStatus.Status = constsnts.MOFA.ACTION_STATUS.noRecordsFound;
			objStatus.Message = 'No Records Found.';
		}
	} catch ( error ) {
		logger.error('Error occurred while updating: '+ JSON.stringify(error));
		objStatus.Status = constsnts.MOFA.ACTION_STATUS.exception;
		objStatus.Message = 'Error occurred while updating';
		objStatus.exception = error;
	}
	return objStatus;
};



