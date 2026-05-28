/* eslint-disable require-jsdoc */
/**
 * @module ReportWorker
 * @description Report Worker for Report Service
 * @author KenySushant
 */
const xlsx = require("xlsx");
const fs = require("fs");
const path = require("path");
const rootPath = path.resolve();
const handlebar = require("handlebars");
const AWS = require("aws-sdk");
const { configurationFactory } = require("./../../factories");
const configuration = configurationFactory().aws_config;
const encryption = require("./../../utility/encryption_manager");
const appConfiguration = configurationFactory().app_config;
const numberToWords = require("number-to-words");
const appConfig = configurationFactory().app_config;
const piSalt = appConfig.PI_SALT;

// Decrypt - AWS FILE STORAGE ACCESS_KEY and SECRET_KEY
configuration.AWS_FILESTORAGE.accessKey = encryption.decrypt(configuration.AWS_FILESTORAGE.accessKey);
configuration.AWS_FILESTORAGE.secretKey = encryption.decrypt(configuration.AWS_FILESTORAGE.secretKey);


const { reportRepository } = require("../../repositories");
const { commonUtility, statusCode, response } = require("./../../utility");

module.exports.getReport = async function (ctx) {
	if (ctx.meta.details.employee.client) {
		ctx.params.client = ctx.meta.details.employee.client;
	}
	if (ctx.meta.details.employee.multitenancyId) {
		ctx.params.multitenancyId = ctx.meta.details.employee.multitenancyId;
	}
	if (ctx.meta.details.employee.cultureCode) {
		ctx.params.cultureCode = ctx.meta.details.employee.cultureCode;
	}
	if (ctx.meta.details.employee.employeeId) {
		ctx.params.employeeId = ctx.meta.details.employee.employeeId;
	}

	ctx.params.downloadButtonFlag = 0;
	delete ctx.params.format;
	const allreport = await reportRepository.getReport(ctx.params);
	if(allreport && allreport.length > 0 && allreport[0] && commonUtility.checkMessage(allreport[0], "401")) {
		throw new response.error.APIError( statusCode.HttpStatus[401].UNAUTHORIZED);
	}
	let responseData = {
		columnsHeader: [],
		data: []
	};
	if (allreport && Number.isInteger(allreport.length)) {
		if (allreport.length > 0) {
			let result = commonUtility.formatArrayForWorksheet(allreport);
			const headerCol = result[0];
			result = result.slice(1);
			if (commonUtility.strictCompare(ctx.params.name, "qcreport")) {
				headerCol.splice(headerCol.indexOf("CategoryTypeConcat"), 1);
				result = formatQCReport(result);
			}
			if (commonUtility.strictCompare(ctx.params.name, "immigrationReceipt") || commonUtility.strictCompare(ctx.params.name, "visaFeeTally")) {
				headerCol.splice(headerCol.indexOf("RowNum"), 1);
			}
			responseData.columnsHeader = headerCol;
			responseData.data = result;
		}
	}
	return response.success.send(ctx, { data: responseData });
};

module.exports.downloadReport = async function (ctx) {
	if (ctx.meta.details.employee.client) {
		ctx.params.client = ctx.meta.details.employee.client;
	}
	if (ctx.meta.details.employee.multitenancyId) {
		ctx.params.multitenancyId = ctx.meta.details.employee.multitenancyId;
	}
	if (ctx.meta.details.employee.cultureCode) {
		ctx.params.cultureCode = ctx.meta.details.employee.cultureCode;
	}
	if (ctx.meta.details.employee.employeeId) {
		ctx.params.employeeId = ctx.meta.details.employee.employeeId;
	}

	ctx.params.pageCount = ctx.params.totalRecords;
	ctx.params.downloadButtonFlag = 1;
	let reportFormat = ctx.params.reportformat;
	const allreport = await reportRepository.getReport(ctx.params);
	if(allreport && allreport.length > 0 && allreport[0] && commonUtility.checkMessage(allreport[0], "401")) {
		throw new response.error.APIError( statusCode.HttpStatus[401].UNAUTHORIZED);
	}
	if (allreport && allreport.length > 0) {
		let result = commonUtility.formatArrayForWorksheet(allreport);
		const headerCol = result[0];
		result = result.slice(1);
		if(commonUtility.strictCompare(ctx.params.name, "qcreport")) {
			headerCol.splice(headerCol.indexOf("CategoryTypeConcat"), 1);
			result = formatQCReport(result);
		}
		if (commonUtility.strictCompare(ctx.params.name, "immigrationReceipt") || commonUtility.strictCompare(ctx.params.name, "visaFeeTally")) {
			headerCol.splice(headerCol.indexOf("RowNum"), 1);
		}
		if (commonUtility.strictCompare(ctx.params.name, "appointmentReport")) {
			headerCol.splice(headerCol.indexOf("RowNum"), 1);
		}
		let pdfBuffer;
		if (reportFormat.toLowerCase() == "pdf") {
			const pdfDir = await generatePDFReport({
				name: ctx.params.displayName,
				result: result,
				orientation: ctx.params.orientation,
				header: headerCol
			});
			return commonUtility.bufferStream(pdfDir);
		} else {
			pdfBuffer = await generateExcelReport({
				name: ctx.params.displayName,
				result: result,
			});
			return commonUtility.bufferStream(pdfBuffer);
		}
	} else {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}
};


