/* eslint-disable no-mixed-spaces-and-tabs */
/**
 * @module AuthenticationWorker
 * @description Authentication worker
 * @author Kanchan
 */

const {  response, statusCode } = require("./../../utility");

const { ssoRepository } = require("../../repositories");

module.exports.getTenantList = async function (ctx) {

	const responseData = await ssoRepository.getTenantList(ctx.meta.details.employee);
	if(!responseData){
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[404].DATA_NOT_FOUND });
	}
	return response.success.send(ctx, { data: responseData });

};
