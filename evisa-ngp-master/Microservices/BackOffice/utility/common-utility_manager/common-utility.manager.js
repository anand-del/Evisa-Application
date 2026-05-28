/* eslint-disable require-jsdoc */
/**
 * @module CommonUtility
 * @description Library for common utils
 * @author KenySushant
 */
const { Readable } = require("stream");
const util = require("util");
const uuid = require("uuid/v4");
const extraUtils = require("utility");
const fastStringify = require("fast-safe-stringify");
const moment = require("moment");
const { configurationFactory } = require("../../factories");
const http = require("request-promise");
const response = require("./../response_manager");
const encryption = require("./../encryption_manager");
const statusCode = require("./../status-code_manager");
const DEFAULT_TIME_FORMAT = "YYYY-MM-DD HH:mm:ss:SSS";
const DATE_REGEX = "^\\d{4}-\\d{2}-\\d{2}$";
const pdf = require("html-pdf");
const PDFMerger = require("pdf-merger-js");
const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");
const xlsx = require("xlsx");
const hummus = require("muhammara");
const memoryStreams = require("memory-streams");
const configuration = configurationFactory();
const DECIMAL = 2;
const appConfig = configurationFactory().app_config;

/**
 * Return true if required fields are present
 *
 * @method validateRequiredFields
 * @param {Object} requiredFields Object of required fields e.g. { name: "Lorem", "age": 99 }
 * @returns {Boolean} True if the required fields are present, else throw an error
 */
const validateRequiredFields = (requiredFields) => {
	if (!util.isObject(requiredFields)) {
		throw new Error("'requiredFields' must be an object");
	}

	if (
		Object.values(requiredFields).includes(undefined) ||
		Object.values(requiredFields).includes(null) ||
		Object.values(requiredFields).includes("")
	) {
		// eslint-disable-next-line no-unused-vars
		const missingFields = Object.keys(requiredFields).filter(e => {
			if (!requiredFields[e]) {
				return true;
			}
		});

		throw new response.error.APIError(statusCode.HttpStatus[400].BAD_REQUEST);
	}

	return { success: true };
};

/**
 * Pass Object Or Array Or String Or Number and find if it is empty or not, Null Or Undefined also gives false
 *
 * @param  {Object} data Data to be checked against
 * @return {Boolean} True if data is not empty; otherwise false
 */
const checkIfDataExists = (data) => {
	let flagDataExists;
	if (data === 0 ? "0" : data) {
		switch (data.constructor) {
			case Object:
				flagDataExists = !!Object.keys(data).length;
				break;
			case Array:
				flagDataExists = !!data.length;
				break;
			default:
				flagDataExists = true;
				break;
		}
		if (flagDataExists) {
			return true;
		}
		return false;
	}
	return false;
};

/**
 * Pass minimum and maximum number and get random number
 *
 * @param {Number} min Minimum value
 * @param {Number} max Maximum value
 * @returns {Number} Random number
 */
const getRandomNumber = function (min, max) {
	// Data validation
	this.validateRequiredFields({ min, max });

	if (!util.isNumber(min) || !util.isNumber(max)) {
		throw new Error("'min', 'max' must be numbers");
	}

	return Math.floor(Math.random() * (max - min + 1)) + min;
};

/**
 * Get Random String
 *
 * @returns {String} Random String
 */
const getRandomString = () => Math.random().toString(36).substring(2);

/**
 * Check if the number is a magic number
 *
 * @param {Number} number Number to check if it's a magic number
 * @returns {Number} Magic Number
 */
const validateMagicNumber = number => Object.values(configuration.magicNumbers).includes(number);

/**
 * Get document from magic number
 *
 * @param {Buffer} file File Buffer
 * @returns {String} Document
 */
const getDocumentFromMagicNumber = (file) => {
	// Data validation
	this.validateRequiredFields({ file });

	if (!util.isBuffer(file)) {
		throw new Error("File type must be a buffer");
	}

	const magic = file.toString("hex", 0, 4);

	if (!this.validateMagicNumber(magic)) {
		throw new Error("Unknown file type");
	}

	const { magicNumbers } = configuration;

	return Object.keys(magicNumbers).find(key => magicNumbers[key] === magic);
};