module.exports.downloadReceipt = async function (ctx) {
	// try {
	// 	const fileUploadBucket = configuration.FILE_UPLOAD_BUCKET[ctx.meta.details.employee.client];
	// 	const s3 = new AWS.S3({
	// 		accessKeyId: configuration.AWS_FILESTORAGE.accessKey,
	// 		secretAccessKey: configuration.AWS_FILESTORAGE.secretKey,
	// 		region: configuration.AWS_FILESTORAGE.region
	// 	});
	// 	const headParams = {
	// 		Bucket: fileUploadBucket,
	// 		Key: `${ctx.params.webRefNo}/VFSReceipt_${ctx.params.webRefNo}.pdf`
	// 	};

	// 	const result = await s3.getObject(headParams).promise();
	// 	return commonUtility.bufferStream((Buffer.from(result.Body, "binary")));
	// } catch(err) {
	// 	throw new response.error.APIError( statusCode.HttpStatus[220].DATA_NOT_FOUND);
	// }
	let requestBody = ctx.params;
	const webRefNo = requestBody.webRefNo;
	const { cultureCode, client } = ctx.meta.details.employee;

	// Get Applications Details By ApplicationGroupId
	let paymentDBResult = await reportRepository.getPaymentDownload({
		webRefNo,
	}, client);
	let applicantCultureCode = await reportRepository.getApplicantCultureCode({ applicantGroupAlphId: paymentDBResult[0].applicantGroupAlphId, multitenancyId: paymentDBResult[0].multitenancyId }, client);

	let getCallsArr = [
		reportRepository.getEmailData({
			applicantGroupAlphId: paymentDBResult[0].applicantGroupAlphId,
			cultureCode,// to be taken form metadata
			multitenancyId: paymentDBResult[0].multitenancyId,
			userId: paymentDBResult[0].createdBy
		}, client),
		reportRepository.getEmailTemplate({
			templateName: "Online_Email_Payment_Success",
			multitenancyId: paymentDBResult[0].multitenancyId,
			cultureCode: applicantCultureCode.masterCode
		}, client)
	];

	let getCallsArrResult = await Promise.all(getCallsArr);
	let applicantsArr = getCallsArrResult[0];
	if (applicantsArr.length <= 0) {
		throw new response.error.APIError(statusCode.HttpStatus[404].RECEIPT_DATA_NOT_FOUND);
	}
	let formattedData = formatDataForReceipt(applicantsArr);
	//let dataForEmailContent = formatDataForEmail(applicantsArr);
	let primaryApplicant = applicantsArr[0];
	let emailTempalteObj = getCallsArrResult[1][0]; //here data

	Object.assign(formattedData, { client, languageCode: emailTempalteObj.languageCode });
	let template = handlebar.compile(emailTempalteObj.attachmentPath);

	handlebar.registerHelper("inc", function (value) {
		return parseInt(value) + 1;
	});
	let data = pdfDataBinding(primaryApplicant, formattedData, client);
	let html = template(data.dataBinding);
	const pdfBuffer = await commonUtility.getPDFBufferFromHTMLDownload(html);
	ctx.meta.$responseType = "application/pdf";
	return await commonUtility.bufferStream(pdfBuffer);//(Buffer.from(data, "binary"))
};
let formatDataForReceipt = (data) => {
	let NetTotal = 0.00,
		totalTax = 0.00,
		selectedServiceArr = [],
		taxArr = [];

	let serviceIdArr = [...new Set(data.map(e => e.serviceId))];
	let serviceIdArrLength = serviceIdArr.length;

	for (let index = 0; index < serviceIdArrLength; index++) {

		let serviceArr = data.filter(e => e.serviceId === serviceIdArr[index]);
		let applicantArr = [...new Set(serviceArr.map(e => e.applicationAlphId))];

		let singleServiceTotal = commonUtility.setDecimal(serviceArr[0].serviceFeesWithoutTax * applicantArr.length);

		selectedServiceArr.push({
			serviceId: serviceIdArr[index],
			ServiceDesc: serviceArr[0].serviceName,
			NoOfApp: applicantArr.length,
			SingleServiceTotal: singleServiceTotal
		});
		NetTotal = + NetTotal + + singleServiceTotal;
		NetTotal = commonUtility.setDecimal(NetTotal);

		let serviceArrLength = serviceArr.length;
		// Tax Arr Generation
		for (let index2 = 0; index2 < serviceArrLength; index2++) {
			let serviceObj = serviceArr[index2];
			let taxObj = taxArr.filter(e => e.taxId === serviceObj.taxId)[0];

			totalTax = + totalTax + + serviceObj.taxAmount;
			totalTax = commonUtility.setDecimal(totalTax);
			if (commonUtility.strictCompare(typeof taxObj, "undefined")) {
				if (serviceObj.taxId) {
					taxArr.push({
						taxId: serviceObj.taxId,
						TaxName: serviceObj.taxName,
						SingleTaxTotal: commonUtility.setDecimal(serviceObj.taxAmount)
					});
				}


			} else {
				taxObj.SingleTaxTotal = + taxObj.SingleTaxTotal + + serviceObj.taxAmount;
				taxObj.SingleTaxTotal = commonUtility.setDecimal(taxObj.SingleTaxTotal);
			}
		}
	}

	return {
		serviceArr: selectedServiceArr,
		taxArr: taxArr,
		NetTotal: commonUtility.setDecimal(NetTotal),
		GrandTotal: commonUtility.setDecimal(+ NetTotal + + totalTax)
	};
};
let pdfDataBinding = (params1, params2) => {
	let visaTax = params2.serviceArr.find(d => d.ServiceDesc == "Visa Fee");
	let visaAdminCost = params2.serviceArr.find(d => d.ServiceDesc == "Visa Administrative Cost");
	let serviceTax = params2.serviceArr.find(d => d.ServiceDesc == "Service Fee");
	let courierTax = params2.serviceArr.find(d => d.ServiceDesc == "Value Added Service Fee");
	let medicalFee = params2.serviceArr.find(d => d.ServiceDesc == "Medical Insurance");

	visaTax = visaTax ? visaTax.SingleServiceTotal ? visaTax.SingleServiceTotal : 0 : 0;
	visaAdminCost = visaAdminCost ? visaAdminCost.SingleServiceTotal ? visaAdminCost.SingleServiceTotal : 0 : 0;
	serviceTax = serviceTax ? serviceTax.SingleServiceTotal ? serviceTax.SingleServiceTotal : 0 : 0;
	courierTax = courierTax ? courierTax.SingleServiceTotal ? courierTax.SingleServiceTotal : 0 : 0;
	medicalFee = medicalFee ? medicalFee.SingleServiceTotal ? medicalFee.SingleServiceTotal : 0 : 0;

	return {
		dataBinding: {
			ApplicantName: encryption.decrypt(params1.applicantName, piSalt),
			ApplicantAddress: params1.permanentAddress,
			VisaCategoryName: params1.visaCategoryName ? params1.visaCategoryName:"",
			VisaTypeName: params1.visaTypeName ? params1.visaTypeName : "",
			nerApplicantAddress: params1.NerPermanentAddress,
			stampingAddress: params1.stampingAddress,
			stampingLocation: params1.stampingLocation,
			PassportNo: params1.passportNumber ? encryption.decrypt(params1.passportNumber, piSalt) : null,
			TransactionId: params1.webRefNo,
			InwardNo: params1.inwardNo,
			PaymentReceiptRefNumber: params1.paymentReceiptRefNumber ? params1.paymentReceiptRefNumber : null,
			PgBankTransactionId: params1.pgBankTransactionId ? params1.pgBankTransactionId : null,
			Nationality: params1.nationalityName,
			TransactionDate: params1.transactionDate,
			TransactionTime: params1.transactionTime + " (UTC+3:00)",
			TaxArr: params2.taxArr,
			ServicesArr: params2.serviceArr,
			currencyCode: params1.currencyCode,
			NetTotal: params2.NetTotal,
			VisaTax: commonUtility.setDecimal(visaTax),
			VisaAdminCost: commonUtility.setDecimal(visaAdminCost),
			ServiceTax: commonUtility.setDecimal(serviceTax),
			CourierTax: commonUtility.setDecimal(courierTax),
			MedicalFee: commonUtility.setDecimal(medicalFee),
			GrandTotal: params2.GrandTotal,
			GrandTotalInWords: numberToWords.toWords(params2.GrandTotal).toUpperCase() + " " + params1.currencyName + " Only",
			currentDate: commonUtility.formatDate(commonUtility.getCurrentDate("YYYY-MM-DDTHH:mm:ss"), "DD/MM/YYYY"),
			globalAssetURL: commonUtility.assetURLByMission("global"),
			// frontendURL: commonUtility.frontendURLByMission(params2.client, "", params2.languageCode),
			currentYear: commonUtility.getCurrentDate("YYYY")
		}
	};
};

