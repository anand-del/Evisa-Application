/**
 *  A factory allows us to separate the object creation from its implementation
 *
 *  Essentially, a factory wraps the creation of a new instance giving us more flexibility
 *  and control in the way we do it
 *
 * @module Factories
 * @description Index of Factories
 * @author KenySushant
 */
const configurationFactory = require("./configuration");
const winstonFactory = require("./winston");

module.exports = {
	configurationFactory,
	winstonFactory,
};