/**
 * Get Unique ID
 *
 * @returns {String} Unique ID
 */
const getUniqueID = () => uuid();

/**
 * Check if an array is empty or not
 *
 * @param {Array} array Array
 * @returns {Boolean} True if array is empty; otherwise false
 * @description Returns true if the array is empty
 */
const isEmptyArray = (array = []) => util.isArray(array) ? Boolean(array.length) : (function () { throw new Error("Data must be an array"); }());

/**
 * Stringify object
 *
 * @param {Object} object Object to be stringified
 * @returns {String} Object in form of string
 */
const stringify = (object = {}) => {
	try {
		return fastStringify(object);
	} catch (e) {
		throw new Error("Data must be an object");
	}
};

/**
 * Check if the string is stringified JSON
 *
 * @param {String} data String to be checked
 * @returns {Boolean} True if object is JSON; otherwise false
 */
const safeParseToJSON = (data) => {
	try {
		return JSON.parse(data);
	} catch (error) {
		return false;
	}
};

/**
 * Format data for creating an excel workbook's worksheet
 *
 * @param {Array} array Array of Objects
 * @returns {Array} Formatted array as worksheet
 *
 * @example
 *
 * const array = [
 *    { name: "foo", email: "foo@ahem.email" },
 *    { name: "xoo", email: "xoo@ahem.email" }
 * ];
 *
 *    const worksheetArray = utilities.formatArrayForWorksheet(array);
 *
 *    console.log(worksheetArray);
 *
 *    O/P:
 *  ----
 *    [
 *        ["name", "email"],
 *        ["foo", "foo@ahem.email"],
 *        ["xoo", "xoo@ahem.email"]
 *  ]
 */
const formatArrayForWorksheet = (array) => {
	let formatArray = [];
	formatArray.push(Object.keys(array[0]));
	array.map(e => {
		let formattedObj = {};
		for (let [key, value] of Object.entries(e)) {
			let obj = {};
			if (["Applicant Name", "Passport Number", configuration.app_config.thaiExtTranslation.ApplicantName, configuration.app_config.thaiExtTranslation.PassportNo, configuration.app_config.thaiExtTranslation.WebRefNo, configuration.app_config.spanishTranslation.ApplicantName, configuration.app_config.spanishTranslation.PassportNo].indexOf(key) > -1) {
				obj[key] = value ? encryption.decrypt(value, configuration.app_config.PI_SALT) : null;
				Object.assign(formattedObj, obj);
			} else {
				obj[key] = value;
				Object.assign(formattedObj, obj);
			}
		}
		formatArray.push(formattedObj);
	});
	return formatArray;
};

/**
 * Generates and returns OTP
 *
 * @returns {Number} OTP
 */
const generateOTP = () => Math.floor(Math.random() * 90000) + 10000;

/**
 * Capitalize first letter of string
 *
 * @param {String} str String whose letter is to be capitalized
 * @returns {String} With the capital first letter
 *
 * @example
 * const string = "foo";
 * console.log(this.capitalizeFirstLetter(string)); // Foo
 */
const capitalizeFirstLetter = str => str.charAt(0).toUpperCase() + str.slice(1);


/**
 * Extracts data from Stored Procedure's Output
 *
 * @param {Object} data Data returned from Stored Procedure call
 *
 * @param {boolean} isMultipleRecordset Data returned from Stored Procedure call
 *
 * @returns {any} Return Array if the data is present else null
 */
const extractDataFromSPOutput = (data, isMultipleRecordset = false) => checkIfDataExists(data) ? isMultipleRecordset ? data.recordsets : data.recordset : null;

/**
 * Extracts SqlOutput from Stored Procedure's Output
 *
 * @param {Object} data Data returned from Stored Procedure call
 *
 * @returns {any} Return SQL Output
 */
const extractSqlOutputFromSPOutput = (data) => {
	if (checkIfDataExists(data)) {
		return (data.recordset && data.recordset.length > 0) ?
			(Object.prototype.hasOwnProperty.call(data.recordset[0], "SqlOutput")) ? data.recordset[0].SqlOutput : null : null;
	}
	return null;
};

/**
 * Extracts Rows Affected from SQL Query Output
 *
 * @param {Object} data Data returned from query output
 *
 * @returns {any} Return number of rows affected
 */