/**
 * This function is used to convert decimal amout to word
 * @param {number} n The data is decimal
 * @returns {Object} Return the string
 */
let withDecimal = (n)=> {
	let nums = n.toString().split(".");
	let whole = numberToWords.toWords(nums[0]).toUpperCase();
	if (nums.length == 2 && parseInt(nums[0])>0) {
		let fraction = numberToWords.toWords(nums[1]).toUpperCase();
		return whole + " DOLLARS AND " + fraction + " CENTS ONLY";
	} else if(parseInt(nums[0]) < 1) {
		return numberToWords.toWords(nums[1]).toUpperCase() + " CENTS ONLY";
	} else{
		return whole.toUpperCase() + " DOLLARS ONLY";
	}
};
function formatQCReport(result) {
	let formattedArray = [];
	if(result && result.length > 0) {
		result.map((resultObj) => {
			const type = resultObj.CategoryTypeConcat;
			delete resultObj["CategoryTypeConcat"];
			const srNo = resultObj["S.No"];
			delete resultObj["S.No"];
			if(formattedArray.filter(e => e["S.No"] === type).length > 0) {
				formattedArray.push(Object.assign({ "S.No": srNo }, resultObj));
			} else {
				formattedArray.push(Object.assign({ "S.No": type }, {}));
				formattedArray.push(Object.assign({ "S.No": srNo }, resultObj));
			}
		});
	}
	return formattedArray;
}

