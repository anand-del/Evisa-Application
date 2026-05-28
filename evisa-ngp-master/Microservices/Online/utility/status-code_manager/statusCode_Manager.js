const HttpStatus = {
	202: {
		ACCEPTED: {
			code: 202,
			status: "ACCEPTED",
			message: "Accepted"
		},
		VALID_ENDORSEMENT_CODE: {
			code: 202,
			status: "VALID_ENDORSEMENT_CODE",
			message: "Your code is validated, you may proceed with your visa application"
		},
	},
	502: {
		BAD_GATEWAY: {
			code: 502,
			status: "BAD_GATEWAY",
			message: "Bad Gateway"
		}
	},
	400: {
		BAD_REQUEST: {
			code: 400,
			status: "BAD_REQUEST",
			message: "Bad request"
		},
		INVALID_DOCUMENT: {
			code: 400,
			status: "INVALID_DOCUMENT",
			message: "Invalid Document"
		},
		INVALID_DOCUMENT_NAME: {
			code: 400,
			status: "INVALID_DOCUMENT_NAME",
			message: "Invalid Document Name"
		},
		INVALID_ENDORSEMENT_CODE: {
			code: 400,
			status: "INVALID_ENDORSEMENT_CODE",
			message: "Your code is not valid, you may not proceed with the application"
		},
		INVALID_DOCUMENT_COUNT: {
			code: 400,
			status: "INVALID_DOCUMENT_COUNT",
			message: "Invalid Document Count. Please upload less than 10 documents."
		},
	},
	409: {
		CONFLICT: {
			code: 409,
			status: "CONFLICT",
			message: "Conflict"
		},
		ALREADY_PAID: {
			code: 409,
			status: "ALREADY_PAID",
			message: "Already Paid"
		}
	},
	100: {
		EMAIL_EXIST: {
			code: 100,
			status: "CONTINUE",
			message: "Continue"
		},
	},
	201: {
		CREATED: {
			code: 201,
			status: "CREATED",
			message: "Created"
		},
	},
	417: {
		EXPECTATION_FAILED: {
			code: 417,
			status: "EXPECTATION_FAILED",
			message: "Expectation Failed"
		},
		ENDORSEMENT_INVALID: {
			code: 417,
			status: "ENDORSEMENT_INVALID",
			message: "Endorsement Invalid"
		},
	},
	424: {
		FAILED_DEPENDENCY: {
			code: 424,
			status: "FAILED_DEPENDENCY",
			message: "Failed Dependency"
		},
		LOGGED_OUT_FAILED: {
			code: 424,
			status: "LOGGED_OUT_FAILED",
			message: "Logged out failed"
		},
		UPDATE_FAILED: {
			code: 424,
			status: "UPDATE_FAILED",
			message: "Failed to update"
		},
		OPERATION_FAILED: {
			code: 424,
			status: "OPERATION_FAILED",
			message: "Failed to execute operation"
		},
		PAYMENT_FAILED: {
			code: 424,
			status: "PAYMENT_FAILED",
			message: "Payment Failed"
		},
		DELETE_FAILED: {
			code: 424,
			status: "DELETE_FAILED",
			message: "Failed to Delete"
		},
		NOT_ALLOWED: {
			code: 424,
			status: "NOT_ALLOWED",
			message: "Maximum limit exceeded, Please try after sometime"
		}
	},
	403: {
		FORBIDDEN: {
			code: 403,
			status: "FORBIDDEN",
			message: "Forbidden"
		},
		INVALID_LOGIN_CREDS: {
			code: 403,
			status: "INVALID_LOGIN_CREDS",
			message: "Invalid Login Credentials"
		},
		USER_EXIST: {
			code: 403,
			status: "USER_EXIST",
			message: "User Already Exist"
		},
		USER_NOT_REGISTERED: {
			code: 403,
			status: "USER_NOT_REGISTERED",
			message: "Email id not registered"
		},
		APPLICATION_EXIST: {
			code: 403,
			status: "APPLICATION_EXIST",
			message: "Application Exist"
		},
		APPLICATION_PROCESSED: {
			code: 403,
			status: "APPLICATION_PROCESSED",
			message: "Application Processed"
		},
		EMAIL_ALREADY_EXIST: {
			code: 403,
			status: "EMAIL_EXIST",
			message: "Email Already Exist"
		},
	},
	440: {
		SESSION_EXPIRED: {
			code: 440,
			status: "SESSION_EXPIRED",
			message: "Session Expired"
		},
		ACTIVATION_LINK_EXPIRED: {
			code: 440,
			status: "ACTIVATION_LINK_EXPIRED",
			message: "Activation link expired"
		},
		ACTIVE_ACCOUNT: {
			code: 440,
			status: "ACTIVE_ACCOUNT",
			message: "Account is active. Kindly send OTP"
		}
	},
	504: {
		GATEWAY_TIMEOUT: {
			code: 504,
			status: "GATEWAY_TIMEOUT",
			message: "Gateway Timeout"
		},
	},
	410: {
		GONE: {
			code: 410,
			status: "GONE",
			message: "Gone"
		},
	},
	505: {
		HTTP_VERSION_NOT_SUPPORTED: {
			code: 505,
			status: "HTTP_VERSION_NOT_SUPPORTED",
			message: "HTTP Version Not Supported"
		},
	},
	418: {
		IM_A_TEAPOT: {
			code: 418,
			status: "IM_A_TEAPOT",
			message: "I'm a teapot"
		},
	},
	419: {
		INSUFFICIENT_SPACE_ON_RESOURCE: {
			code: 419,
			status: "INSUFFICIENT_SPACE_ON_RESOURCE",
			message: "Insufficient Space on Resource"
		},
	},
	507: {
		INSUFFICIENT_STORAGE: {
			code: 507,
			status: "INSUFFICIENT_STORAGE",
			message: "Insufficient Storage"
		},
	},
	500: {
		INTERNAL_SERVER_ERROR: {
			code: 500,
			status: "INTERNAL_SERVER_ERROR",
			message: "Server Error"
		},
	},
	411: {
		LENGTH_REQUIRED: {
			code: 411,
			status: "LENGTH_REQUIRED",
			message: "Length Required"
		},
	},
	423: {
		LOCKED: {
			code: 423,
			status: "LOCKED",
			message: "Locked"
		},
		LOCKED_EMAIL: {
			code: 423,
			status: "LOCKED_EMAIL",
			message: "Account Locked and email send"
		},
	},
	420: {
		METHOD_FAILURE: {
			code: 420,
			status: "METHOD_FAILURE",
			message: "Method Failure"
		},
	},
	405: {
		METHOD_NOT_ALLOWED: {
			code: 405,
			status: "METHOD_NOT_ALLOWED",
			message: "Method Not Allowed"
		},
	},
	301: {
		MOVED_PERMANENTLY: {
			code: 301,
			status: "MOVED_PERMANENTLY",
			message: "Moved Permanently"
		},
	},
	302: {
		MOVED_TEMPORARILY: {
			code: 302,
			status: "MOVED_TEMPORARILY",
			message: "Moved Temporarily"
		},
	},
	207: {
		MULTI_STATUS: {
			code: 207,
			status: "MULTI_STATUS",
			message: "Multi-Status"
		},
	},
	300: {
		MULTIPLE_CHOICES: {
			code: 300,
			status: "MULTIPLE_CHOICES",
			message: "Multiple Choices"
		},
	},
	511: {
		NETWORK_AUTHENTICATION_REQUIRED: {
			code: 511,
			status: "NETWORK_AUTHENTICATION_REQUIRED",
			message: "Network Authentication Required"
		},
	},
	204: {
		NO_CONTENT: {
			code: 204,
			status: "NO_CONTENT",
			message: "No Content"
		},
	},
	203: {
		NON_AUTHORITATIVE_INFORMATION: {
			code: 203,
			status: "NON_AUTHORITATIVE_INFORMATION",
			message: "Non Authoritative Information"
		},
	},
	406: {
		NOT_ACCEPTABLE: {
			code: 406,
			status: "NOT_ACCEPTABLE",
			message: "Not Acceptable"
		},
	},
	404: {
		NOT_FOUND: {
			code: 404,
			status: "NOT_FOUND",
			message: "Not Found"
		},
		DATA_NOT_FOUND: {
			code: 404,
			status: "DATA_NOT_FOUND",
			message: "Data not found"
		},
		PRE_PAYMENT_DATA_NOT_FOUND: {
			code: 404,
			status: "PRE_PAYMENT_DATA_NOT_FOUND",
			message: "Pre Payment data not found"
		},
		RECEIPT_DATA_NOT_FOUND: {
			code: 404,
			status: "RECEIPT_DATA_NOT_FOUND",
			message: "Receipt data not found"
		},
		POST_PAYMENT_DATA_NOT_FOUND: {
			code: 404,
			status: "POST_PAYMENT_DATA_NOT_FOUND",
			message: "Post Payment data not found"
		},
		SUBMIT_PAYMENT_DATA_NOT_FOUND: {
			code: 404,
			status: "SUBMIT_PAYMENT_DATA_NOT_FOUND",
			message: "submit payment data not found"
		},
		TRACK_APPLICATION_DATA_NOT_FOUND: {
			code: 404,
			status: "TRACK_APPLICATION_DATA_NOT_FOUND",
			message: "track application data not found"
		},
		TRACK_APPLICATION_DATA_NOT_FOUND_EG: {
			code: 404,
			status: "NO_VISA_ISSUED_WITH_THIS_NUMBER",
			message: "No Visa Issued With This Number"
		},
		INVALID_URN_LIFT: {
			code: 404,
			status: "INVALID_URN_LIFT",
			message: "Invalid URN"
		},
		DATA_NOT_FOUND_LIFT: {
			code: 404,
			status: "DATA_NOT_FOUND_LIFT",
			message: "Data not found"
		},
		SLOTS_NOT_AVAILABLE: {
			code: 404,
			status: "LIFT_API_DATA_NOT_FOUND",
			message: "Sloats not available"
		}
	},
	501: {
		NOT_IMPLEMENTED: {
			code: 501,
			status: "NOT_IMPLEMENTED",
			message: "Not Implemented"
		},
	},
	304: {
		NOT_MODIFIED: {
			code: 304,
			status: "NOT_MODIFIED",
			message: "Not Modified"
		},
	},
	220: {
		DATA_NOT_FOUND: {
			code: 220,
			status: "DATA_NOT_FOUND",
			message: "Data not found"
		},
		CANNOT_PROCESS_VISA: {
			code: 220,
			status: "CANNOT_PROCESS_VISA",
			message: "Cannot Process Visa"
		}
	},
	200: {
		OK: {
			code: 200,
			status: "OK",
			message: "OK"
		},
		UPDATE: {
			code: 200,
			status: "UPDATE",
			message: "Successfully updated"
		},
		ADDED: {
			code: 200,
			status: "ADDED",
			message: "Successfully added"
		},
		DELETED: {
			code: 200,
			status: "DELETED",
			message: "Successfully deleted"
		},
		LOGIN_SUCCESS: {
			code: 200,
			status: "LOGIN_SUCCESS",
			message: "Successfully login"
		},
		OTP_SUCCESS: {
			code: 200,
			status: "OTP_SUCCESS",
			message: "OTP sent successfully"
		},
		EMAIL_OTP_SUCCESS: {
			code: 200,
			status: "EMAIL_OTP_SUCCESS",
			message: "OTP sent successfully on the email"
		},
		LOGGED_OUT_SUCCESS: {
			code: 200,
			status: "LOGGED_OUT_SUCCESS",
			message: "Logged out successfully"
		},
		REG_EMAIL_SUCCESS: {
			code: 200,
			status: "REG_EMAIL_SUCCESS",
			message: "Registered successfully"
		},
		ACCOUNT_UNLOCKED: {
			code: 200,
			status: "ACCOUNT_UNLOCKED",
			message: "Account unlocked successfully"
		},
		USER_NOT_REGISTERED_SECURE: {
			code: 200,
			status: "USER_NOT_REGISTERED",
			message: "Email id not registered"
		},
	},
	206: {
		PARTIAL_CONTENT: {
			code: 206,
			status: "PARTIAL_CONTENT",
			message: "Partial Content"
		},
	},
	402: {
		PAYMENT_REQUIRED: {
			code: 402,
			status: "PAYMENT_REQUIRED",
			message: "Payment Required"
		},
	},
	308: {
		PERMANENT_REDIRECT: {
			code: 308,
			status: "PERMANENT_REDIRECT",
			message: "Permanent Redirect"
		},
	},
	412: {
		PRECONDITION_FAILED: {
			code: 412,
			status: "PRECONDITION_FAILED",
			message: "Precondition Failed"
		},
	},
	428: {
		PRECONDITION_REQUIRED: {
			code: 428,
			status: "PRECONDITION_REQUIRED",
			message: "Precondition Required"
		},
	},
	102: {
		PROCESSING: {
			code: 102,
			status: "PROCESSING",
			message: "Processing"
		},
	},
	407: {
		PROXY_AUTHENTICATION_REQUIRED: {
			code: 407,
			status: "PROXY_AUTHENTICATION_REQUIRED",
			message: "Proxy Authentication Required"
		},
	},
	431: {
		REQUEST_HEADER_FIELDS_TOO_LARGE: {
			code: 431,
			status: "REQUEST_HEADER_FIELDS_TOO_LARGE",
			message: "Request Header Fields Too Large"
		},
	},
	408: {
		REQUEST_TIMEOUT: {
			code: 408,
			status: "REQUEST_TIMEOUT",
			message: "Request Timeout"
		},
	},
	413: {
		REQUEST_TOO_LONG: {
			code: 413,
			status: "REQUEST_TOO_LONG",
			message: "Request Entity Too Large"
		},
	},
	414: {
		REQUEST_URI_TOO_LONG: {
			code: 414,
			status: "REQUEST_URI_TOO_LONG",
			message: "Request-URI Too Long"
		},
	},
	416: {
		REQUESTED_RANGE_NOT_SATISFIABLE: {
			code: 416,
			status: "REQUESTED_RANGE_NOT_SATISFIABLE",
			message: "Requested Range Not Satisfiable"
		},
	},
	205: {
		RESET_CONTENT: {
			code: 205,
			status: "RESET_CONTENT",
			message: "Reset Content"
		},
	},
	303: {
		SEE_OTHER: {
			code: 303,
			status: "SEE_OTHER",
			message: "See Other"
		},
	},
	503: {
		SERVICE_UNAVAILABLE: {
			code: 503,
			status: "SERVICE_UNAVAILABLE",
			message: "Service Unavailable"
		},
		ENDORSEMENT_SERVICE_UNAVAILABLE: {
			code: 503,
			status: "ENDORSEMENT_SERVICE_UNAVAILABLE",
			message: "Unique Code Validation Service Unavailable"
		},
	},
	101: {
		SWITCHING_PROTOCOLS: {
			code: 101,
			status: "SWITCHING_PROTOCOLS",
			message: "Switching Protocols"
		},
	},
	307: {
		TEMPORARY_REDIRECT: {
			code: 307,
			status: "TEMPORARY_REDIRECT",
			message: "Temporary Redirect"
		},
	},
	429: {
		TOO_MANY_REQUESTS: {
			code: 429,
			status: "TOO_MANY_REQUESTS",
			message: "Too Many Requests"
		},
		TOO_MANY_REQUESTS_EMAIL: {
			code: 429,
			status: "TOO_MANY_REQUESTS_EMAIL",
			message: "Too Many Requests"
		}
	},
	401: {
		UNAUTHORIZED: {
			code: 401,
			status: "UNAUTHORIZED",
			message: "Unauthorized"
		},
		TOKEN_IS_REVOKED: {
			code: 401,
			status: "TOKEN_IS_REVOKED",
			message: "You are already logged in into the application"
		},
		JWT_IS_REVOKED: {
			code: 401,
			status: "JWT_IS_REVOKED",
			message: "JWT token is revoked"
		},
		INVALID_JWT_ISSUER: {
			code: 401,
			status: "INVALID_JWT_ISSUER",
			message: "Invalid JWT Issuer"
		},
		INVALID_USER: {
			code: 401,
			status: "INVALID_USER",
			message: "Invalid User"
		},
		CANNOT_FIND_TOKEN: {
			code: 401,
			status: "CANNOT_FIND_TOKEN",
			message: "Cannot find token"
		},
		INVALID_USER_LIFT: {
			code: 401,
			status: "INVALID_USER_LIFT",
			message: "Invalid User/Password"
		},
	},
	422: {
		UNPROCESSABLE_ENTITY: {
			code: 422,
			status: "UNPROCESSABLE_ENTITY",
			message: "Parameter validation error"
		}
	},
	415: {
		UNSUPPORTED_MEDIA_TYPE: {
			code: 415,
			status: "UNSUPPORTED_MEDIA_TYPE",
			message: "Unsupported Media Type"
		},
	},
	305: {
		USE_PROXY: {
			code: 305,
			status: "USE_PROXY",
			message: "Use Proxy"
		},
	},
	509: {
		BANDWIDTH_LIMIT_EXCEEDED: {
			code: 509,
			status: "BANDWIDTH_LIMIT_EXCEEDED",
			message: " Bandwidth Limit Exceeded"
		},
	},
	// DataBase error start
	531: {
		DATABASE_UNAVAILABLE: {
			code: 531,
			status: "DATABASE_UNAVAILABLE",
			message: "Database not found"
		},
	},
	532: {
		TABLE_UNAVAILABLE: {
			code: 532,
			status: "TABLE_UNAVAILABLE",
			message: "Table not found"
		},
	},
	533: {
		COLUMN_UNAVAILABLE: {
			code: 533,
			status: "COLUMN_UNAVAILABLE",
			message: "Column not found"
		},
	},
	534: {
		INVALID_COLUMN: {
			code: 534,
			status: "INVALID_COLUMN",
			message: "Invalid column"
		},
	},
	535: {
		UNFORMATTED_DATA: { // String or binary data would be truncated
			code: 535,
			status: "UNFORMATTED_DATA",
			message: "Data is not formatted"
		},
	},
	536: {
		REQUIRED_MORE_ARGUMENT: {  // "Procedure or function XZY has too many arguments specified."
			code: 536,
			status: "REQUIRED_MORE_ARGUMENT",
			message: "Required more arguments then specified"
		},
	},
	537: {
		TO_MANY_ARGUMENT: {
			code: 537,
			status: "TO_MANY_ARGUMENT",
			message: "Provided more arguments then specified"
		},
	},
	538: {
		AMBIGUOUS_COLUMN: {
			code: 538,
			status: "AMBIGUOUS_COLUMN",
			message: "Ambiguous column"
		},
	},
	539: {
		UNBOUND_ABLE_MULTI_PART_IDENTIFIER: {  // "The multi-part identifier "<Table>.<column>" could not be bound."
			code: 539,
			status: "UNBOUND_ABLE_MULTI_PART_IDENTIFIER",
			message: "Unbound able multi-part identifier"
		},
	},
	581: {
		TYPE_ERROR: {
			code: 581,
			status: "TYPE_ERROR",
			message: "Type error"
		},
	},
	582: {
		RANGE_ERROR: {
			code: 582,
			status: "RANGE_ERROR",
			message: "Range error"
		},
	},
	583: {
		REF_ERROR: {
			code: 583,
			status: "REF_ERROR",
			message: "Reference Error"
		},
	},
};
exports.HttpStatus = HttpStatus;

exports.getStatusText = function (statusCode, type) {
	if (HttpStatus[statusCode] && HttpStatus[statusCode][type]) return HttpStatus[statusCode][type].message;
	throw new Error("statusCode does not exist: " + statusCode);
};

exports.getStatus = function (statusCode, type) {
	if (HttpStatus[statusCode] && HttpStatus[statusCode][type]) return HttpStatus[statusCode][type].status;
	throw new Error("statusCode does not exist: " + statusCode);
};