const extractRowsAffectedFromQueryOutput = data => checkIfDataExists(data) ? data.rowsAffected.length : 0;

/**
 * Extracts data from SQL Queries Output
 *
 * @param {Object} data Data returned from Stored Procedure call
 *
 * @param {boolean} isSingleRecord Data returned from Stored Procedure call
 *
 * @returns {any} Return Array if the data is present else null
 */
const extractDataFromQueryOutput = data => checkIfDataExists(data) ? data.recordset : null;


const extractMultiDataFromQueryOutput = data => checkIfDataExists(data) ? data.recordsets : null;

/**
 * Extracts data from SQL Queries Output
 *
 * @param {Object} data Data returned from Stored Procedure call
 *
 * @returns {any} Return Array if the data is present else null
 */
const extractSingleDataFromQueryOutput = data => checkIfDataExists(data) ? data.recordset[0] : null;

/**
 * Extracts data from SQL Queries Output
 *
 * @param {Object} data Data returned from Stored Procedure call
 *
 * @returns {Boolean} Return true if data inserted else false
 */
const checkIfDataInsertedInSQL = data => data.rowsAffected && data.rowsAffected.length;

/**
 * Get current date
 *
 * @param {String} format Date format
 *
 * @returns {Date} Date
 */
const getCurrentDate = (format = DEFAULT_TIME_FORMAT) => moment.utc(new Date()).format(format);

/**
 * Format date
 *
 * @param {Date} date Date
 * @param {String} format Date Format
 *
 * @return {Date} New formatted date
 */
const formatDate = (date = new Date(), format = DEFAULT_TIME_FORMAT) => {
	if (!Date.parse(date) && isEqualArray(Object.keys(date), ["year", "month", "day"])) {
		date = new Date(Object.values(date).toString().replace(new RegExp(",", "ig"), "-"));
	}
	return moment(date,format).format(format);
};

/**
 * Convert Date to UTC Format
 *
 * @param {Date} date Date
 *
 * @returns {Date} UTC Date
 */
const convertDateInUTC = date => moment.utc(date).format(DEFAULT_TIME_FORMAT);

/**
 * Append Date time in UTC
 *
 * @param {Date} date Date
 *
 * @returns {Date} DateTime with UTC Date
 */
const appendTimeDateInUTC = (date = new Date()) => moment
	.utc(date + " " + moment.utc().format("HH:mm:ss:SSS"))
	.format(DEFAULT_TIME_FORMAT);

/**
 * Get random element from an array
 *
 * @param {Array} array Array to get random element from
 *
 * @returns {any} Random array element
 *
 * @example
 * const array = ['suriname', 'thailand'];
 * console.log(getRandomElementFromArray(array)); // suriname
 */
const getRandomElementFromArray = (array = []) => array[Math.floor(Math.random() * array.length)];

/***
 * Subtracts date by no of unit passed
 *
 * @param {Date} date Date
 * @param {int} no of units
 * @param {String} unit subtraction by unit day, minths, years
 * @returns {moment.Moment} return subtracted date
 */
const subtractDate = (date, no, unit) => moment(date,DEFAULT_TIME_FORMAT).subtract(no, unit).format(DEFAULT_TIME_FORMAT);

/**
 * Get all clients from configuration
 *
 * @returns {Array} All the clients from the configuration
 *
 * @example
 * console.log(commonUtility.getAllClients());
 *
 * [
 * 	 { name: 'suriname', multitenancyId: 1 },
 *   { name: 'thailand', multitenancyId: 2 },
 *   { name: 'cze', multitenancyId: 3 }
 * ]
 */
const getAllClients = () => configuration.clients.map(e => {
	return { name: e.name, multitenancyId: e.id };
});


/**
 * @param {any} binary Buffer
 * @returns {any} ReadableInstanceStream Readable
 */
const bufferToStream = (binary) => {
	return new Readable({
		/**
		 * @returns {any} undefined
		 */
		read() {
			this.push(binary);
			this.push(null);
		}
	});
};

/**
 * Convert array to object
 *
 * @param {Array} data Array of Objects
 * @returns {Object} Cleaned and formatted Taiger result
 *
 * @example
 * const cleanedResults = [{ foo: 'xyz' }, { xoo: 'pqr' }];
 * const results = convertTaigerResultsArrayToObject(cleanedResults); // { foo: xyz, xoo: pqr }
 */
