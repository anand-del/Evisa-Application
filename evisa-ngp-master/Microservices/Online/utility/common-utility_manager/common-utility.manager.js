/**
 * @module CommonUtility
 * @description Library for common utils
 * @author KenySushant
 */
const { Readable } = require("stream");
const util = require("util");
const uuid = require("uuid/v4");
const moment = require("moment");
const crypto = require("crypto");
const pdf = require("html-pdf");
const request = require("request-promise");
const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");
const pdfTK = require("pdf-merge");
const PDFMerger = require("pdf-merger-js");

const { encryption } = require("../index");
const extraUtils = require("utility");
const fastStringify = require("fast-safe-stringify");
const { configurationFactory } = require("../../factories");
const DEFAULT_TIME_FORMAT = "YYYY-MM-DD HH:mm:ss:SSS";
const DECIMAL = 2;
const appConfig = configurationFactory().app_config;
const DATE_REGEX = "^\\d{4}-\\d{2}-\\d{2}$";
const PRE_CHECK_CONDITION = "\"vascode\":\"docprechk\"";
const hummus = require("muhammara");
const memoryStreams = require("memory-streams");
const bwipjs = require("bwip-js");
const iv = Buffer.alloc(16);
const configSalt = configurationFactory().app_config.encryption.config_salt;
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
		const missingFields = Object.keys(requiredFields).filter(e => {
			if (!requiredFields[e]) {
				return true;
			}
		});

		throw new Error(`Required fields missing; Missing fields: ${missingFields.toString().replace(new RegExp(",", "ig"), ", ")}`);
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
const getRandomNumber = (min, max) => {
	// Data validation
	validateRequiredFields({ min, max });

	if (!util.isNumber(min) || !util.isNumber(max)) {
		throw new Error("'min', 'max' must be numbers");
	}

	return Math.floor(Math.random() * (max - min + 1)) + min;
};

/**
 * Check if the number is a magic number
 *
 * @param {Number} number Number to check if it's a magic number
 * @returns {Number} Magic Number
 */
const validateMagicNumber = (number) => Object
	.values(appConfig.magic_numbers)
	.includes(number);

/**
 * Get document from magic number
 *
 * @param {Buffer} file File Buffer
 * @returns {String} Document
 */
const getDocumentFromMagicNumber = (file) => {
	// Data validation
	validateRequiredFields({ file });

	if (!util.isBuffer(file)) {
		throw new Error("File type must be a buffer");
	}

	const magic = file.toString("hex", 0, 4);

	if (!this.validateMagicNumber(magic)) {
		throw new Error("Unknown file type");
	}

	const { magicNumbers } = appConfig.magic_numbers;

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
const isEmptyArray = (array = []) => Array.isArray(array) ? !array.length : (function () { throw new Error("Data must be an array"); }());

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
		return JSON.parse(data);  // @TODO add fast parser
	} catch (error) {
		throw new Error("Data must be an object");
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
const formatArrayForWorksheet = (array) => [Object.keys(array[0]), ...array.map(e => Object.values(e))];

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
const capitalizeFirstLetter = (str) => str.charAt(0).toUpperCase() + str.slice(1);

/**
 * Extracts Rows Affected from SQL Query Output
 *
 * @param {Object} data Data returned from query output
 *
 * @returns {any} Return number of rows affected
 */
const extractRowsAffectedFromQueryOutput = (data) => checkIfDataExists(data) ? data.rowsAffected.length : 0;


/**
 * Extracts data from SQL Queries Output
 *
 * @param {Object} data Data returned from Stored Procedure call
 *
 * @returns {any} Return Array if the data is present else null
 */
const extractSingleDataFromQueryOutput = (data) => checkIfDataExists(data) ? data.recordset[0] : null;

/**
 * Extracts data from SQL Queries Output
 *
 * @param {Object} data Data returned from Stored Procedure call
 *
 * @returns {any} Return Array if the data is present else null
 */
const extractDataFromQueryOutput = (data) => checkIfDataExists(data) ? data.recordset : null;

/**
 * compare with value and null
 *
 * @param {Object} value vaule
 *
 * @returns {any} Return data if the data is present else null
 */
const valueOrNull = (value = null) => value;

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
	return moment(date).format(format);
};

/**
 * Convert Date to UTC Format
 *
 * @param {Date} date Date
 *
 * @returns {Date} UTC Date
 */
const convertDateInUTC = (date = new Date()) => moment.utc(date).format(DEFAULT_TIME_FORMAT);