module.exports.getAppointmentReport = async function (ctx) {

	try {

		if (ctx.meta.details.employee.client) {
			ctx.params.client = ctx.meta.details.employee.client;
		}
		if (ctx.meta.details.employee.multitenancyId) {
			ctx.params.multitenancyId = ctx.meta.details.employee.multitenancyId;
		}
		if (ctx.meta.details.employee.cultureCode) {
			ctx.params.cultureCode = ctx.meta.details.employee.cultureCode;
		}
		if (ctx.meta.details.employee.employeeId) {
			ctx.params.employeeId = ctx.meta.details.employee.employeeId;
		}

		ctx.params.downloadButtonFlag = 0;

		let allreport = [];
		allreport = await reportRepository.getAppointmentReport(ctx.params);

		if (allreport.length === 0) {
			//return new response.error.APIError(statusCode.HttpStatus[404].NOT_FOUND);
			return {
				data: { data: [], columnsHeaders: [] },
				message: "No Records Found",
				status: "FALSE",
				statusCode: 404
			};
		}

		let responseData = {
			columnsHeader: [],
			data: []
		};

		if (allreport && allreport.length > 0) {
			let result = commonUtility.formatArrayForWorksheet(allreport);
			const headerCol = result[0];
			result = result.slice(1);

			result = result.map(r => {
				r["Full Name"] = encryption.decrypt(r["Full Name"], appConfiguration.PI_SALT);
				return r;
			});

			responseData.columnsHeader = headerCol;
			responseData.data = result;

			return response.success.send(ctx, { data: responseData });
		}
	} catch (err) {
		this.logger.error("Error: ", err);
	}

};

