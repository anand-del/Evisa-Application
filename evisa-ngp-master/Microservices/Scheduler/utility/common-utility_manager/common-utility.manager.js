
const moment = require("moment");
const DEFAULT_TIME_FORMAT = "YYYY-MM-DD HH:mm:ss:SSS";
const configuration = require("../../configuration/configuration")();
const request = require('request');

// /**
//  * Pass Object Or Array Or String Or Number and find if it is empty or not, Null Or Undefined also gives false
//  *
//  * @param  {Object} data Data to be checked against
//  * @return {Boolean} True if data is not empty; otherwise false
//  */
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

// /**
//  * Extracts Rows Affected from SQL Query Output
//  *
//  * @param {Object} data Data returned from query output
//  *
//  * @returns {any} Return number of rows affected
//  */
const createInsertStatement = (tableName, data, updatedBy, Output) => {
	data.CreatedDateTime = getCurrentDate();
	data.ModifiedBy = updatedBy;
	data.CreatedBy = updatedBy;
	data.ModifiedDateTime = getCurrentDate();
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

const extractRowsAffectedFromQueryOutput = (data) => {
	if (checkIfDataExists(data)) {
		return data.rowsAffected.length;
	}

	return 0;
};

/**
 * Convert Date to UTC Format
 *
 * @param {Date} date Date
 *
 * @returns {Date} UTC Date
 */
 const convertDateInUTC = date => moment.utc(date).format(DEFAULT_TIME_FORMAT);

/***
 * Subtracts date by no of unit passed
 *
 * @param {Date} date Date
 * @param {int} no of units
 * @param {String} unit subtraction by unit day, minths, years
 * @returns {string} return subtracted date
 */
 const subtractDate = (date, no, unit) => moment(date).subtract(no, unit).format(DEFAULT_TIME_FORMAT);

// /**
//  * Extracts data from SQL Queries Output
//  *
//  * @param {Object} data Data returned from Stored Procedure call
//  *
//  * @returns {any} Return Array if the data is present else null
//  */
const extractDataFromQueryOutput = (data) => {
	if (checkIfDataExists(data)) {
		return data.recordset;
	}
	return null;
};

// /**
//  * Get current date
//  *
//  * @param {String} format Date format
//  *
//  * @returns {Date} Date
//  */
const getCurrentDate = (format) => {
	return (format ? moment.utc(new Date()).format(format) : moment.utc(new Date()).format(DEFAULT_TIME_FORMAT));
};

// /**
//  * Format date
//  *
//  * @param {Date} date Date
//  * @param {String} format Date Format
//  *
//  * @return {Date} New formatted date
//  */
const formatDate = (date, format) => {
	return (format ? moment(date).format(format) : moment(date).format(DEFAULT_TIME_FORMAT));
};

/**
 * Strict Compare
 * @param {number} val1 value as string or number
 * @param {number} val2 value as string or number
 * @returns {boolean} return true if matched
 */
const strictCompare = (val1, val2) => {
	return (val1 === val2);
};

/**
 * Strict Compare
 * @param {date} date value as date 
 * @returns {string} return date string
 */
const convertDate2Str = (date) => {
    return (('0' + date.getDate()).slice(-2) + '/'
        + ('0' + (date.getMonth()+1)).slice(-2) + '/'
        + date.getFullYear());
}

/**
 * Submit to url
 * @param {JSON} JSON_DATA value as json 
 * @returns {Promise} return Promise
 */

const submit2url = (JSON_DATA) => {	
	return new Promise((resolve, reject) => {
		request({
		  rejectUnauthorized: false,
		  url: configuration.key_CDG_API_URL,
		  method: "POST",
		  headers: {
			'content-type': 'application/json',  // <--Very important!!!
			'Authorization' : 'Basic ' + configuration.key_CDG_credentials
		  },
		  body: JSON.stringify(JSON_DATA),
			timeout :30000
		}, function (error, response){
		  if(error) {
			reject(error);
		  } else {
			resolve(response);
		  }
		})
	  })
}



const getDecodedValue = (encodedVal) => {
	let buff = new Buffer(encodedVal, 'base64');
	let text = buff.toString('ascii');
	return text;
};

const getParam = (paramArray) => {
	let param = "";
	for (let i = 0 ; i < paramArray.length; i++) {
		if(i === paramArray.length - 1) {
			param = param.concat("@p", i+1);
		} else {
			param = param.concat("@p", i+1) + ',';		
		}		
	}
	return param;
};

const addParamValues = (paramArray, values) => {	
	for (let i = 0 ; i < paramArray.length; i++) {
		values.push({ key : "p" + (i+1), value: paramArray[i]});
	}
}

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
 * The function is used to call the external API/webserice
 * @param {Object} options This object contains the data to be passed in the request
 * @return {Object} responseBody Returns the response form the API/webservice
 */
const externalAPICall = function( options ) {	
	return new Promise((resolve, reject) => {
		request(options, function (error, response){
			if(error) {
				reject(error);
			} else {
				resolve(response.body);
			}
		});
	});	
};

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
			obj[key] = value;
			Object.assign(formattedObj, obj);
		}
		formatArray.push(formattedObj);
	});
	return formatArray;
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
 * compare with value and null
 *
 * @param {Object} value vaule
 *
 * @returns {any} Return data if the data is present else null
 */
 const valueOrNull = (value = null) => value;

module.exports = {
	checkIfDataExists,
	convertDateInUTC,	
	subtractDate,
	extractDataFromQueryOutput,
	extractRowsAffectedFromQueryOutput,
	formatDate,
	getCurrentDate,
	getDecodedValue,
	strictCompare,
	submit2url,
	convertDate2Str,
	getParam,
	addParamValues,
	extractSqlOutputFromSPOutput,
	externalAPICall,
	valueOrNull,
	createInsertStatement,
	extractDataFromSPOutput,
	formatArrayForWorksheet
};
