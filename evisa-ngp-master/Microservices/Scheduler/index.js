"use strict";
// Load Environment
require("dotenv").config();
const express = require("express");
const app = express();
const { logger } = require( "./utility" );

// DB Connection
require("./connection");
app.use(require('./api/th'));


app.listen(process.env.PORT || 6000, (err) => {
    if(err){
        throw err
    }
    logger.info('Server is Running...');
});