/**
 * Append Date time in UTC
 *
 * @param {Date} date Date
 *
 * @returns {Date} DateTime with UTC Date
 */
const appendTimeDateInUTC = (date = new Date()) => moment.utc(date + " " + moment.utc().format("HH:mm:ss:SSS"))
	.format(DEFAULT_TIME_FORMAT);

/**
 * Get Random String
 *
 * @returns {String} Random String
 */
const getRandomString = () => Math.random().toString(36).substring(2);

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
 * @returns {string} return subtracted date
 */
const subtractDate = (date, no, unit) => moment(date).subtract(no, unit).format(DEFAULT_TIME_FORMAT);

/***
 * Add date by no of unit passed
 *
 * @param {Date} date Date
 * @param {int} no of units
 * @param {String} unit subtraction by unit day, months, years
 * @returns {moment.Moment} return added date
 */
const addDate = (date, no, unit) => moment(date).add(no, unit).format(DEFAULT_TIME_FORMAT);

/**
 * Strict Compare
 * @param {any} val1 value as string or number
 * @param {number} val2 value as string or number
 * @returns {boolean} return true if matched
 */
const strictCompare = (val1, val2) => (val1.toString().toLowerCase() === val2.toString().toLowerCase());

/**
 *@param {date} date as date
 *@returns {date} return formatted date
**/
const getFormattedDate = (date = new Date) => {
	const months = { "jan": "01", "feb": "02", "mar": "03", "apr": "04", "may": "05", "jun": "06", "jul": "07", "aug": "08", "sep": "09", "oct": "10", "nov": "11", "dec": "12" };
	const dateParts = date && date !== "NA" ? date.split(" ") : "";
	const convertedFormat = dateParts ? dateParts[2] + "-" + months[dateParts[1].toLowerCase()] + "-" + dateParts[0] + "T00:00:00.000Z" : "";
	return convertedFormat ? new Date(convertedFormat) : "";
};

/**
 *@param {string} amPmString as time string
 *@returns {string} return formatted time string
**/
const getFormattedTime = (amPmString) => {
	let d = new Date("1/1/1900 " + amPmString);
	return d.getHours() + ":" + d.getMinutes();
};

/**
 * This function return the frontend URL by mission
 * @param {string} mission: The mission
 * @param {string} routeUrl: The route url to be a appended in the base URL. Please add empty string if routeURL is not available
 * @param {string} languageCode:
 * @returns {string} returns generated URL by mission
 */
const frontendURLByMission = (mission, routeUrl, languageCode) => appConfig.angular.root_url.replace("{mission}", mission).replace("{languageCode}", languageCode) + routeUrl;

/**
 * This function return the frontend URL by mission
 * @param {string} mission: The mission
 * @returns {string} returns generated URL by mission
 */
const assetURLByMission = (mission) => appConfig.asset_url.replace("{mission}", mission);


/**
 * This function is used for generating hash from
 *
 * @param {String} data: Data to be used for generating hash. This is a salt
 * @returns {string} Returns the generated hash
 */
const generateHash = (data) => crypto.createHash("md5").update(data, "utf8").digest("hex").toUpperCase();

/**
 * To get the buffer data
 * @param {any} stream: file stream
 * @returns {Promise} return buffer
 */
const getBufferData = (stream) => {
	return new Promise((resolve, reject) => {
		let readStream = stream;
		let chunks = [];

		readStream.on("error", (err) => {
			reject(err);
		});

		readStream.on("data", (chunk) => {
			chunks.push(chunk);
		});

		readStream.on("end", () => {
			resolve(Buffer.concat(chunks));
		});
	});
};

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
const convertJSONInDate = (dateObj) => (dateObj.year + "-" + ("0" + dateObj.month).slice(-2) + "-" + ("0" + dateObj.day).slice(-2));

/**
 * This function converts date Obj in date format
 * @param {Object} date: This is the date object
 * @returns {string}: This returns the date object in a date format
 */
const convertDateToStringwithSlash = (date) => {
	let month = "" + (date.getMonth() + 1),
		day = "" + date.getDate(),
		year = date.getFullYear();

	if (month.length < 2) month = "0" + month;
	if (day.length < 2) day = "0" + day;

	return [month, day, year].join("/");
};

/**
 * This function is used to replace special character with empty space and trim the result
 * @param {string} string The string to be work on
 * @returns {string} Returns the updated value
 */
const replaceSpecialCharAndTrim = (string) => string.replace(/[^a-zA-Z0-9]/g, " ").trim();

