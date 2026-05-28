/**
 * @module WorkspaceWorker
 * @description Workspace worker
 * @author KenySushant
 */
const { workspaceRepository, commonRepository, masterRepository } = require("./../../repositories");
const {
	commonUtility,
	encryption,
	statusCode,
	response,
} = require("./../../utility");
const { configurationFactory } = require("../../factories");
const configuration = configurationFactory().app_config;
const piSalt = configuration.PI_SALT;
const moment = require("moment");


module.exports.getWorkspaceDetails = async function (ctx) {
	const { employeeId, multitenancyId, client, cultureCode } = ctx.meta.details.employee;

	const counts = await workspaceRepository.getApplicationsStatusCounts({
		employeeId,
		multitenancyId,
		client,
		cultureCode
	});
	return response.success.send(ctx, { data: counts });
};

module.exports.getApplicationsSummary = async function (ctx) {
	const {
		employeeId,
		multitenancyId,
		client,
		cultureCode,
	} = ctx.meta.details.employee;

	let {
		fromDate,
		toDate,
		pageNumber,
		pageCount,
		workspaceTab,
		filterOne,
		filterTwo,
		filterThree,
		filterFour,
		filterFive
	} = ctx.params;
	fromDate = commonUtility.convertDateInUTC(fromDate + " 00:00:01.000");
	toDate = commonUtility.convertDateInUTC(toDate + " 23:59:59.000");

	pageNumber = parseInt(pageNumber);
	pageCount = parseInt(pageCount);

	const rowIndex = pageCount * (pageNumber - 1) + 1 || 1;
	const noOfRecords = pageCount || 10;

	const applicationSummary = await workspaceRepository.getApplicationsSummary({
		fromDate,
		toDate,
		employeeId,
		multitenancyId,
		workspaceTab,
		rowIndex,
		noOfRecords,
		filterOne,
		filterTwo,
		filterThree,
		filterFour,
		filterFive,
		client,
		cultureCode,
	});

	const header =
		applicationSummary.length > 0 && applicationSummary[0][0]
			? applicationSummary[0][0]["workspaceHeader"]
			: [];

	let responseData = {
		header: header
			? commonUtility.strictCompare(workspaceTab.toLowerCase(), "new")
				? JSON.parse(header).workspaceTableHeaderNew
				: JSON.parse(header).workspaceTableHeader
			: "",
		applicationSummary:
			applicationSummary.length > 0 && applicationSummary[1]
				? applicationSummary[1]
				: [],
	};

	if (commonUtility.checkIfDataExists(responseData.applicationSummary)) {
		try {

			responseData.applicationSummary.map((data) => {
				data["Applicant Name"] = data["Applicant Name"]
					? encryption.decrypt(data["Applicant Name"], configuration.PI_SALT)
					: null;
				data[configuration.spanishTranslation.ApplicantName] = data[configuration.spanishTranslation.ApplicantName]
					? encryption.decrypt(data[configuration.spanishTranslation.ApplicantName], configuration.PI_SALT)
					: null;
				data[configuration.spanishTranslation.PassportNo] = data[configuration.spanishTranslation.PassportNo]
					? encryption.decrypt(data[configuration.spanishTranslation.PassportNo], configuration.PI_SALT)
					: null;
				data["Passport Number"] = data["Passport Number"]
					? encryption.decrypt(data["Passport Number"], configuration.PI_SALT)
					: null;
				if (data["Arrival Date"] && commonUtility.strictCompare(typeof data["Arrival Date"], "string")) {
					data["Arrival Date"] = commonUtility.formatDate(new Date(data["Arrival Date"]), "DD/MM/YYYY");
				}
			});
			return response.success.send(ctx, { data: responseData });
		} catch (error) {
			return response.success.send(ctx, { data: responseData });
		}
	} else {
		return response.success.send(ctx, { data: responseData });
	}
};

