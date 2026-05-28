/* eslint-disable */
const FastestValidator = require("fastest-validator");
const _ = require("lodash");

const { statusCode, commonUtility } = require("./../../utility");
const { APIError } = require("../../utility/response_manager/error");
const patterns = require("./../../regular-expressions");

const saprecheck = require("../schema/saprecheck");

const schema = {
  precheck: require("./../schema/precheck"),
  vnm: require("./../schema/vietnam"),
  idn: require("./../schema/indonesia"),
  saprecheck: require("./../schema/saprecheck"),
  sso: require("./../schema/sso"),
  deu: require("./../schema/germany"),
  are: require("./../schema/dubai"),
  aze: require("./../schema/azerbaijan"),
  zaf: require("./../schema/southafrica"),
  thai: require("./../schema/thailand"),
  gnq: require("./../schema/equitorialGuinea"),
  mt: require("./../schema/malta"),
  ner: require("./../schema/niger"),
  se:require("./../schema/sweden"),
  qat:require("./../schema/qatar"),
  bra:require("./../schema/brazil"),
  jpn:require("./../schema/japan")
};

const validClients = [
  "vnm",
  "precheck",
  "idn",
  "saprecheck",
  "sso",
  "deu",
  "are",
  "aze",
  "zaf",
  "thai",
  "gnq",
  "mt",
  "ner",
  "se",
  "qat",
  "bra",
  "jpn"
];

const services = new Set(
  Object.keys({
    ...schema.PreCheck,
    ...schema.vnm,
    ...schema.idn,
    ...schema.saprecheck,
    ...schema.sso,
    ...schema.deu,
    ...schema.are,
    ...schema.aze,
    ...schema.zaf,
    ...schema.thai,
    ...schema.gnq,
    ...schema.mt,
    ...schema.ner,
    ...schema.se,
    ...schema.qat,
    ...schema.bra,
    ...schema.jpn
  })
);
const validator = new FastestValidator();

const Validator = {
  localAction(next, action) {
    if (services.has(action.name)) {
      return function (ctx) {
        const action = ctx.action.name;
        let client ;
        if(ctx.params.client){
          ctx.params.client=ctx.params.client.toLowerCase();
          client=ctx.params.client;
        } else if (ctx.meta && ctx.meta.details && ctx.meta.details.employee && ctx.meta.details.employee.client) {
          ctx.meta.details.employee.client = ctx.meta.details.employee.client.toLowerCase();
          client = ctx.meta.details.employee.client;
        }
        const route = ctx.params.route;
        if (!client) {
          throw new APIError(statusCode.HttpStatus[422].UNPROCESSABLE_ENTITY, {
            message: "The 'client' field is required.",
          });
        }

        if (!validClients.includes(client)) {
          throw new APIError(statusCode.HttpStatus[422].UNPROCESSABLE_ENTITY, {
            message:
              "The 'client' field does not match any of the allowed values.",
          });
        }

        let requestObject=ctx.params;
        for (let [key, value] of Object.entries(requestObject)) {
          if (value && commonUtility.strictCompare(typeof value, 'String') && !commonUtility.strictCompare(key , 'password')) {
            value = value.replace( /\&gt;/g,'>' ).replace( /\&lt;/g,'<' );
            if ( value.search( patterns.generic ) > - 1 ) {
              throw new APIError( statusCode.HttpStatus[ 422 ].UNPROCESSABLE_ENTITY,value );
            }
          }
        }
        let validation = {};
        if (route) {
          validation = schema[client][route][action] || {};
          delete ctx.params.route;
        } else {
          validation = schema[client][action] || {};
        }
        const result = validator.validate(ctx.params, validation);

        if (result !== true) {
          throw new APIError(
            statusCode.HttpStatus[422].UNPROCESSABLE_ENTITY,
            result
          );
        }

        return next(ctx);
      };
    } else {
      if (!action.name.includes("$")) {
        this.logger.warn("Missing Validations for ", action.name);
      }
      return next;
    }
  },
};

module.exports = Validator;
