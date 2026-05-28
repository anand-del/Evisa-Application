/**
 * @module Encryption
 * @description Library for encryption and decryption
 * @author KenySushant
 */
const crypto = require("crypto");
const { configurationFactory } = require("./../../factories");

const configuration = configurationFactory().app_config;

let key = crypto.createHash("md5").update(configuration.PI_SALT, "utf8").digest("hex").toUpperCase();
const iv = Buffer.alloc(16);

/**
 * Encrypt text based on salt in the configuration
 *
 * @param {String} text Text to be encrypted
 * @param {String} salt password
 * @returns {String} Encrypted Data
 */
module.exports.encrypt = (text, salt) => {
	if(salt) {
		key = salt;
	}
	const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
	let encrypted = cipher.update(text, "utf8", "hex");
	encrypted += cipher.final("hex");
	return encrypted;
};

/**
 * Decrypt text based on salt in the configuration
 *
 * @param {String} text - Text to be decrypted
 * @param {String} salt password
 * @returns {String} Decrypted Data
 */
module.exports.decrypt = (text, salt) => {
	if(salt) {
		key = salt;
	}
	const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
	let dec = decipher.update(text, "hex", "utf8");
	dec += decipher.final("utf8");
	return dec;
};

/**
 * Encrypt text based on salt provided mostly used for encrypting user passwords
 *
 * @param {String} text - Text to be encrypted
 * @param {String} securityStamp - Security Stamp/Password salt
 * @returns {String} Encrypted Password
 */
module.exports.encryptPassword = (text, securityStamp) => {
	const cipher = crypto.createCipheriv("aes-256-cbc", securityStamp, iv);
	let crypted = cipher.update(text, "utf8", "hex");
	crypted += cipher.final("hex");
	return crypted;
};

/**
 * Decrypt text based on salt provided mostly used for encrypting user passwords
 *
 * @param {String} text - Text to be decrypted
 * @param {String} securityStamp - Security Stamp/Password salt
 * @returns {String} Decrypted Password
 */
module.exports.decryptPassword = (text, securityStamp) => {
	const decipher = crypto.createDecipheriv("aes-256-cbc", securityStamp, iv);
	let dec = decipher.update(text, "hex", "utf8");
	dec += decipher.final("utf8");
	return dec;
};