module.exports.getVAFDetails = async function (ctx) {
	const { applicationAlphId, isUpdateVaf } = ctx.params;
	const {
		multitenancyId,
		employeeId,
		cultureCode,
		client,
	} = ctx.meta.details.employee;

	const vafDetails = await workspaceRepository.getVAFDetails({
		multitenancyId,
		applicationAlphId,
		employeeId,
		cultureCode,
		client,
	});

	const dataExists = vafDetails.every((e) =>
		commonUtility.checkIfDataExists(e)
	);

	if (!dataExists)
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
		});

	let formattedVAFDetails = {};

	vafDetails.map((v) => {
		formattedVAFDetails[v[0].dataSet] = { ...v[0] };
		delete formattedVAFDetails[v[0].dataSet].dataSet;
	});

	try {
		if (
			formattedVAFDetails &&
			Object.prototype.hasOwnProperty.call(
				formattedVAFDetails,
				"passportInformation"
			)
		) {
			formattedVAFDetails.passportInformation.givenName = formattedVAFDetails
				.passportInformation.givenName
				? encryption.decrypt(
					formattedVAFDetails.passportInformation.givenName,
					configuration.PI_SALT
				)
				: null;
			formattedVAFDetails.passportInformation.surName = formattedVAFDetails
				.passportInformation.surName
				? encryption.decrypt(
					formattedVAFDetails.passportInformation.surName,
					configuration.PI_SALT
				)
				: null;
			formattedVAFDetails.passportInformation.middleName = formattedVAFDetails
				.passportInformation.middleName
				? encryption.decrypt(
					formattedVAFDetails.passportInformation.middleName,
					configuration.PI_SALT
				)
				: null;
			formattedVAFDetails.passportInformation.passportNumber = formattedVAFDetails
				.passportInformation.passportNumber
				? encryption.decrypt(
					formattedVAFDetails.passportInformation.passportNumber,
					configuration.PI_SALT
				)
				: null;
		}

		if (
			formattedVAFDetails &&
			Object.prototype.hasOwnProperty.call(
				formattedVAFDetails,
				"eligibilityCriteria"
			)
		) {
			formattedVAFDetails.eligibilityCriteria.applicantName = formattedVAFDetails
				.eligibilityCriteria.applicantName
				? (encryption.decrypt(
					formattedVAFDetails.eligibilityCriteria.applicantName,
					configuration.PI_SALT
				)).trim()
				: null;
		}

		Object.keys(formattedVAFDetails).map((index) => {
			const othersObj = formattedVAFDetails[index].others
				? JSON.parse(formattedVAFDetails[index].others)
				: {};
			Object.entries(othersObj).map(([key, value]) =>
				Object.assign(formattedVAFDetails[index], { [key]: value })
			);
			let obj = formattedVAFDetails[index];

			Object.keys(obj).map((key) => {
				if (key.toLowerCase().indexOf("date") > -1 && obj[key]) {
					obj[key] = commonUtility.getDateInJSON(obj[key]);
				}
			});

			if (!isUpdateVaf) {
				delete formattedVAFDetails[index]["others"];
			}

		});
		if (client == "ner") {
			formattedVAFDetails.applicantInformation.applicantName = encryption.decrypt(formattedVAFDetails.applicantInformation.applicantName, piSalt);
			formattedVAFDetails.applicantInformation.givenName = encryption.decrypt(formattedVAFDetails.applicantInformation.givenName, piSalt);
			formattedVAFDetails.applicantInformation.surName = encryption.decrypt(formattedVAFDetails.applicantInformation.surName, piSalt);
		}
		if (client == "qat") {
			formattedVAFDetails.eligibilityCriteria.passportNo = formattedVAFDetails.eligibilityCriteria.passportNo ? encryption.decrypt(formattedVAFDetails.eligibilityCriteria.passportNo, piSalt) : null;
		}
		return response.success.send(ctx, { data: formattedVAFDetails });
	} catch (error) {
		//create others to flat object
		Object.keys(formattedVAFDetails).map((index) => {
			const othersObj = formattedVAFDetails[index].others
				? JSON.parse(formattedVAFDetails[index].others)
				: {};
			Object.entries(othersObj).map(([key, value]) =>
				Object.assign(formattedVAFDetails[index], { [key]: value })
			);
			let obj = formattedVAFDetails[index];

			Object.keys(obj).map((key) => {
				if (key.toLowerCase().indexOf("date") > -1 && obj[key]) {
					obj[key] = commonUtility.getDateInJSON(obj[key]);
				}
			});

			delete formattedVAFDetails[index]["others"];
		});
		return response.success.send(ctx, { data: formattedVAFDetails });
	}
};

