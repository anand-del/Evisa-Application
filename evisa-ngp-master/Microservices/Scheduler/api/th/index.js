
'use strict';

const express = require('express');
const evoaRouter=require('./route');
const bodyParser = require('body-parser');
const protect = require('@risingstack/protect');
const helmet = require('helmet')

const app = express();
app.use(protect.express.sqlInjection({
	body: true,
	loggerFunction: (err, body) => {
		logger.warn(err + JSON.stringify(body));
	}
}));

app.use(helmet());
app.use(helmet.xssFilter());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use('/evoa',evoaRouter);

module.exports=app;