const convertArrayToObject = (data) => {
	const object = {};
	let length = data.length;
	while (length--) {
		object[Object.keys(data[length])[0]] = data[length][Object.keys(data[length])[0]];
	}
	return object;
};

/**
 * Create update table statement
 *
 * @param {String} tableName Table Name to be updated
 * @param {Object} data Data to be updated
 * @param {String} updatedBy Updated By
 * @param {Object} whereObj Where condition
 * @param {String} Output output
 *
 * @returns {String} Update statement
 */
const createUpdateStatement = (tableName, data, updatedBy, whereObj, Output) => {
	data.ModifiedBy = updatedBy;
	data.ModifiedDateTime = getCurrentDate();
	let query = "UPDATE " + tableName + " SET ";
	const KeyList = Object.keys(data);
	let val = [];
	for (let i = 0; i < KeyList.length; i++) {
		query += (i ? "," : "") + KeyList[i] + "=@" + KeyList[i];
		val.push({ key: KeyList[i], value: data[KeyList[i]] });
	}

	if (Output) {
		query += " Output Inserted." + Output;
	}

	if (whereObj) {
		query += " WHERE ";
		if (!Array.isArray(whereObj)) {
			query += whereObj.key + " = '" + whereObj.value + "'";
		} else {
			for (let i = 0; i < whereObj.length; i++) {
				query += (i ? " AND " : "") + whereObj[i].key + " = '" + whereObj[i].value + "'";
			}
		}
	}

	return ({ query: query, val: val });
};

/**
 * @param {fileName} fileName to get extension
 * @returns {Array} file extensions
 */
const getfileExtenion = fileName => fileName.split(".");

/**
 * This function retusn date in json format eg: {"year":2020,"month":4,"day":27}
 * @param {Date}date: The date to be formatted
 * @returns {{month:number, year:number, day:number}}: Returns date in json format
 */
const getDateInJSON = (date) => {
	date = formatDate(date, "YYYY-MM-DD");
	const dateVal = date.split("-");
	return {
		year: parseInt(dateVal[0]),
		month: parseInt(dateVal[1]),
		day: parseInt(dateVal[2])
	};
};

/**
 * This function converts date Obj in date format
 * @param {Object} dateObj: This is the date object
 * @returns {string}: This returns the date object in a date format
 */
const convertJSONInDate = dateObj => (dateObj.year + "-" + ("0" + dateObj.month).slice(-2) + "-" + ("0" + dateObj.day).slice(-2));

/**
 * Strict Compare
 * @param {number} val1 value as string or number
 * @param {number} val2 value as string or number
 * @returns {boolean} return true if matched
 */
const strictCompare = (val1, val2) => (val1.toString().toLowerCase() === val2.toString().toLowerCase());

/**
 * To get the buffer data
 * @param {any} stream: file stream
 * @returns {Promise} return buffer
 */
const getBufferData = (stream) => {
	return new Promise((resolve, reject) => {
		let readStream = stream;
		let chunks = [];

		readStream.on("error", err => {
			reject(err);
		});

		readStream.on("data", chunk => {
			chunks.push(chunk);
		});

		readStream.on("end", () => {
			resolve(Buffer.concat(chunks));
		});
	});
};
/**
 * This method validate the captcha
 * @param {string} captcha catchta key
 * @param {string} ipAddress ipAddress
 * @returns {any} returns the result
 */
const validatecaptcha = (captcha, ipAddress) => {
	let secretKey = configuration.app_config.recaptcha.recaptchaV3SiteKey;
	let verificationUrl = configuration.app_config.recaptcha.siteUrl + secretKey + "&response=" + captcha + "&remoteip=" + ipAddress;

	const response = http({
		json: true,
		uri: verificationUrl
	});
	return response;
};

/**
 * This function generates pdf from the parameters passed
 * @param {any} html The html which need to be converted in stream
 *  @param {string} orientation orientation for the pdf
 * @returns {any}  Returns stream *
 */