module.exports.updateVAFDetails = async function (ctx) {
	try {
		const {
			applicantInformation,
			passportInformation,
			travelInformation,
			accommodationInformation,
			vafInformation,
			applicationAlphId,
			eligibilityCriteria,
		} = ctx.params;

		const { multitenancyId, employeeId, client, cultureCode } = ctx.meta.details.employee;

		// Get Application Alpha ID from database as it will be used further
		let [data, fieldMasterMapping] = await Promise.all([
			workspaceRepository.getApplicationNumIdAndStatusIdByApplicationAlphId(
				{
					applicationAlphId,
					multitenancyId,
					client,
				}
			),
			commonRepository.getProductConfig(multitenancyId, "FieldMasterMapping", client),
		]);
		fieldMasterMapping = fieldMasterMapping.keyValue;

		if (!data) {
			return response.success.send(ctx, {
				responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
			});
		}

		const { applicationNumId, statusId } = data;

		const uData = {
			applicantInformation,
			passportInformation,
			travelInformation,
			accommodationInformation,
			vafInformation,
			eligibilityCriteria,
		};

		/**
	 * Trim uData
	 * If any data is null or undefined or any falsy value or an empty object it will be deleted here
	 *
	 * @example
	 * const uData = {
	 *     passportInformation: { foo: 10 },
	 *     travelInformation: { foo: 10 },
	 *     accommodationInformation: { foo: 10 },
	 *     vafInformation: {},
	 * };
	 *
	 * Object.keys(uData).forEach((e) => {
	 *     if (!uData[e] || typeof uData[e] === "object" && !Object.keys(uData[e]).length) delete uData[e];
	 * });
	 *
	 * console.log(uData);
	 *
	 * O/P:
	 * {
	 *     passportInformation: { foo: 10 },
	 *     travelInformation: { foo: 10 },
	 *     accommodationInformation: { foo: 10 },
	 * };
	 */
		Object.keys(uData).map((e) => {
			if (
				!uData[e] ||
				(typeof uData[e] === "object" && !Object.keys(uData[e]).length)
			) {
				return delete uData[e];
			}

			// Remove undefined content from object
			Object.keys(e).map((i) => {
				if (e[i] === undefined) {
					delete e[i];
				}
			});
		});

		const fixedOthersObj = {
			applicantInformation: [
				"maritalStatusId",
				"previousNationalityId",
				"currentNationalityId",
				"professionId",
				"occupationId",
				"qualificationId",
				"relationshipId",
				"surNameAtBirth",
				"birthCountryId",
				"email",
				"isdCode",
				"mobile"
			],
			passportInformation: [
				"salutationId",
				"givenName",
				"surName",
				"middleName",
				"genderId",
				"dateOfBirth",
				"passportNumber",
				"passportTypeId",
				"issueDate",
				"expiryDate",
				"placeOfIssue",
				"nationalityId",
				"permanentAddress",
			],
			travelInformation: [
				"boardedCountry",
				"arrivalAirportId",
				"arrivalDate",
				"arrivalTime",
				"arrivalFlightNumber",
				"arrivalAirlinesId",
				"arrivalPNRNumber",
				"arrivalTypeOfFlight",
				"departureAirportId",
				"departureDate",
				"departureTime",
				"departureFlightNumber",
				"departureAirlinesId",
				"departurePNRNumber",
				"departureTypeOfFlight",
				"lengthOfStay",
			],
			accommodationInformation: [
				"placeOfStayId",
				"accommodationOrOwnerName",
				"referenceDetails",
				"cityId",
				"districtId",
				"subDistrictId",
				"pinCode",
				"streetAddress",
			],
			vafInformation: [
				"purposeOfVisitId",
				"nextCity",
				"firstTimeTraveller",
				"fatherName",
				"motherName",
				"spouseName",
				"isMinorApplicant",
				"minorCaseId",
				"isMinorTravellingOnSamePassport",
				"minorFamilyName",
				"minorGivenName",
				"minorGenderId",
				"minorDateOfBirth",
				"minorPlaceOfBirth",
				"ministryJuridictionId",
				"financialSupportId",
				"yearlyIncomeId",
			],
			eligibilityCriteria: ["email", "mobileNumber", "nationalityISDCode"],
		};

		const eligibilityTackOthers = [
			"isTravelAgent",
			"travelAgencyName",
			"currentVisaCategoryId",
			"currentVisaSubCategoryId",
			"visaSubCategoryId",
			"stampingLocation",
			"ImmigrationOffice"
		];

		const trackFixedcolumns = [
			"nationalityId",
			"residencyId",
			"visaCategoryId"
		];

		const addAdditionalColums = [
			"nationalityIdone",
			"nationalityIdtwo",
			"nationalityIdthree",
			"motherPreviousNationalityId",
			"motherNationalityId",
			"motherplaceOfBirthId",
			"fatherPreviousNationalityId",
			"fatherNationalityId",
			"fatherplaceOfBirthId"
		];

		let existingValues = await ctx.call("v1.application.getVAFDetails", { "applicationAlphId": applicationAlphId, isUpdateVaf: true });
		existingValues = existingValues.data;
		let oldValueArr = [];
		let editedFieldsArr = [];
		let newValueArr = [];
		let trackInformation = {};
		//create others for every key in uData
		Object.keys(uData).map((index) => {
			let others = {};
			Object.entries(uData[index]).map(([key, value]) => {

				// Collect the data to update in track table
				if (trackFixedcolumns.indexOf(key) > -1 && value) {
					trackInformation[key] = value;
				}

				if (fixedOthersObj[index].indexOf(key) === -1) {
					Object.assign(others, { [key]: value });
					delete uData[index][key];
				}
				let val = existingValues[index][key];

				if (key.toLowerCase().indexOf("date") === -1 && !commonUtility.strictCompare(key, "validUntil") &&
					!commonUtility.strictCompare(key, "validFrom")) {
					if ((!val && value) || (val && !value)) {
						oldValueArr.push(val);
						newValueArr.push(value);
						editedFieldsArr.push(key);
					} else {
						if (val && value && !commonUtility.strictCompare(val, value)) {
							oldValueArr.push(val);
							newValueArr.push(value);
							editedFieldsArr.push(key);
						}
					}
				}
				if (key.toLowerCase().indexOf("date") > -1 || commonUtility.strictCompare(key, "validUntil") ||
					commonUtility.strictCompare(key, "validFrom")) {

					if ((!val && value) || (val && !value)) {
						oldValueArr.push(val ? commonUtility.convertJSONInDate(
							val
						) : null);
						newValueArr.push(value ? commonUtility.convertJSONInDate(
							value
						) : null);
						if (!(!val && !value)) {
							editedFieldsArr.push(key);
						}
					} else if (val && value && !commonUtility.strictCompare(JSON.stringify(val), JSON.stringify(value))) {
						oldValueArr.push(commonUtility.convertJSONInDate(
							val
						));
						newValueArr.push(commonUtility.convertJSONInDate(
							value
						));
						editedFieldsArr.push(key);
					}
					if (value && uData[index][key]) {
						uData[index][key] = commonUtility.convertJSONInDate(
							uData[index][key]
						);
					}
				}
			});
			if (!commonUtility.strictCompare(index, "eligibilityCriteria")) {
				uData[index]["others"] = JSON.stringify(others);
			} else if (existingValues[index]["others"] && eligibilityTackOthers.some((ele) => !!others[ele])) {
				// Update others columns in track table
				let trackOthers = JSON.parse(existingValues[index]["others"]);
				for (let t = 0; t < eligibilityTackOthers.length; t++) {
					const element = eligibilityTackOthers[t];
					if (others[element]) {
						trackOthers[element] = others[element];
					}
				}
				trackInformation.others = JSON.stringify(trackOthers);
			}
		});
		uData.trackInformation = trackInformation;
		fieldMasterMapping = JSON.parse(fieldMasterMapping);
		let changeData = [];
		let applicantName;
		if (editedFieldsArr.length > 0) {
			let fieldHistory = await workspaceRepository.getFieldHistory({ applicationNumId, client });
			for (let index = 0; index < editedFieldsArr.length; index++) {

				let field = editedFieldsArr[index];
				let oldValueLocal;
				let newValueLocal;

				if (client == "bra" && addAdditionalColums.includes(field)) {
					if (oldValueArr[index] == undefined) {
						oldValueLocal = newValueArr[index];
					} else {
						oldValueLocal = oldValueArr[index];
					}
					newValueLocal = newValueArr[index];
				} else {
					oldValueLocal = oldValueArr[index];
					newValueLocal = newValueArr[index];
				}
				let labelLocal;

				if (commonUtility.strictCompare(typeof oldValueLocal, "number") && commonUtility.strictCompare(typeof newValueLocal, "number") && fieldMasterMapping[field]) {
					let tableName = fieldMasterMapping[field].tableName;
					let [newVal, oldVal] = await Promise.all([
						masterRepository.getMasterData(
							multitenancyId,
							tableName,
							client,
							`JSON_VALUE(displayName,'$.MultiLingual."${cultureCode}"') AS name`,
							` AND id = '${newValueLocal}'`
						),
						masterRepository.getMasterData(
							multitenancyId,
							tableName,
							client,
							`JSON_VALUE(displayName,'$.MultiLingual."${cultureCode}"') AS name`,
							` AND id = '${oldValueLocal}'`
						)
					]);

					if (client == "bra" && addAdditionalColums.includes(field)) {
						newValueLocal = newVal[0].name;
						if (oldValueArr[index] == undefined) {
							oldValueLocal = "NULL";
						} else {
							oldValueLocal = oldVal[0].name;
						}
					} else {
						newValueLocal = newVal[0].name;
						oldValueLocal = oldVal[0].name;
					}
					labelLocal = fieldMasterMapping[field].label;
				} else {
					labelLocal = fieldMasterMapping[field] ? fieldMasterMapping[field].label : field;
				}
				// add edited information
				changeData.push({
					oldValue: oldValueLocal,
					newValue: newValueLocal,
					label: labelLocal,
					updateBy: employeeId,
					updatedDateTime: commonUtility.getCurrentDate()
				});
			}
			if (fieldHistory.length > 0) {
				fieldHistory[0].changeData = JSON.parse(fieldHistory[0].changeData);
				workspaceRepository.updateFieldHistory({
					applicationNumId,
					client,
					changeData: JSON.stringify([...fieldHistory[0].changeData, ...changeData])
				});

			} else {
				workspaceRepository.addFieldHistory({
					applicationNumId,
					client,
					changeData: JSON.stringify(changeData)
				});
			}

		}
		//encrypt pi information
		if (client == "thai") {
			applicantName = encryption.encrypt(
				`${passportInformation.givenName ? passportInformation.givenName + " " : ""}${passportInformation.middleName ? passportInformation.middleName + " " : ""}${passportInformation.surName ? passportInformation.surName : ""
				}`,
				configuration.PI_SALT
			);
		} else if (client == "ner") {
			const othersValue = JSON.parse(applicantInformation.others);
			const givenName = othersValue.givenName;
			const surName = othersValue.surName;
			applicantName = encryption.encrypt(
				`${givenName ? givenName + " " : ""} ${surName ? surName : ""}`,
				configuration.PI_SALT
			);
		} else {
			applicantName = encryption.encrypt(
				`${passportInformation.givenName ? passportInformation.givenName : ""} ${passportInformation.surName ? passportInformation.surName : ""
				}`,
				configuration.PI_SALT
			);
		}
		uData.passportInformation.givenName =
			passportInformation && passportInformation.givenName
				? encryption.encrypt(
					passportInformation.givenName,
					configuration.PI_SALT
				)
				: null;
		uData.passportInformation.surName =
			passportInformation && passportInformation.surName
				? encryption.encrypt(passportInformation.surName, configuration.PI_SALT)
				: null;
		uData.passportInformation.middleName =
			passportInformation && passportInformation.middleName
				? encryption.encrypt(
					passportInformation.middleName,
					configuration.PI_SALT
				)
				: null;
		uData.passportInformation.passportNumber =
			passportInformation && passportInformation.passportNumber
				? encryption.encrypt(
					passportInformation.passportNumber,
					configuration.PI_SALT
				)
				: null;

		// History data
		const hData = {
			applicationNumId,
			statusId,
			employeeId,
			applicationAlphId,
		};
		hData.applicantName = applicantName;
		/**
	 * This method will update VAF details as well as update history
	 */
		await workspaceRepository.updateVAFDetails({
			uData,
			hData,
			client,
			multitenancyId,
		});

		return response.success.send(ctx, {
			data: statusCode.HttpStatus[200].UPDATE,
		});
	} catch (error) {
		this.logger.error("Update VAF failed: " + error.stack);
		throw new response.error.APIError(
			statusCode.HttpStatus[424].OPERATION_FAILED
		);
	}
};

