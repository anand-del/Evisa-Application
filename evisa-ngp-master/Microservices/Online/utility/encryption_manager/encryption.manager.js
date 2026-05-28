/**
 * @module Encryption
 * @description Library for encryption and decryption
 * @author KenySushant
 */
const crypto = require("crypto");
const commonUtility = require("../common-utility_manager");
const iv = Buffer.alloc(16);

const { configurationFactory } = require("./../../factories");
const configSalt = configurationFactory().app_config.encryption.config_salt;

/**
 * Encrypt text based on salt in the configuration files
 *
 * @param {String} text Text to be encrypted
 * @param {String} salt To be used for encryption
 * @returns {String} Encrypted Data
 */
module.exports.encrypt = (text, salt) => {
	if (!salt) {
		salt = commonUtility.generateHash(configSalt);
	}
	const cipher = crypto.createCipheriv("aes-256-cbc", salt, iv);
	let encrypted = cipher.update(text, "utf8", "hex");
	encrypted += cipher.final("hex");
	return encrypted;
};

/**
 * Decrypt text based on salt in the configuration files
 *
 * @param {String} text - Text to be decrypted
 * @param {String} salt To be used for encryption
 * @returns {String} Decrypted Data
 */
module.exports.decrypt = (text, salt) => {
	if (!salt) {
		salt = commonUtility.generateHash(configSalt);
	}
	const decipher = crypto.createDecipheriv("aes-256-cbc", salt, iv);
	let dec = decipher.update(text, "hex", "utf8");
	dec += decipher.final("utf8");
	return dec;
};