/**
 * This function is used to replace special character with empty space and trim the result

 * @param {number} number The number whose decimal need to be set
 * @returns {number} Returns the updated value
 */
const setDecimal = (number) => parseFloat(number).toFixed(DECIMAL);

/**
 * This function generates pdf from the parameters passed
 * @param {any} html The html which need to be converted in stream
 * @returns {any}  Returns stream *
 */
const generatePDF = (html) => {
	const options = {
		childProcessOptions: {
			env: {
				OPENSSL_CONF: "/dev/null",
			},
		}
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
 * @returns {any}  Returns file path *
 */
const generatePDFFile = (html) => {
	const options = {
		childProcessOptions: {
			env: {
				OPENSSL_CONF: "/dev/null",
			},
		},
		directory: process.cwd()
	};
	return new Promise((resolve, reject) => {
		pdf.create(html, options).toFile(async function (err, res) {
			if (err) {
				reject(err);
			} else {
				resolve(res.filename);
			}
		});
	});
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
 * Extracts data from Stored Procedure's Output
 *
 * @param {Object} obj Data returned from Stored Procedure call
 *
 * @returns {any} Return Array if the data is present else null
 */
const extractSqlOutputFromObject = (obj) => {
	return Object.prototype.hasOwnProperty.call(obj, "SqlOutput") ? obj.SqlOutput : null;
};

/**
 * Checks whether extraction is enabled or not
 *
 * @param {Object} obj The object parameters to bec checked
 * @param {String} isModuleCompleted The flag to check if the module is completed or not (Database column)
 *
 * @returns {any} Return Array if the data is present else null
 */
const isExtractionEnabled = (obj, isModuleCompleted) => {

	return obj && Object.prototype.hasOwnProperty.call(obj, "isExtractionEnabled") && obj.isExtractionEnabled &&
		(!obj[isModuleCompleted] || obj.isReplaced);
};

/**
 * Convert flat object to others
 *
 * @param {Object} obj The object parameters to bec checked
 * @param {Array} fixedColumnArr The array contains column name to be passed in others object
 *
 * @returns {Object} Return Array if the data is present else null
 */
const formatRequest = (obj, fixedColumnArr) => {
	let others = {};
	for (let [key, value] of Object.entries(obj)) {

		if (strictCompare(fixedColumnArr.indexOf(key), -1)) {
			const obj = {};
			obj[key] = value;
			if (key.toLowerCase().indexOf("date") > -1) {
				if (value && value.year && strictCompare(typeof (value), "object")) {
					obj[key] = convertJSONInDate(value);
				} else {
					obj[key] = value;
				}
			}
			Object.assign(others, obj);
		}

		if (key.toLowerCase().indexOf("date") > -1) {
			if (value && value.year && strictCompare(typeof (value), "object")) {
				obj[key] = convertJSONInDate(value);
			} else {
				obj[key] = value;
			}
		}
	}
	return { obj, others };
};
/**
 * Format the response to be send
 *
 * @param {Object} obj The data set from the db
 *
 * @returns {Object} Return formatted object
 */
const formatResponse = (obj) => {

	const othersObj = obj.others ? convertOthersToFlatObj(obj.others) : {};

	Object.assign(obj, othersObj);

	let isValNotNullCtr = 0;
	for (let [key, value] of Object.entries(obj)) {
		if (value) {
			isValNotNullCtr += 1;
		}
		if (value && key.toLowerCase().indexOf("date") > -1) {
			obj[key] = getDateInJSON(value);
		}
	}

	return isValNotNullCtr > 0 ? obj : [];

};
/**
 * Convert others column value to flat object and merge with the parameter object
 *
 * @param {Object} obj The object parameters to bec checked
 *
 * @returns {Object} Return Array if the data is present else null
 */
const convertOthersToFlatObj = (obj) => {
	obj = JSON.parse(obj);
	for (let [key, value] of Object.entries(obj)) {
		const localObj = {};
		localObj[key] = value;
		Object.assign(obj, localObj);
	}
	delete obj["others"];
	return obj;
};
/**
 * The function is used to check the success result
 * @param {Object} result The object received from the database
 * @return {boolean} Return true if the result is successful
 */
const checkSuccess = (result) => {
	return strictCompare(extractSqlOutputFromObject(result), "successfullyadded");
};

/**
 * Extracts data from SQL Queries Output
 *
 * @param {Array} arr This is the array which contains the db result
 *
 * @returns {any} Return Array if the data is present else null
 */
const extractDataFromArr = (arr) => arr && Array.isArray(arr) && arr[0];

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
 * The function is used to call the external API/webserice
 * @param {Object} options This object contains the data to be passed in the request
 * @return {Object} responseBody Returns the response form the API/webservice
 */
const externalAPICall = async (options) => {
	console.log("externalAPICall", options);
	let responseBody = "";
	await request(options)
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
 * This function is used to call external login API
 * @param {String} url This is the URL to be called
 * @param {String} data This is the data to be passed
 * @return {any} Returns the data received from the external API
 */
const callingExternalLoginAPI = async (url, data) => {
	// Call external login API with data passed
	let loginAPIResponse = await externalAPICall({
		method: "POST",
		uri: url,
		form: {
			username: data.email,
			password: data.password,
			missioncode: data.missionCode,
			countrycode: data.residencyCode,
		},
		headers: {}
	});
	if (!loginAPIResponse[0]) {
		return null;
	}
	return JSON.parse(loginAPIResponse[1]);
};
/**
 * This function is used to call external application API
 * @param {String} url This is the URL to be called
 * @param {String} accessToken The token to be passed in the header
 * @param {String} data This is the data to be passed
 * @return {any} Returns the data received from the external API and null if data token is unauthorized adn false if data is not available
 */
const callingExternalApplicationAPI = async (url, accessToken, data) => {

	// Call application API to get passed username applications from external site DB
	const applicationAPIResponse = await externalAPICall({
		method: "POST",
		uri: url,
		json: true,
		body: {
			loginUser: data.email,
			missioncode: data.missionCode,
			countrycode: data.residencyCode
		},
		headers: {
			"Content-Type": "application/json",
			"authorize": accessToken
		}
	});

	// Check whether application exist in external site DB
	if (!applicationAPIResponse || !applicationAPIResponse[1].data) {
		if (applicationAPIResponse[1].status && strictCompare(applicationAPIResponse[1].status, 401) && strictCompare(applicationAPIResponse[1].title, "Unauthorized")) {
			return {};
		}
		return false;
	}

	let externalApplicationResp = applicationAPIResponse[1].data;
	return externalApplicationResp;
};

/**
 * This function is used to call external Master API
 * @param {String} url This is the URL to be called
 * @param {String} data This is the data to be passed
 * @return {any} Returns the data received from the external API
 */
const callingExternalMasterAPI = async (url) => {
	//Call external login API with data passed
	let masterAPIResponse = await externalAPICall({
		method: "GET",
		uri: url,
		headers: {}
	});
	if (!masterAPIResponse[0]) {
		return null;
	}
	return JSON.parse(masterAPIResponse[1]);

};

/**
 * This function used to generate the password hash
 *
 * @returns {String} Unique ID
 */
const getPasswordSALT = () => uuid().replace(/-/g, "");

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

/**
 * Convert HTML to PDF
 *
 * @param {string} htmlPath Path of the HTML. It could be URL/Local_Path
 * @returns {any} Buffer of the PDF
 */
const getPDFBufferFromHTMLPup = async (htmlPath) => {
	// const html = "file:///" + htmlPath;
	try{
		const browser = await puppeteer.launch({ headless: true,args: ["--no-sandbox"] });
		const page = await browser.newPage();
		await page.setContent(htmlPath);
		// await page.goto(html, { waitUntil: "networkidle0" });
		const buffer = await page.pdf({ portrait: true,format: "A4" });
		await browser.close();
		return buffer;
	}catch(error){
		console.log("eVisa pdfgeneration error",error);
		return "";
	}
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
 * Merge PDFs
 * @param {*} sourcePDFs Path of PDFs to be merged in array
 * @param {*} destination Destination where the PDF is to be saved
 * @returns {Promise} Promise which merge the PDF once resolved
 */
const mergePDFsWithPDFTK = async (sourcePDFs, destination) => {
	await pdfTK(sourcePDFs, { output: destination });
};

/**
 * This function used to generate the password hash
 * @param {Object} obj The data object whoch need to chekc for empty data
 * @returns {number} Unique ID
 */
const isEmptyObject = (obj = {}) => !Object.keys(obj).length;


/**
 * This function is used to convert string to date format
 *
 * @param {String} date The string which is to be converted
 * @param {String} stringFormat The date format of the string passed
 *
 * @returns {Date} Date
 */
const convertStringToDate = (date, stringFormat = "DD/MM/YYYY") => moment(date, stringFormat).format(DEFAULT_TIME_FORMAT);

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
 * This method will validate the captcha site address
 * @param {string} recaptcha captha response from front end
 * @param {string} ipAddress remote address to verify
 * @returns {boolean} boolean value
 */
const validateReCaptcha = async (recaptcha, ipAddress) => {
	let url = appConfig.captcha.validate_url
		.replace(/{secretKey}/, appConfig.captcha.recaptchaV3SiteKey)
		.replace(/{recaptcha}/, recaptcha)
		.replace(/{remoteAddress}/, ipAddress);

	let captchaRes = await externalAPICall({
		method: "GET",
		uri: url,
		headers: {}
	});
	if (!captchaRes[0]) {
		//failed
		return false;
	}
	captchaRes = JSON.parse(captchaRes[1]);
	//check if the validation failed
	if (captchaRes.success !== undefined && !captchaRes.success) {
		//failed
		return false;
	}
	return true;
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

/**
 * Function to generate the pdf of the evisa approved
 * @param { string } applicationAlphId applicationAlphId
 * @param { string } filePath path of the file directory
 * @returns  { string } resultPath
 */
const generateEvisaPDF = async (applicationAlphId, filePath) => {
	try {
		return new Promise((resolve, reject) => {
			const htmlMarkupPath = path.join(filePath, "visamarkups/");

			const html = fs.readFileSync(htmlMarkupPath + applicationAlphId + ".html", { encoding: "utf8" });

			const options = {
				format: "A4",
				childProcessOptions: {
					env: {
						OPENSSL_CONF: "/dev/null",
					},
				}
			};

			pdf.create(html, options).toBuffer(async (err, buffer) => {
				if (err) {
					reject(false);
				} else {
					resolve(buffer);
				}
			});
		});
	} catch (error) {
		return false;
	}
};

/**
 * Function to generate the html markup of the evisa approved
 * @param { object } applicantData applicant details
 * @param { string } filePath path of the file directory
 * @param { object } template template of the html
 * @returns  { object } result
 */
const generateHTMLMarkup = async (applicantData, filePath, template) => {

	let resObj = { "res": "", "message": "" };
	try {
		//const templateFilePath = path.join(__dirname, "../../templates/evisa/evisaTemplate.txt");
		const ministryBottomLogo = path.join(__dirname, "../../images/MinistryBottomLogo.jpg");
		const ministryTopLeftLogo = path.join(__dirname, "../../images/MinstryTopLeftLogo.jpg");
		const minstryTopRightLogo = path.join(__dirname, "../../images/MinstryTopRightLogo.jpg");
		const visaStickerImage = path.join(__dirname, "../../images/visa1.jpg");		// to be substituted by database field later
		const htmlMarkupPath = path.join(filePath, "visamarkups/");
		const base64StaticStr = "data:image/jpeg;base64, ";

		if(template) {     //(fs.existsSync(templateFilePath)) {
			let body = template.body;      //fs.readFileSync(templateFilePath, { encoding: "utf8" });
			body = body.replace("@VisaNumber", applicantData.visaNumber);
			body = body.replace("@VisaDOI", applicantData.VisaDOI ? formatDate(applicantData.VisaDOI, "DD-MM-YYYY") : "");
			body = body.replace("@Gender", applicantData.Gender);
			body = body.replace("@FullName", applicantData.FullName);
			body = body.replace("@DOB", applicantData.DOB ? formatDate(applicantData.DOB, "DD/MM/YYYY") : "");
			body = body.replace("@Nationality", applicantData.Nationality.toUpperCase());
			body = body.replace("@PPNumber", applicantData.PPNumber);
			body = body.replace("@PPDOI", applicantData.PPDOI ? formatDate(applicantData.PPDOI, "DD-MM-YYYY") : "");
			body = body.replace("@PPDOE", applicantData.PPDOE ? formatDate(applicantData.PPDOE, "DD-MM-YYYY") : "");
			body = body.replace("@VisaDOE", applicantData.VisaDOE ? formatDate(applicantData.VisaDOE, "DD-MM-YYYY") : "");
			body = body.replace("@VisaStickerPath", base64StaticStr.concat(getbase64String(visaStickerImage)));
			body = body.replace("@QrCodePath", base64StaticStr.concat(await generateBarcode(applicantData.visaNumber)));
			body = body.replace("@MistryBottomLogo", base64StaticStr.concat(getbase64String(ministryBottomLogo)));
			body = body.replace("@MistryTopLeftLogo", base64StaticStr.concat(getbase64String(ministryTopLeftLogo)));
			body = body.replace("@MistryTopRightLogo", base64StaticStr.concat(getbase64String(minstryTopRightLogo)));

			if (!fs.existsSync(htmlMarkupPath)){
				fs.mkdirSync(htmlMarkupPath);
			}
			fs.writeFileSync(htmlMarkupPath + applicantData.applicationAlphId + ".html", body, { encoding: "utf8" });
			resObj = { "res": true, "message": "Visa Template File Saved Successfully" };
		} else {
			resObj = { "res": false, "message": "Visa Template File or MOI Logo is Missing." };
		}
	} catch (error) {
		resObj = { "res": false, "message": "Unable to generate html markup for applicationAlphId " + applicantData.applicationAlphId + "Error : " + error };
	}
	return resObj;
};

/**
 * Function to generate the barcode of the evisa
 * @param { string } passportNumber passport number
 * @returns  { object } result
 */
const generateBarcode = async (passportNumber) => {
	try {
	  return new Promise((resolve, reject) => {
			bwipjs.toBuffer({
		  bcid: "qrcode",       // Barcode type
		  text: passportNumber }, (err, buffer) => {
		  if(err) {
					this.logger.error({ "message": "eVisa barcode geneation failed for passport number " + passportNumber +  " with error : " + err });
					reject("");
		  } else {
					const base64data = buffer.toString("base64");
					resolve(base64data);
		  }
			});
	  });
	} catch (error) {
	  this.logger.error({ "message": "eVisa barcode geneation failed for passport number " + passportNumber +  " with error : " + error });
	  return "";
	}
};

/**
 * Function to convert binary data to base64 encoded string
 * @param { file } file in binary format
 * @returns  { Buffer } file as base64 buffer
 */
const getbase64String = (file) => {
	// read binary data
	let bitmap = fs.readFileSync(file);
	// convert binary data to base64 encoded string
	return new Buffer.from(bitmap).toString("base64");
};

/**
 * Decrypt text based on salt in the configuration files
 *
 * @param {String} text - Text to be decrypted
 * @param {String} salt To be used for decryption
 * @returns {String} Decrypted Data
 */
const decrypt = (text, salt) => {
	if (!salt) {
		salt = configSalt;
	}
	const decipher = crypto.createDecipheriv("aes-256-cbc", salt, iv);
	let dec = decipher.update(text, "hex", "utf8");
	dec += decipher.final("utf8");
	return dec;
};


module.exports = {
	convertStringToDate,
	isEmptyObject,
	callingExternalLoginAPI,
	getPasswordSALT,
	callingExternalApplicationAPI,
	externalAPICall,
	generateHash,
	addDate,
	getRandomElementFromArray,
	validateRequiredFields,
	checkIfDataExists,
	getRandomNumber,
	validateMagicNumber,
	getDocumentFromMagicNumber,
	getUniqueID,
	isEmptyArray,
	safeParseToJSON,
	formatArrayForWorksheet,
	stringify,
	generateOTP,
	capitalizeFirstLetter,
	extractDataFromQueryOutput,
	extractSingleDataFromQueryOutput,
	extractRowsAffectedFromQueryOutput,
	valueOrNull,
	appendTimeDateInUTC,
	convertDateInUTC,
	convertDateToStringwithSlash,
	formatDate,
	getCurrentDate,
	getRandomString,
	strictCompare,
	getFormattedDate,
	getFormattedTime,
	...util,
	...extraUtils,
	frontendURLByMission,
	assetURLByMission,
	getBufferData,
	getDateInJSON,
	convertJSONInDate,
	replaceSpecialCharAndTrim,
	setDecimal,
	subtractDate,
	generatePDF,
	dateRegexCompare,
	extractSqlOutputFromObject,
	isExtractionEnabled,
	convertOthersToFlatObj,
	formatRequest,
	formatResponse,
	checkSuccess,
	extractDataFromArr,
	isEqualArray,
	bufferStream,
	PRE_CHECK_CONDITION,
	getPDFBufferFromHTML,
	getPDFBufferFromHTMLPup,
	writeFileFromBuffer,
	mergePDFs,
	mergePDFsWithPDFTK,
	getApplicationForms,
	callingExternalMasterAPI,
	validateReCaptcha,
	combinePDFBuffers,
	generatePDFFile,
	imagesToPdf,
	generateEvisaPDF,
	generateHTMLMarkup
};