module.exports.getWorkspaceFilterDetails = async function (ctx) {
	const { employeeId, multitenancyId, client, cultureCode } = ctx.meta.details.employee;
	let { fromDate, toDate, tab, filterOne, filterTwo, filterThree, filterFour, filterFive } = ctx.params;

	fromDate = commonUtility.convertDateInUTC(fromDate + " 00:00:01.000");
	toDate = commonUtility.convertDateInUTC(toDate + " 23:59:59.000");

	const counts = await workspaceRepository.getTabCountBasedOnFilter({
		employeeId,
		multitenancyId,
		fromDate,
		toDate,
		tab,
		filterOne,
		filterTwo,
		filterThree,
		filterFour,
		filterFive,
		client,
		cultureCode
	});
	let count = 0;
	if (typeof counts !== "undefined") {
		count = counts[0]["Count"];
	}
	return response.success.send(ctx, { data: { count: count } });
};


module.exports.getPendingPaymentDetails = async function (ctx) {
	try {
		const { employeeId, multitenancyId, client, cultureCode } = ctx.meta.details.employee;
		const sessionListObj = await getPendingSessionIds(multitenancyId, client);
		if (!sessionListObj || !sessionListObj.paymentList) {
			this.logger.error("Getting pending payment list doesn't return anything: " + multitenancyId);
			throw new response.error.APIError(
				statusCode.HttpStatus[424].OPERATION_FAILED
			);
		}
		let sessionList = sessionListObj.paymentList.map((obj) => { return obj.sessionID; });
		sessionList = sessionList.join(",");
		const applicationSummary = await workspaceRepository.getPendingPaymentList({
			employeeId,
			multitenancyId,
			client,
			cultureCode,
			sessionList
		});
		let responseData = {
			header:
				(applicationSummary.length > 0 && applicationSummary[1] && applicationSummary[1][0])
					? JSON.parse(applicationSummary[1][0].paymentHeader).paymentTableHeader
					: [],
			applicationSummary:
				(applicationSummary.length > 0 && applicationSummary[0])
					? applicationSummary[0]
					: [],
		};
		if (commonUtility.checkIfDataExists(applicationSummary[0])) {
			applicationSummary[0].map((data) => {
				data["Applicant Name"] = data["Applicant Name"]
					? encryption.decrypt(data["Applicant Name"], configuration.PI_SALT)
					: null;
				data[configuration.spanishTranslation.ApplicantName] = data[configuration.spanishTranslation.ApplicantName]
					? encryption.decrypt(data[configuration.spanishTranslation.ApplicantName], configuration.PI_SALT)
					: null;
				data["Passport Number"] = data["Passport Number"]
					? encryption.decrypt(data["Passport Number"], configuration.PI_SALT)
					: null;
				if (data["Arrival Date"] && commonUtility.strictCompare(typeof data["Arrival Date"], "string")) {
					data["Arrival Date"] = commonUtility.formatDate(new Date(data["Arrival Date"]), "DD/MM/YYYY");
				}
			});
			return response.success.send(ctx, { data: responseData });
		} else {
			return response.success.send(ctx, { data: responseData });
		}
	} catch (error) {
		this.logger.error("Getting pending payment list failed: " + JSON.stringify(error));
		throw new response.error.APIError(
			statusCode.HttpStatus[424].OPERATION_FAILED
		);
	}
};

