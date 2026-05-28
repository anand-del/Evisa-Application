/**
 * Created by KanchanA on 09-07-2020
 */

"use strict";

process.env.NODE_ENV = "develop";

let chai = require( "chai" );
let chaiHttp = require( "chai-http" );
let fs = require( "fs" );
const path = require( "path" );
const { ServiceBroker } = require( "moleculer" );
const apiServer = require( "../services/v1.gateway.service" );
const documentServer = require( "../services/v1.document.service" );

let expect = chai.expect;
chai.use( chaiHttp );
let userContext = require( "./userContext" );

let getAllDocumentsEndPoint = `${userContext.baseUrl}/document/get-all-documents`;
let uploadDocumentsEndPoint = `${userContext.baseUrl}/document`;


describe( "Test 'Document' service",() => {

	let broker = new ServiceBroker( { logger: false } );

	let apiService = broker.createService( apiServer );
	broker.createService( documentServer );
	beforeEach( () => broker.start() );
	afterEach( () => broker.stop() );

	const url = apiService.server;

	describe( "Test 'get-all-documents' ",() => {

		it( "Should check for Authorization failure",done => {
			chai.request( url )
				.get( getAllDocumentsEndPoint )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 401 );
					done();
				} );
		} );
		it( "Should check for empty query params",done => {
			chai.request( url )
				.get( getAllDocumentsEndPoint )
				.query( {} )
				.set( { "Authorization": userContext.getUserContext().token } )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 422 );
					done();
				} );
		} );

		it( "Should check for invalid applicationAlphId",done => {
			chai.request( url )
				.get( getAllDocumentsEndPoint )
				.query( {
					applicationAlphId: "test",routeId: userContext.routeId,visaCategoryId: userContext.visaCategoryId,
					visaTypeId: userContext.visaTypeId
				} )
				.set( { "Authorization": userContext.getUserContext().token } )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 422 );
					done();
				} );
		} );
		it( "Should return status OK  ",done => {
			chai.request( url )
				.get( getAllDocumentsEndPoint )
				.query( {
					applicationAlphId: userContext.applicationAlphId,
					routeId: userContext.routeId,
					visaCategoryId: userContext.visaCategoryId,
					visaTypeId: userContext.visaTypeId
				} )
				.set( { "Authorization": userContext.getUserContext().token } )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 200 );
					let val = JSON.parse( res.text );
					expect( val.data ).to.have.length.greaterThan( 0 );
					userContext.setDocumentSelected( val.data[ 0 ].documentId );
					done();
				} );
		} );

	} );

	describe( "Test 'document' ",() => {
		it( "Should check for token provided",done => {
			chai.request( url )
				.post( uploadDocumentsEndPoint )
				.set( {} )
				.send( {} )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 401 );
					done();
				} );
		} );
		it( "Should check application provided",done => {
			chai.request( url )
				.post( uploadDocumentsEndPoint )
				.set( { "Authorization": userContext.getUserContext().token } )
				.field( "documentId",userContext.documentId ).field( "fileName","foo.jpg" ).field( "width","100" )
				.field( "height",200 ).field( "originalFileName","foo.jpg" ).field( "mimeType","image/jpeg" )
				.attach( "file",fs.readFileSync( path.join( __dirname,"./files/IND_Pramod.jpg" ) ),"IND_Pramod.jpg" )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 424 );
					done();
				} );
		} );
		it( "Should check document list id provided",done => {
			chai.request( url )
				.post( uploadDocumentsEndPoint )
				.set( { "Authorization": userContext.getUserContext().token } )
				.field( "applicationAlphId",userContext.applicationAlphId ).field( "fileName","foo.jpg" ).field( "width","100" )
				.field( "height",200 ).field( "originalFileName","foo.jpg" ).field( "mimeType","image/jpeg" )
				.attach( "file",fs.readFileSync( path.join( __dirname,"./files/IND_Pramod.jpg" ) ),"IND_Pramod.jpg" )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 424 );
					done();
				} );
		} );
		it( "Should check document provided",done => {
			chai.request( url )
				.post( uploadDocumentsEndPoint )
				.set( { "Authorization": userContext.getUserContext().token } )
				.field( "documentId",userContext.documentId ).field( "applicationAlphId",userContext.applicationAlphId ).field( "fileName","foo.jpg" ).field( "width","100" )
				.field( "height",200 ).field( "originalFileName","foo.jpg" ).field( "mimeType","image/jpeg" )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 500 );
					done();
				} );
		} );
		it( "Should check for valid document provided",done => {
			chai.request( url )
				.post( uploadDocumentsEndPoint )
				.set( { "Authorization": userContext.getUserContext().token } )
				.field( "documentId",userContext.documentId ).field( "applicationAlphId",userContext.applicationAlphId ).field( "fileName","foo.jpg" ).field( "width","100" )
				.field( "height",200 ).field( "originalFileName","foo.jpg" ).field( "mimeType","image/jpeg" )
				.attach( "file",fs.readFileSync( path.join( __dirname,"./files/Invalid_file.sql" ) ),"Invalid_file.sql" )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 400 );
					done();
				} );
		} );
		it( "Should upload document",done => {
			chai.request( url )
				.post( uploadDocumentsEndPoint )
				.set( { "Authorization": userContext.getUserContext().token } )
				.field( "documentId",userContext.documentId )
				.field( "applicationAlphId",userContext.applicationAlphId )
				.field( "fileName","foo.jpg" ).field( "width","100" )
				.field( "height",200 ).field( "originalFileName","foo.jpg" )
				.field( "mimeType","image/jpeg" )
				.field( "statusToUpdate","DocumentsUpload" ).field( "originalFileName","foo.jpg" )
				.attach( "file",fs.readFileSync( path.join( __dirname,"./files/IND_Pramod.jpg" ) ),"IND_Pramod.jpg" )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 200 );
					done();
				} );
		} );
	} );

} );