const generatePDF = (html, orientation) => {
	const options = {
		childProcessOptions: {
			env: {
				OPENSSL_CONF: "/dev/null",
			},
		},
		orientation: orientation ? orientation : "portrait", format: "A3"
	};
	return new Promise((resolve, reject) => {
		pdf.create(html, options).toBuffer(async function (err, buffer) {
			if (err) {
				reject(err);
			} else {
				resolve(buffer);
			}
		});
	});
};

/**
 * This function generates pdf from the parameters passed
 * @param {any} html The html which need to be converted in stream
 *  @param {Object} options options for pdf
 * @returns {any}  Returns stream *
 */
const generateCustPDF = (html, options) => {
	options.childProcessOptions = {
		env: {
			OPENSSL_CONF: "/dev/null",
		},
	};
	return new Promise((resolve, reject) => {
		pdf.create(html, options).toBuffer(async function (err, buffer) {
			if (err) {
				reject(err);
			} else {
				resolve(buffer);
			}
		});
	});
};

/**
 * This function converts date to date string
 * @param {date} date The date
 * @returns {any}  Returns date string*
 */

const convertDateToString = (date) => {
	let month = "" + (date.getMonth() + 1),
		day = "" + date.getDate(),
		year = date.getFullYear();

	if (month.length < 2) month = "0" + month;
	if (day.length < 2) day = "0" + day;

	return [year, month, day].join("-");
};

/**
 * This function converts date to date string //dd/mm/yy
 * @param {date} date The date
 * @returns {any}  Returns date string*
 */

const convertDateToStringwithSlash = (date) => {
	let month = "" + (date.getMonth() + 1),
		day = "" + date.getDate(),
		year = date.getFullYear();

	if (month.length < 2) month = "0" + month;
	if (day.length < 2) day = "0" + day;

	return [day, month, year].join("/");
};

/**
 * Date regex compare
 * @param {any} date value as string or number
 * @returns {boolean} return true if matched
 */
const dateRegexCompare = (date) => {
	return new RegExp(DATE_REGEX, "g").test(date);
};

/**
 * Date regex compare
 * @param {any} date1 value as string or number
 * @param {any} date2 value as string or number
 * @returns {number} difference in hours
 */
const diff_hours = (date1, date2) => {
	let diff = (new Date(date1).getTime() - new Date(date2).getTime()) / 1000;
	diff /= (60 * 60);
	return Math.abs(Math.round(diff));
};

/**
 * This function generates excel report
 *
 * @param {buffer} buffer buffer file data
 * @returns {stream} Returns read stream
 */
function bufferStream(buffer) {
	let stream = new Readable();
	stream.push(buffer);
	stream.push(null);

	return stream;
}

/**
 * This function generates excel report
 *
 * @param {object} obj result object
 * @returns {object} Returns sql output object
 */
const extractSqlOutputFromObject = (obj) => {
	return Object.prototype.hasOwnProperty.call(obj, "SqlOutput") ? obj.SqlOutput : null;
};

/**
 * This function generates excel report
 *
 * @param {object} result result object
 * @param {string} message message string
 * @returns {boolean} Returns true or false
 */
const checkMessage = (result, message) => {
	return extractSqlOutputFromObject(result) ? strictCompare(extractSqlOutputFromObject(result), message) : null;
};

/**
 * Check if two arrays are equal
 *
 * @param {object} array1 Array
 * @param {object} array2 Array
 * @returns {boolean} True if array are equal
 */
const isEqualArray = (array1, array2) => {
	return array1.sort().toString() === array2.sort().toString();
};

/**
 * Convert HTML to PDF
 *
 * @param {string} htmlPath Path of the HTML. It could be URL/Local_Path
 * @returns {any} Buffer of the PDF
 */
const getPDFBufferFromHTML = async (htmlPath) => {
	const html = "file:///" + htmlPath;
	const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox"] });
	const page = await browser.newPage();
	await page.goto(html, { waitUntil: "networkidle0" });
	const buffer = await page.pdf({ format: "A4" });
	await browser.close();
	return buffer;
};
const getPDFBufferFromHTMLDownload = async (htmlPath) => {
	//const html = "file:///" + htmlPath;
	const browser = await puppeteer.launch({ headless: true ,args: ["--no-sandbox"] });
	const page = await browser.newPage();
	await page.setContent(htmlPath);
	//await page.goto(html, { waitUntil: "networkidle0" });
	const buffer = await page.pdf({  portrait: true,format: "A3" });
	await browser.close();
	return buffer;
};
const getPDFBufferFromHTMLTest = async (htmlPath) => {
	//const html = "file:///" + htmlPath;
	const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox"] });
	const page = await browser.newPage();
	await page.setContent(htmlPath);
	//await page.goto(html, { waitUntil: "networkidle0" });
	const buffer = await page.pdf({  landscape: true,format: "A4" });
	await browser.close();
	return buffer;
};
/**
 * Creates/Writes a file from buffer
 * @param {*} buffer Buffer
 * @param {*} destination File
 * @returns {void}
 */