module.exports.downloadPaymentReport = async function (ctx) {

	let reportFormat = ctx.params.reportformat;
	const { employeeId, multitenancyId, client, cultureCode } = ctx.meta.details.employee;
	const sessionListObj = await getPendingSessionIds(multitenancyId, client);
	if (!sessionListObj || !sessionListObj.paymentList) {
		this.logger.error("Getting pending payment list doesn't return anything: " + multitenancyId);
		throw new response.error.APIError(
			statusCode.HttpStatus[424].OPERATION_FAILED
		);
	}
	let sessionList = sessionListObj.paymentList.map((obj) => { return obj.sessionID; });
	sessionList = sessionList.join(",");
	const allreport = await workspaceRepository.getPendingPaymentList({
		employeeId,
		multitenancyId,
		client,
		cultureCode,
		sessionList
	});

	if (allreport && allreport.length > 0 && allreport[0].length > 0) {
		let result = commonUtility.formatArrayForWorksheet(allreport[0]);
		result = result.slice(1);
		if (reportFormat.toLowerCase() == "xlsx") {
			const fileBuffer = await commonUtility.generateExcelReport({
				name: ctx.params.displayName,
				result: result,
			});
			return commonUtility.bufferStream(fileBuffer);
		}
	} else {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}
};


module.exports.pushPayment = async function (ctx) {
	const { multitenancyId, client } = ctx.meta.details.employee;
	const requestBody = ctx.params;
	if (!requestBody.sessionID) {
		this.logger.error("Push-Payment: Session id not found in request");
		throw new response.error.APIError(
			statusCode.HttpStatus[424].OPERATION_FAILED
		);
	}
	let apiDetails = await commonRepository.getProductConfig(multitenancyId, "client_api_details", client);
	//If api details not found in customer config then don't do the validation
	if (!apiDetails) {
		this.logger.error("Push-Payment: API details not found for push payment");
		throw new response.error.APIError(
			statusCode.HttpStatus[424].OPERATION_FAILED
		);
	}
	apiDetails = JSON.parse(apiDetails.keyValue); //Parse the api details json string
	const tokenRes = await getToken(apiDetails); //Get the token for authrization
	if (!tokenRes || !tokenRes.token) {
		this.logger.error("Push payment: Getting token failed");
		throw new response.error.APIError({
			code: 424,
			status: apiDetails["failure-name"],
			message: "Operation failed"
		});
	}

	const paymentInfo = await workspaceRepository.getPaymentInfo({
		multitenancyId,
		client,
		sessionID: requestBody.sessionID
	}
	);

	let paymentRes = await commonUtility.externalAPICall({
		method: "POST",
		uri: apiDetails.Base_URL + apiDetails["push-payment"].URL,
		body: {
			"date": moment(requestBody.paymentDate).format(apiDetails["push-payment"].dateFormat),
			"listCount": 1,
			"paymentList": [
				{
					"sessionID": requestBody.sessionID,
					"amount": requestBody.visaFee,
					"rrn": requestBody.trnNumber
				}
			]
		},
		headers: {
			"content-type": "application/json",
			"Authorization": "Bearer " + tokenRes.token
		},
		json: true
	});
	if (!paymentRes[0]) {
		this.logger.error("Push-Payment: API doesn't return any response " + JSON.stringify(paymentRes));
		throw new response.error.APIError(
			statusCode.HttpStatus[424].PAYMENT_FAILED
		);
	} else if (paymentRes[1] && paymentRes[1].statusid == 0 && paymentRes[1].pushPaymentStatusList[0].statusMessage == "Success") {
		let resOthers = JSON.parse(paymentInfo[0].trackothers);
		resOthers.pushpayment = paymentRes[1];
		resOthers = JSON.stringify(resOthers);
		let applicationObj = {
			others: resOthers,
			applicationAlphId: paymentInfo[0].applicationAlphId,
			multitenancyId,
			userId: paymentInfo[0].createdBy
		};
		let dbResult = await workspaceRepository.saveResponse(applicationObj, client);
		if (dbResult) {
			this.logger.info("Push-Payment: API success for session ID:" + requestBody.sessionID + "; response: " + JSON.stringify(paymentRes));
			return response.success.send(ctx, { data: "Payment processed successfully" });
		} else {
			this.logger.error("Push-Payment: stroing response in database failed");
			return response.success.send(ctx, { data: "Payment processing failed" });
		}
	} else {
		const errorMessage = (paymentRes[1] && paymentRes[1].pushPaymentStatusList.length > 0 && paymentRes[1].pushPaymentStatusList[0].statusMessage) ? paymentRes[1].pushPaymentStatusList[0].statusMessage : paymentRes[1].statusMessage;
		this.logger.error("Push-Payment: Failed for session ID:" + requestBody.sessionID + "; response: " + JSON.stringify(paymentRes));
		throw new response.error.APIError(
			{
				code: 424,
				status: "PAYMENT_FAILED",
				message: {
					value: errorMessage,
					displayError: true
				}
			}
		);
	}
};

