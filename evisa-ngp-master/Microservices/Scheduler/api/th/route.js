/**
 * Created by KanchanA on 28-04-2020
 */

'use strict';

const service = require('./service');
const express = require("express");
const router = express.Router();

router.post('/', service.updateEVOAStatus);

module.exports=router;