const writeFileFromBuffer = async (buffer, destination) => {
	await fs.promises.writeFile(destination, buffer);
};

/**
 * Merge PDFs
 * @param {*} sourcePDFs Path of PDFs to be merged in array
 * @param {*} destination Destination where the PDF is to be saved
 * @returns {Promise} Promise which merge the PDF once resolved
 */
const mergePDFs = async (sourcePDFs, destination) => {
	const merger = new PDFMerger();
	for (let i = 0; i < sourcePDFs.length; i++) {
		merger.add(sourcePDFs[i]);
	}
	await merger.save(destination);
	return true;
};

/**
 * Paths of Application Forms based on Clients
 * @param {string} client Client Name
 * @param {string} cultureCode Culture Code
 * @returns {Array} Paths of Application Forms based on Clients
 */
const getApplicationForms = async (client, cultureCode) => {
	const formsDirectory = path.join(__dirname, "..", "..", "templates", client, "application_form", cultureCode);
	const files = await fs.promises.readdir(formsDirectory);

	const templates = files.filter(e => {
		return e.endsWith(".html");
	});

	const paths = templates.map(e => {
		return path.join(formsDirectory, e);
	});

	return paths;
};

/**
 * Create update table statement
 *
 * @param {String} tableName Table Name to be updated
 * @param {Object} data Data to be updated
 * @param {String} updatedBy Updated By
 * @param {Object} Output output
 *
 * @returns {String} Update statement
 */
const createInsertStatement = (tableName, data, updatedBy, Output) => {
	data.CreatedDateTime = getCurrentDate();
	data.ModifiedBy = updatedBy;
	data.CreatedBy = updatedBy;
	//data.ModifiedDateTime = getCurrentDate();
	const KeyList = Object.keys(data);
	let query = "INSERT INTO " + tableName + "(";
	let values = " VALUES(";
	let added = false;
	let val = [];
	for (let i = 0; i < KeyList.length; i++) {
		if ((typeof data[KeyList[i]] == "number" && data[KeyList[i]] != null) || (data[KeyList[i]] != "" && data[KeyList[i]] != null)) {
			if (added) {
				query += ",";
				values += ",";
			}
			query += KeyList[i];
			values += "@" + KeyList[i];
			val.push({ key: KeyList[i], value: data[KeyList[i]] });
			added = true;
		}
	}
	query += ")";
	if (Output) {
		query += " Output Inserted." + Output;
	}

	query += values + " )";

	return ({ query: query, val: val });
};

/**
 * The function is used to call the external API/webserice
 * @param {Object} options This object contains the data to be passed in the request
 * @return {Object} responseBody Returns the response form the API/webservice
 */