module.exports.downloadAppointmentReport = async function (ctx) {

	if (ctx.meta.details.employee.client) {
		ctx.params.client = ctx.meta.details.employee.client;
	}
	if (ctx.meta.details.employee.multitenancyId) {
		ctx.params.multitenancyId = ctx.meta.details.employee.multitenancyId;
	}
	if (ctx.meta.details.employee.cultureCode) {
		ctx.params.cultureCode = ctx.meta.details.employee.cultureCode;
	}
	if (ctx.meta.details.employee.employeeId) {
		ctx.params.employeeId = ctx.meta.details.employee.employeeId;
	}

	ctx.params.pageCount = ctx.params.totalRecords;
	ctx.params.downloadButtonFlag = 1;
	let reportFormat = ctx.params.reportformat;

	const allreport = await reportRepository.getAppointmentReport(ctx.params);

	if (allreport && allreport.length > 0 && allreport[0] && commonUtility.checkMessage(allreport[0], "401")) {
		throw new response.error.APIError(statusCode.HttpStatus[401].UNAUTHORIZED);
	}

	if (allreport && allreport.length > 0) {
		let result = commonUtility.formatArrayForWorksheet(allreport);
		const headerCol = result[0];
		result = result.slice(1);

		result = result.map(r => {
			r["Full Name"] = encryption.decrypt(r["Full Name"], appConfiguration.PI_SALT);
			return r;
		});

		if (reportFormat.toLowerCase() == "pdf") {
			const pdfBuffer = await generatePDFReport({
				name: ctx.params.displayName,
				result: result,
				orientation: ctx.params.orientation,
				header: headerCol
			});
			return commonUtility.bufferStream(pdfBuffer);
		} else {
			const excelBuffer = await generateExcelReport({
				name: ctx.params.displayName,
				result: result,
			});
			return commonUtility.bufferStream(excelBuffer);
		}
	} else {
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND });
	}
};


/**
 * This function generate pdf report
 * @param {String} name Report Name
 * @param {Object} result Db result
 * @returns {Promise<ReadStream>} Returns read stream
 */
const generatePDFReport = async ({ name, result, orientation, header }) => {
	const template = rootPath + "/public/template/report.hbs";
	return new Promise((resolve, reject) => {
		fs.readFile(template, "utf-8", async (err, file) => {
			if (err) reject(err);
			const hTemplate = handlebar.compile(file);
			const dynamicHtml = hTemplate({
				reportName: name.toUpperCase(),
				header: header,
				rows: result
			});
			const pdf = await commonUtility.generatePDF(dynamicHtml, orientation);
			resolve(pdf);
		});
	});
};

module.exports.getBiographicDetails = async function (ctx) {
	if (ctx.meta.details.employee.client) {
		ctx.params.client = ctx.meta.details.employee.client;
	}
	if (ctx.meta.details.employee.multitenancyId) {
		ctx.params.multitenancyId = ctx.meta.details.employee.multitenancyId;
	}
	if (ctx.meta.details.employee.cultureCode) {
		ctx.params.cultureCode = ctx.meta.details.employee.cultureCode;
	}
	if (ctx.meta.details.employee.employeeId) {
		ctx.params.employeeId = ctx.meta.details.employee.employeeId;
	}

	ctx.params.downloadButtonFlag = 0;
	delete ctx.params.format;
	const allreport = await reportRepository.getReport(ctx.params);
	if(allreport && allreport.length > 0 && allreport[0] && commonUtility.checkMessage(allreport[0], "401")) {
		throw new response.error.APIError( statusCode.HttpStatus[401].UNAUTHORIZED);
	}
	let responseData = {
		columnsHeader: [],
		data: []
	};
	if (allreport && Number.isInteger(allreport.length)) {
		if (allreport.length > 0) {
			let result = commonUtility.formatArrayForWorksheet(allreport);
			const headerCol = result[0];
			result = result.slice(1);
			if (commonUtility.strictCompare(ctx.params.name, "qcreport")) {
				headerCol.splice(headerCol.indexOf("CategoryTypeConcat"), 1);
				result = formatQCReport(result);
			}
			if (commonUtility.strictCompare(ctx.params.name, "immigrationReceipt") || commonUtility.strictCompare(ctx.params.name, "visaFeeTally")) {
				headerCol.splice(headerCol.indexOf("RowNum"), 1);
			}
			responseData.columnsHeader = headerCol;
			responseData.data = result;
		}
	}
	return response.success.send(ctx, { data: responseData });
};
/**
 * This function generates excel report
 *
 * @param {String} name Report Name
 * @param {Object} result Db result
 * @param {Object} ctx Context
 * @returns {Promise<ReadStream>} Returns create read stream
 */
let generateExcelReport = async ({ name, result }) => {
	const ws = xlsx.utils.json_to_sheet(result);
	const wb = xlsx.utils.book_new();
	xlsx.utils.book_append_sheet(wb, ws, name);
	const buffer = xlsx.write(wb, { type: "buffer" });
	return buffer;
};