/**
 * This function will get and send the reponse from client API for pending payments
 * @param {string} multitenancyId client Id
 * @param {string} client client name
 * @returns {Array} response from client api
 */
const getPendingSessionIds = async function (multitenancyId, client) {
	let apiDetails = await commonRepository.getProductConfig(multitenancyId, "client_api_details", client);
	//If api details not found in customer config then don't do the validation
	if (!apiDetails) {
		this.logger.error("Get Session IDs: API details not found for push payment");
		return false;
	}
	apiDetails = JSON.parse(apiDetails.keyValue); //Parse the api details json string
	const tokenRes = await getToken(apiDetails); //Get the token for authrization
	if (!tokenRes || !tokenRes.token) {
		this.logger.error("Get Session IDs: Getting token failed");
		return false;
	}

	let pendingList = await commonUtility.externalAPICall({
		method: "GEt",
		uri: apiDetails.Base_URL + apiDetails["get-pending-list"].URL,
		headers: {
			"Authorization": "Bearer " + tokenRes.token
		},
		json: true
	});
	if (!pendingList[0]) {
		return null;
	}
	return pendingList[1];
};

/**
 * Function to get token
 * @param {String} config clint name
 * @returns {Object} token
 */
const getToken = async function (config) {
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
	if (!loginAPIResponse[0]) {
		return null;
	}
	return loginAPIResponse[1];
};