const externalAPICall = async (options) => {
	let responseBody = "";
	await http(options)
		.then(function (body) {
			// POST succeeded...
			responseBody = [true, body];
		})
		.catch(function (err) {
			responseBody = [false, err.error];
		});
	return responseBody;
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

/**
 * @param {Array} bufferArray of Array Buffers
 * @returns {*} Combined Array Buffer
 */
const combinePDFBuffers = (bufferArray) => {
	return new Promise((resolve, reject) => {
		try {
			let firstBuffer = bufferArray[0];
			if (bufferArray.length > 0) {
				bufferArray.shift();
				Promise.all(bufferArray.map(async (el, ind) => {
					let outStream = new memoryStreams.WritableStream();
					let firstPDFStream = new hummus.PDFRStreamForBuffer(firstBuffer);
					let secondPDFStream = new hummus.PDFRStreamForBuffer(el);
					let pdfWriter = hummus.createWriterToModify(firstPDFStream, new hummus.PDFStreamForResponse(outStream));
					pdfWriter.appendPDFPagesFromPDF(secondPDFStream);
					pdfWriter.end();
					firstBuffer = outStream.toBuffer();
					outStream.end();
				}));
			}
			resolve(firstBuffer);
		}
		catch (e) {
			throw new Error("Error during PDF combination: " + e.message);
		}
	});
};

/**
 * Function to convert image to pdf. Replacement of image-to-pdf npm
 * @param { Array } paths image files
 * @param { string } resultPath output path
 * @returns  { string } resultPath
 */
const imagesToPdf = async (paths, resultPath) => {
	if (!Array.isArray(paths) || paths.length === 0) {
	  throw new Error("Must have at least one path in array");
	}
	const pdfWriter = hummus.createWriter(resultPath);
	paths.forEach(path => {
	  const { width, height } = pdfWriter.getImageDimensions(path);
	  const page = pdfWriter.createPage(0, 0, width, height);
	  pdfWriter.startPageContentContext(page).drawImage(0, 0, path);
	  pdfWriter.writePage(page);
	});
	pdfWriter.end();
	return resultPath;
};

const createInsertStatementForHistory = (tableName, data, Output) => {
	const KeyList = Object.keys(data);
	let query = "INSERT INTO " + tableName + "(";
	let values = " VALUES(";
	let added = false;
	let val = [];
	for (let i = 0; i < KeyList.length; i++) {
		if ((typeof data[KeyList[i]] == "number" && data[KeyList[i]] != null) || (data[KeyList[i]] != "" && data[KeyList[i]] != null)) {
			if (added) {
				query += ",";
				values += ",";
			}
			query += KeyList[i];
			values += "@" + KeyList[i];
			val.push({ key: KeyList[i], value: data[KeyList[i]] });
			added = true;
		}
	}
	query += ")";
	if (Output) {
		query += " Output Inserted." + Output;
	}
	query += values + " )";
	return ({ query: query, val: val });
};
const setDecimal = (number) => parseFloat(number).toFixed(DECIMAL);
const frontendURLByMission = (mission, routeUrl, languageCode) => appConfig.angular.root_url.replace("{mission}", mission).replace("{languageCode}", languageCode) + routeUrl;

/**
 * This function return the frontend URL by mission
 * @param {string} mission: The mission
 * @returns {string} returns generated URL by mission
 */
const assetURLByMission = (mission) => appConfig.asset_url.replace("{mission}", mission);


module.exports = {
	subtractDate,
	validateRequiredFields,
	checkIfDataExists,
	getRandomNumber,
	validateMagicNumber,
	getDocumentFromMagicNumber,
	setDecimal,
	getUniqueID,
	isEmptyArray,
	safeParseToJSON,
	formatArrayForWorksheet,
	stringify,
	generateOTP,
	capitalizeFirstLetter,
	extractDataFromSPOutput,
	extractDataFromQueryOutput,
	extractMultiDataFromQueryOutput,
	checkIfDataInsertedInSQL,
	formatDate,
	convertDateInUTC,
	getCurrentDate,
	appendTimeDateInUTC,
	getRandomString,
	getRandomElementFromArray,
	getAllClients,
	bufferToStream,
	extractSqlOutputFromSPOutput,
	extractRowsAffectedFromQueryOutput,
	convertArrayToObject,
	createUpdateStatement,
	getfileExtenion,
	...util,
	...extraUtils,
	getDateInJSON,
	convertJSONInDate,
	strictCompare,
	getBufferData,
	validatecaptcha,
	generatePDF,
	convertDateToString,
	convertDateToStringwithSlash,
	dateRegexCompare,
	diff_hours,
	bufferStream,
	extractSingleDataFromQueryOutput,
	checkMessage,
	isEqualArray,
	getPDFBufferFromHTML,
	writeFileFromBuffer,
	mergePDFs,
	getApplicationForms,
	createInsertStatement,
	externalAPICall,
	generateExcelReport,
	combinePDFBuffers,
	generateCustPDF,
	imagesToPdf,
	getPDFBufferFromHTMLTest,
	getPDFBufferFromHTMLDownload,
	createInsertStatementForHistory,
	frontendURLByMission,
	assetURLByMission
};
