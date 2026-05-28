const { validationRepository, commonRepository } = require("./../../repositories");
const { commonUtility, response, statusCode, encryption } = require("./../../utility");
const { configurationFactory } = require("./../../factories");
const appConfig = configurationFactory().app_config;
const piSalt = appConfig.encryption.pii_salt;

const moment = require("moment");
const encryptColumnArr = ["givenName", "surName", "middleName", "passportNumber"];
const dateObjKeys = ["arrivalDate", "dateOfBirth", "issueDate", "expiryDate"];

module.exports = {
	/**
     * Function to get token
     * @param {String} config clint name
     * @returns {Object} token
     */
	getToken: async function(config) {
		let tokenParams = config["get-token"].params;
		tokenParams.password = encryption.decrypt(tokenParams.password, piSalt);
		let loginAPIResponse = await commonUtility.externalAPICall({
			method: "POST",
			uri: config.Base_URL + config["get-token"].URL,
			body: tokenParams,
			headers: {
				"content-type": "application/json"
			},
			json: true
		});
		if(!loginAPIResponse[0]){
			return  null;
		}
		return loginAPIResponse[1];
	},
	/**
     * Function to intialize the validation for the passport details
     * @param {Object} ctx input object
     * @param {Object} logger logger object
     * @returns {Object} validation response
     */
	initBlacklistvalidation: async function(ctx, logger) {
		const { client, userId, multitenancyId } = ctx.meta.details.user;
		let apiDetails = await commonRepository.getProductConfig({ keyName: "client_api_details" }, client);
		//If api details not found in customer config then don't do the validation
		if(!apiDetails){
			return true;
		}
		apiDetails = JSON.parse(apiDetails.keyValue); //Parse the api details json string
		const requestBody = ctx.params;
		const tokenRes = await this.getToken(apiDetails, logger); //Get the token for authrization
		if(!tokenRes || !tokenRes.token){
			logger.error("Do-validation: Getting token failed");
			throw new response.error.APIError({
				code: 424,
				status: apiDetails["failure-name"],
				message: "Operation failed"
			});
		}
		dateObjKeys.forEach(ele => {
			requestBody[ele] = requestBody[ele].year + "-" + requestBody[ele].month + "-" + requestBody[ele].day;
		});
		const inputDetails = {
			applicationAlphId: requestBody.applicationAlphId,
			genderId: requestBody.genderId,
			passportTypeId: requestBody.passportTypeId,
			multitenancyId,
			userId
		};
		//Collect the information from database for do-validation
		let validateDetails = await validationRepository.getValidationDetails(inputDetails, client);
		if(!validateDetails){
			logger.error("Do-validation: Getting passport info from database failed. applicationAlphId:" + requestBody.applicationAlphId);
			throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);
		}
		//const visaType = JSON.parse(validateDetails.visatype).MultiLingual["en-US"];
		let postcallobj = {
			...requestBody,
			...validateDetails,
			ipAddress: ctx.meta.ipAddress,
			client,
			userId,
			multitenancyId
		};
		let validateRes = await this.blacklistvalidation(postcallobj, apiDetails, tokenRes.token, logger);
		if ( validateRes && validateRes.validate == true ) {
			return true;
		} else {
			throw new response.error.APIError(validateRes.errorObj);
		}
	},
	/**
	 * Function to intialize the validation for the second level validation
     * @param {Object} ctx input object
	 * @param {Object} logger logger object
	 * @param {Boolean} isInternalCall yes, if it is called as interally
     * @returns {Object} validation response
	 */
	initSecLevelvalidation: async function(ctx, logger, isInternalCall = false){
		const { client, userId, multitenancyId } = ctx.meta.details.user;
		let apiDetails = await commonRepository.getProductConfig({ keyName: "client_api_details" }, client);
		//If api details not found in customer config then don't do the validation
		if(!apiDetails){
			return true;
		}
		apiDetails = JSON.parse(apiDetails.keyValue); //Parse the api details json string
		const requestBody = ctx.params;
		const tokenRes = await this.getToken(apiDetails, logger); //Get the token for authrization
		if(!tokenRes || !tokenRes.token){
			logger.error("second level validation: Getting token failed" + requestBody.applicationAlphId);
			throw new response.error.APIError({
				code: 424,
				status: apiDetails["failure-name"],
				message: "Operation failed"
			});
		}

		const inputDetails = {
			applicationAlphId: requestBody.applicationAlphId,
			birthCountryId: requestBody.birthCountryId,
			occupationId: requestBody.occupationId,
			purposeOfVisitId: requestBody.purposeOfVisitId,
			multitenancyId,
			userId
		};

		//Collect the information from database for second level validation
		let secLvalidateDetails = await validationRepository.getSecLValidationDetails(inputDetails, client);
		if(!secLvalidateDetails){
			logger.error("second level validation: Getting info from database failed. applicationAlphId:" + requestBody.applicationAlphId);
			throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);
		}

		//Session ID mandatory to proceed
		if(!secLvalidateDetails.sessionID){
			logger.error("second level validation: session id not found for the application: " + requestBody.applicationAlphId);
			throw new response.error.APIError(statusCode.HttpStatus[424].OPERATION_FAILED);
		}
		let secPostBody = {
			...requestBody,
			...secLvalidateDetails,
			client,
			userId,
			multitenancyId
		};

		let validateRes = await this.secondLevelvalidation(secPostBody, apiDetails, tokenRes.token, logger);
		if ( validateRes && validateRes.validate == true ) {
			return true;
		} else if (validateRes && validateRes.validate == false && validateRes.internalProcess == true && !isInternalCall) {
			logger.info("Internal Do-validation processing for application: " + secPostBody.applicationAlphId );
			let internalCallDetails = await validationRepository.internalValidateDetails(secPostBody, client);
			//decrypt the names and passport number
			for(let index =0;index<encryptColumnArr.length;index++){
				let key = encryptColumnArr[index];
				internalCallDetails[key] = internalCallDetails[key]? encryption.decrypt(internalCallDetails[key], piSalt):null;
			}
			internalCallDetails.ipAddress = ctx.meta.ipAddress;
			internalCallDetails.client = client;
			let doValRes = await this.blacklistvalidation(internalCallDetails, apiDetails, tokenRes.token, logger);
			if (doValRes && doValRes.validate == true) {
				let secvalidateRes = await this.initSecLevelvalidation(ctx, logger, true);
				if(secvalidateRes){
					logger.info("Internal Do-validation success for application: " + secPostBody.applicationAlphId );
					return true;
				} else {
					throw new response.error.APIError(secvalidateRes.errorObj);
				}
			} else {
				throw new response.error.APIError(doValRes.errorObj);
			}
		}else {
			throw new response.error.APIError(validateRes.errorObj);
		}
	},
	/**
	 * Function to tigger the validation for applications which already has value
	 * @param {*} appDetails app details object with client, user and alpha id information
	 * @param {*} logger logger objec
	 * @returns {Object} validation response
	 */
	initValidationForApplicant: async function(appDetails, logger) {
		const { client } = appDetails;
		let apiDetails = await commonRepository.getProductConfig({ keyName: "client_api_details" }, client);
		//If api details not found in customer config then don't do the validation
		if(!apiDetails){
			return true;
		}
		apiDetails = JSON.parse(apiDetails.keyValue); //Parse the api details json string
		const tokenRes = await this.getToken(apiDetails, logger); //Get the token for authrization
		if(!tokenRes || !tokenRes.token){
			logger.error("second level validation: Getting token failed" + appDetails.applicationAlphId);
			throw new response.error.APIError({
				code: 424,
				status: apiDetails["failure-name"],
				message: "Operation failed"
			});
		}

		let internalCallDetails = await validationRepository.internalValidateDetails(appDetails, client);
		//decrypt the names and passport number
		for(let index =0;index<encryptColumnArr.length;index++){
			let key = encryptColumnArr[index];
			internalCallDetails[key] = internalCallDetails[key]? encryption.decrypt(internalCallDetails[key], piSalt):null;
		}
		let doValBodyObject = {
			...internalCallDetails,
			...appDetails
		};
		let doValRes = await this.blacklistvalidation(doValBodyObject, apiDetails, tokenRes.token, logger);
		if (doValRes && doValRes.validate == true) {
			let internalSecLDetails = await validationRepository.internalSecLValidationDetails(appDetails, client);
			let secLBodyObject = {
				...internalSecLDetails,
				...appDetails
			};
			let validateRes = await this.secondLevelvalidation(secLBodyObject, apiDetails, tokenRes.token, logger);
			if ( validateRes && validateRes.validate == true ) {
				return true;
			} else if(validateRes.errorObj && validateRes.errorObj.message && validateRes.errorObj.message.displayError == true) {
				return validateRes.errorObj;
			} else {
				throw new response.error.APIError(validateRes.errorObj);
			}
		} else if (doValRes.errorObj && doValRes.errorObj.message && doValRes.errorObj.message.displayError == true) {
			return doValRes.errorObj;
		} else {
			throw new response.error.APIError(doValRes.errorObj);
		}
	},
	/**
     * Function to validate the passport details
     * @param {Object} inputDetails input object
     * @param {Object} apiDetails Client API details object
	 * @param {String} autheToken token to call post
	 * @param {Object} logger logger object
     * @returns {Object} validation status with errors if failed
     */
	blacklistvalidation: async function(inputDetails, apiDetails, autheToken, logger) {
		let returnObj = { validate: false, errorObj: {} };
		let validateRes = await this.callDoValidation(inputDetails, apiDetails, autheToken);
		if(!validateRes[0]){
			logger.error("Do-validation: API doesn't return any response " + JSON.stringify(validateRes));
			returnObj.validate = false;
			returnObj.errorObj = {
				code: 424,
				status: apiDetails["failure-name"],
				message: "Operation failed"
			};
			return returnObj;
			//throw new response.error.APIError();
		}
		validateRes = validateRes[1];
		logger.info("Do-validation: API Response " + JSON.stringify(validateRes));
		//If validation success then store the response in database
		if(validateRes.statusid == 0 && validateRes.sessionID){
			let saveRes = await this.callSaveResponse("validationResponse", inputDetails, validateRes);
			if(saveRes){
				returnObj.validate = true;
			}else{
				returnObj.validate = false;
				returnObj.errorObj = statusCode.HttpStatus[424].OPERATION_FAILED;
			}
			return returnObj;
		} else {
			logger.error("Do-validation error: " + JSON.stringify(validateRes));
			let errorMessage = "";
			if(validateRes.validationErrors){
				for (const errorObj of validateRes.validationErrors){
					errorMessage += errorObj.message + "; ";
				}
				errorMessage = errorMessage.replace(/(;\s)$/, "");
			}else{
				errorMessage = validateRes.statusMessage;
			}
			returnObj.validate = false;
			returnObj.errorObj = {
				code: 424,
				status: apiDetails["error-name"],
				message: {
					value: errorMessage,
					displayError: true
				}
			};
			return returnObj;
		}
	},
	/**
     * Function for sescond level validation
     * @param {Object} postBody input object
     * @param {Object} apiObj Client API details object
	 * @param {String} authToken token to call post
	 * @param {Object} logger logger object
     * @returns {Object} validation response
     */
	secondLevelvalidation: async function(postBody, apiObj, authToken, logger) {
		try {
			let returnObj = { validate: false, errorObj: {} };
			let applicationRes = await this.callSecLevelValidation(postBody, apiObj, authToken);

			if(!applicationRes[0]){
				logger.error("send level validation: API doesn't return any response: " + postBody.applicationAlphId + ": " + JSON.stringify(applicationRes));
				returnObj.validate = false;
				returnObj.errorObj = {
					code: 424,
					status: apiObj["failure-name"],
					message: "Operation failed"
				};
				return returnObj;
			}
			applicationRes = applicationRes[1];
			logger.info("second level validation response:  " + postBody.applicationAlphId + ": " + JSON.stringify(applicationRes));

			//If validation success then store the response in database
			if(applicationRes.statusid == 0){
				let saveRes = await this.callSaveResponse("sendApplication", postBody, applicationRes);
				if(saveRes){
					logger.info("second level validation success: " + postBody.applicationAlphId + ": " + JSON.stringify(applicationRes));
					returnObj.validate = true;
				}else{
					logger.error("second level validation: Storing API response failed." + postBody.applicationAlphId + ": " + JSON.stringify(applicationRes));
					returnObj.validate = false;
					returnObj.errorObj = statusCode.HttpStatus[424].OPERATION_FAILED;
				}
				return returnObj;
			}else{
				logger.error("second level validation error: " + postBody.applicationAlphId + ": " + JSON.stringify(applicationRes));
				let errorMessage = "";
				let callInterValidation = false;
				if(applicationRes.validationErrors){
					for (const errorObj of applicationRes.validationErrors){
						errorMessage += errorObj.message + "; ";
					}
					errorMessage = errorMessage.replace(/(;\s)$/, "");
				}else{
					errorMessage = applicationRes.statusMessage;
				}
				if(!callInterValidation && appConfig.internalValidationCheckCodes.includes(applicationRes.statusid)) {
					callInterValidation = true;
				}
				returnObj.validate = false;
				returnObj.internalProcess = callInterValidation;
				returnObj.errorObj = {
					code: 424,
					status: apiObj["error-name"],
					message: {
						value: errorMessage,
						displayError: true
					}
				};
				return returnObj;
			}
		} catch (err) {
			logger.error("Second level validation try-catch : " + err.stack);
			return {
				validate: false,
				errorObj: statusCode.HttpStatus[424].OPERATION_FAILED
			};
		}
	},
	/**
	 * Function to trigger the second level validation
	 * @param {Object} inputObj Input fo post call
	 * @param {Object} apiObj API details for post call
	 * @param {String} authToken Authentication token for post call
	 * @returns {Object} validation call response
	 */
	callSecLevelValidation: async function(inputObj, apiObj, authToken) {
		let visitToKarabakh = parseInt(inputObj.isVisitedKarabakh);
		visitToKarabakh = (visitToKarabakh != 1)? 0 : visitToKarabakh;
		let params = {
			url: apiObj.Base_URL + apiObj["send-application"].URL,
			method: "POST",
			headers: {
				"content-type": "application/json",
				"Authorization": "Bearer " +  authToken
			},
			body: {
				"sessionID": inputObj.sessionID,
				"birthCountryID": (inputObj.citizenID)?inputObj.citizenID:"",
				"birthPlace": (inputObj.placeOfBirth)?inputObj.placeOfBirth:"",
				"residenceAddress": (inputObj.residenceAddress)?inputObj.residenceAddress:"",
				"accomodationAddress": (inputObj.accommodationAddress)?inputObj.accommodationAddress:"",
				"email": (inputObj.email)?inputObj.email:"",
				"phoneNumber": (inputObj.phoneNumber) ? inputObj.isdCodePhone + inputObj.phoneNumber : "",
				"mobileNumber": (inputObj.mobile) ? inputObj.isdCode + inputObj.mobile : "",
				"purposeID": parseInt(inputObj.purposeID),
				"occupationID": parseInt(inputObj.occupationID),
				"visitToKarabakh": visitToKarabakh,
				"reasonofVisitToKarabakh": (inputObj.reasonOfVisit)? inputObj.reasonOfVisit: "",
				"imageFile": inputObj.imageFile.toString("base64")
			},
			json: true
		};

		let applicationRes = await commonUtility.externalAPICall(params);
		return applicationRes;
	},
	/**
	 * Function to trigger the do validation
	 * @param {Object} inputObj Input fo post call
	 * @param {Object} apiObj API details for post call
	 * @param {String} authToken Authentication token for post call
	 * @returns {Object} validation call response
	 */
	callDoValidation: async function(inputObj, apiObj, authToken){
		let postBody = {
			"country": inputObj.country,
			"documentTypeID": parseInt(inputObj.passportID),
			"visaType": inputObj.visatype,
			"entryDate": moment(inputObj.arrivalDate).format(apiObj["do-validation"].dateFormat),
			"othernames": inputObj.givenName,
			"surname": inputObj.surName,
			"birthdate": moment(inputObj.dateOfBirth).format(apiObj["do-validation"].dateFormat),
			"sex": parseInt(inputObj.gender),
			"passportNumber": inputObj.passportNumber,
			"passportIssueDate": moment(inputObj.issueDate).format(apiObj["do-validation"].dateFormat),
			"passportExpireDate": moment(inputObj.expiryDate).format(apiObj["do-validation"].dateFormat),
			"clientIpAddress": inputObj.ipAddress
		};
		let validateRes = await commonUtility.externalAPICall({
			method: "POST",
			uri: apiObj.Base_URL + apiObj["do-validation"].URL,
			body: postBody,
			headers: {
				"content-type": "application/json",
				"Authorization": "Bearer " +  authToken
			},
			json: true
		});
		return validateRes;
	},
	/**
	 * Function will save the response of API in others column
	 * @param {String} saveKey Name of key to save in others object
	 * @param {Object} existingObj exising others column
	 * @param {Object} APIRes api response to store
	 * @returns {Boolean} True if update success else false
	 */
	callSaveResponse: async function(saveKey, existingObj, APIRes){
		try {
			let resOthers = JSON.parse(existingObj.trackothers);
			APIRes.ASANCreationDate = moment().format("YYYY-MM-DD HH:mm:ss.SSS");
			resOthers[saveKey] = APIRes;
			resOthers = JSON.stringify(resOthers);
			let applicationObj = {
				response: APIRes,
				others: resOthers,
				applicationAlphId: existingObj.applicationAlphId,
				multitenancyId: existingObj.multitenancyId,
				userId: existingObj.userId
			};
			let dbResult = await validationRepository.saveValidateRes(applicationObj, existingObj.client);
			if (dbResult){
				return true;
			} else {
				return false;
			}
		} catch (err) {
			return false;
		}
	}
};
