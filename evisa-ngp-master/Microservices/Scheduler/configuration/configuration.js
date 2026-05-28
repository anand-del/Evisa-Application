'use strict';
const fs = require("fs");
const path = require("path");

const environment = process.env.NODE_ENV;

module.exports = () => {
    const dir = path.join( __dirname,"..","config",environment,"config.json" );    
    return  JSON.parse( fs.readFileSync(dir ,"utf-8" ) );
}
