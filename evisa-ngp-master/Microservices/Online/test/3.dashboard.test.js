"use strict";

process.env.NODE_ENV = "develop";

let chai = require( "chai" );
let chaiHttp = require( "chai-http" );
const { ServiceBroker } = require( "moleculer" );
const apiServer = require( "../services/v1.gateway.service" );
const dashboardServer = require( "../services/v1.dashboard.service" );

let expect = chai.expect;
chai.use( chaiHttp );
let userContext = require( "./userContext" );

let getApplicationsEndPoint = `${userContext.baseUrl}/dashboard/get-applications`,
	getApplicationStatusEndPoint = `${userContext.baseUrl}/dashboard/get-applications-status`;

describe( "Test 'dashboard' service",() => {

	let broker = new ServiceBroker( { logger: false } );

	let apiService = broker.createService( apiServer );
	broker.createService( dashboardServer );
	beforeEach( () => broker.start() );
	afterEach( () => broker.stop() );

	const url = apiService.server;

	userContext.requestType.forEach( value => {
		describe( "Test 'get-applications' ",() => {

			it( "Should check for Authorization failure",done => {
				chai.request( url )
					.get( getApplicationsEndPoint )
					.end( ( err,res ) => {
						expect( res ).to.have.status( 401 );
						done();
					} );
			} );
			it( "Should check for empty query params",done => {
				chai.request( url )
					.get( getApplicationsEndPoint )
					.query( {} )
					.set( { "Authorization": userContext.getUserContext().token } )
					.end( ( err,res ) => {
						expect( res ).to.have.status( 422 );
						done();
					} );
			} );

			it( "Should return status OK  ",done => {
				chai.request( url )
					.get( getApplicationsEndPoint )
					.query( { requestType: value } )
					.set( { "Authorization": userContext.getUserContext().token } )
					.end( ( err,res ) => {
						expect( res ).to.have.status( 200 );
						done();
					} );
			} );

		} );
	} );

	describe( "Test 'get-applications-status' ",() => {

		it( "Should check for Authorization failure",done => {
			chai.request( url )
				.get( getApplicationStatusEndPoint )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 401 );
					done();
				} );
		} );
		it( "Should check for empty query params",done => {
			chai.request( url )
				.get( getApplicationStatusEndPoint )
				.query( {} )
				.set( { "Authorization": userContext.getUserContext().token } )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 422 );
					done();
				} );
		} );

		it( "Should return status OK  ",done => {
			chai.request( url )
				.get( getApplicationStatusEndPoint )
				.query( {
					applicationAlphId: userContext.getUserContext().applicationAlphId,
					applicantGroupAlphId: userContext.getUserContext().applicantGroupAlphId
				} )
				.set( { "Authorization": userContext.getUserContext().token } )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 200 );
					done();
				} );
		} );

	} );


} );