module.exports.getFamilyMember = async (ctx) => {

	const { client, userId, cultureCode, multitenancyId } = ctx.meta.details.employee;

	const { applicantGroupAlphId } = ctx.params;

	const passportObj = {
		applicantGroupAlphId,
		client,
		userId: userId,
		multitenancyId: multitenancyId,
		cultureCode: cultureCode
	};

	let memberDetails = await workspaceRepository.getFamilyMember(passportObj, client);
	console.log("memberDetails", memberDetails) //eslint-disable-line

	if (memberDetails && memberDetails.length) {

		let length = memberDetails.length;
		for (let index = 0; index < length; index++) {
			let memberDetail = memberDetails[index];
			memberDetail.givenName = (encryption.decrypt(memberDetail.givenName, piSalt)).trim();
			memberDetail.surName = (encryption.decrypt(memberDetail.surName, piSalt)).trim();
			memberDetail.passportNumber = (encryption.decrypt(memberDetail.passportNumber, piSalt)).trim();
			memberDetail.middleName = memberDetail.middleName ? (encryption.decrypt(memberDetail.middleName, piSalt)).trim() : "";
			memberDetail.expiryDate = memberDetail.expiryDate ? commonUtility.convertDateToStringwithSlash(memberDetail.expiryDate) : "",
			memberDetail.issueDate = memberDetail.issueDate ? commonUtility.convertDateToStringwithSlash(memberDetail.issueDate) : "",
			memberDetail.dateOfBirth = memberDetail.dateOfBirth ? commonUtility.convertDateToStringwithSlash(memberDetail.dateOfBirth) : "";
		}
	}

	if (!memberDetails) {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}

	return response.success.send(ctx, { data: memberDetails });
};

