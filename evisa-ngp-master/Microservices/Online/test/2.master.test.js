"use strict";

process.env.NODE_ENV = "develop";

let chai = require( "chai" );
let chaiHttp = require( "chai-http" );
const { ServiceBroker } = require( "moleculer" );
const apiServer = require( "../services/v1.gateway.service" );
const masterServer = require( "../services/v1.master.service" );

let expect = chai.expect;
chai.use( chaiHttp );
let userContext = require( "./userContext" );

let masterArr=userContext.getMaster();
let listArr=userContext.getList();

const contentType="COST_OF_TRAVELLING";

let languageEndPoint = `${userContext.baseUrl}/master/language`,
	countryCodeEndPoint = `${userContext.baseUrl}/master/country-code`,
	visaCategoriesEndPoint = `${userContext.baseUrl}/master/visa-categories`,
	visaTypesEndPoint = `${userContext.baseUrl}/master/visa-types`,
	preNationalityEndPoint = `${userContext.baseUrl}/master/pre-nationality`,
	residencyEndPoint = `${userContext.baseUrl}/master/residency`,
	masterEndPoint = `${userContext.baseUrl}/master`,
	listEndPoint = `${userContext.baseUrl}/list`,
	getParentChildDataEndPoind=`${userContext.baseUrl}/master/parent-child`,
	getDestinationCountriesEndPoint=`${userContext.baseUrl}/master/destination`;


let client = userContext.getUserContext().client,cultureCode = userContext.getUserContext().cultureCode,
	nationalityId = userContext.nationalityId,residencyId = userContext.residencyId, visaCategoryId=userContext.visaCategoryId;

describe( "Test 'master' service",() => {

	let broker = new ServiceBroker( { logger: false } );

	let apiService = broker.createService( apiServer );
	broker.createService( masterServer );

	beforeEach( () => broker.start() );
	afterEach( () => broker.stop() );
	const url = apiService.server;


	describe( "Test 'language' ",() => {

		it( "Should check for empty query params",done => {
			chai.request( url )
				.get( languageEndPoint )
				.query( {} )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 422 );
					done();
				} );
		} );
		it( "Should check for invalid client",done => {
			chai.request( url )
				.get( languageEndPoint )
				.query( { client: "test" } )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 500 );
					done();
				} );
		} );
		it( "Should return status OK",done => {
			chai.request( url )
				.get( languageEndPoint )
				.query( { client } )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 200 );
					done();
				} );
		} );

	} );

	describe( "Test 'country-code' ",() => {

		it( "Should check for empty query params",done => {
			chai.request(url)
				.get(countryCodeEndPoint)
				.end( ( err,res ) => {
					expect( res ).to.have.status( 422 );
					done();
				} );
		} );
		it( "Should check for invalid client",done => {
			chai.request( url )
				.get( countryCodeEndPoint )
				.query( { client: "test" } )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 500 );
					done();
				} );
		} );
		it( "Should check for invalid url params",done => {
			chai.request(url)
				.get(countryCodeEndPoint)
				.send( { client: "test", cultureCode: "as-df" } )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 500 );
					done();
				} );
		} );
		it( "Should return status OK",done => {
			chai.request(url)
				.get(countryCodeEndPoint)
				.send( { client, cultureCode } )
				.end( ( err,res ) => {

					expect( res ).to.have.status( 200 );
					done();
				} );
		} );

	});

	describe( "Test 'visa category' ",() => {

		it( "Should check for Authorization failure",done => {
			chai.request( url )
				.get( visaCategoriesEndPoint )
				.query( {} )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 401 );
					done();
				} );
		} );
		it( "Should check for empty params",done => {
			chai.request( url )
				.get( visaCategoriesEndPoint )
				.query( {} )
				.set( { "Authorization": userContext.getUserContext().token } )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 422 );
					done();
				} );
		} );
		it( "Should return status OK",done => {
			chai.request( url )
				.get( visaCategoriesEndPoint )
				.query( { nationalityId,residencyId } )
				.set( { "Authorization": userContext.getUserContext().token } )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 200 );
					done();
				} );
		} );

	} );

	describe( "Test 'visa types' ",() => {

		it( "Should check for Authorization failure",done => {
			chai.request( url )
				.get( visaTypesEndPoint )
				.query( {} )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 401 );
					done();
				} );
		} );
		it( "Should check for empty params",done => {
			chai.request( url )
				.get( visaTypesEndPoint )
				.query( {} )
				.set( { "Authorization": userContext.getUserContext().token } )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 422 );
					done();
				} );
		} );
		it( "Should return status OK",done => {
			chai.request( url )
				.get( visaTypesEndPoint )
				.query( { nationalityId,residencyId , visaCategoryId } )
				.set( { "Authorization": userContext.getUserContext().token } )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 200 );
					done();
				} );
		} );

	} );
	masterArr.forEach(value => {
		describe( "Test 'master' ",() => {

			it( "Should check for Authorization failure",done => {
				chai.request( url )
					.get( `${masterEndPoint}/${value}` )
					.end( ( err,res ) => {
						expect( res ).to.have.status( 401 );
						done();
					} );
			} );
			it( "Should check for empty url params",done => {
				chai.request( url )
					.get( masterEndPoint )
					.set( { "Authorization": userContext.getUserContext().token } )
					.end( ( err,res ) => {
						expect( res ).to.have.status( 404 );
						done();
					} );
			} );
			it( "Should return status OK",done => {
				chai.request( url )
					.get( `${masterEndPoint}/${value}` )
					.set( { "Authorization": userContext.getUserContext().token } )
					.end( ( err,res ) => {
						expect( res ).to.have.status( 200 );
						done();
					} );
			} );

		} );
	});


	listArr.forEach(value => {
		describe( "Test 'list' ",() => {

			it( "Should check for Authorization failure",done => {
				chai.request( url )
					.get( `${listEndPoint}/${value}` )
					.end( ( err,res ) => {
						expect( res ).to.have.status( 401 );
						done();
					} );
			} );
			it( "Should check for empty url params",done => {
				chai.request( url )
					.get( listEndPoint )
					.set( { "Authorization": userContext.getUserContext().token } )
					.end( ( err,res ) => {
						expect( res ).to.have.status( 404 );
						done();
					} );
			} );
			it( "Should return status OK",done => {
				chai.request( url )
					.get( `${listEndPoint}/${value}` )
					.set( { "Authorization": userContext.getUserContext().token } )
					.end( ( err,res ) => {
						expect( res ).to.have.status( 200 );
						done();
					} );
			} );

		} );

	});

	describe( "Test 'pre-nationality' ",() => {

		it( "Should check for empty query params",done => {
			chai.request( url )
				.get( preNationalityEndPoint )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 500 );
					done();
				} );
		} );
		it( "Should check for invalid client",done => {
			chai.request( url )
				.get( preNationalityEndPoint )
				.query( { client: "test" } )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 500 );
					done();
				} );
		} );
		it( "Should return status OK",done => {
			chai.request( url )
				.get( preNationalityEndPoint )
				.query( { client, cultureCode } )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 200 );
					done();
				} );
		} );
	} );

	describe( "Test 'residency' ",() => {

		it( "Should check for Authorization failure",done => {
			chai.request( url )
				.get( residencyEndPoint)
				.end( ( err,res ) => {
					expect( res ).to.have.status( 401 );
					done();
				} );
		} );

		it( "Should return status OK",done => {
			chai.request( url )
				.get(residencyEndPoint )
				.set( { "Authorization": userContext.getUserContext().token } )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 200 );
					done();
				} );
		} );

	} );

	describe( "Test 'destination' ",() => {

		it( "Should check for Authorization failure",done => {
			chai.request( url )
				.get( getDestinationCountriesEndPoint)
				.end( ( err,res ) => {
					expect( res ).to.have.status( 401 );
					done();
				} );
		} );

		it( "Should return status OK",done => {
			chai.request( url )
				.get(getDestinationCountriesEndPoint )
				.set( { "Authorization": userContext.getUserContext().token } )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 200 );
					done();
				} );
		} );

	} );

	describe( "Test 'parent-child' ",() => {

		xit( "Should check for Authorization failure",done => {
			chai.request( url )
				.get( getParentChildDataEndPoind)
				.end( ( err,res ) => {
					expect( res ).to.have.status( 401 );
					done();
				} );
		} );
		xit( "Should check for invalid query params (contentType)",done => {
			chai.request(url)
				.get(getParentChildDataEndPoind)
				.set( { "Authorization": userContext.getUserContext().token } )
				.query( { contentType: "test" } )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 220 );
					done();
				} );
		} );

		xit( "Should check for invalid quey params (contentType and parentId)",done => {
			chai.request(url)
				.get(getParentChildDataEndPoind)
				.set( { "Authorization": userContext.getUserContext().token } )
				.query( { contentType: "test", parentId: "0" } )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 220 );
					done();
				} );
		} );
		xit( "Should return status OK",done => {
			chai.request( url )
				.get(getParentChildDataEndPoind )
				.set( { "Authorization": userContext.getUserContext().token } )
				.query( {  } )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 220 );
					done();
				} );
		} );
		xit( "Should return status OK (contentType)",done => {
			chai.request( url )
				.get(getParentChildDataEndPoind )
				.set( { "Authorization": userContext.getUserContext().token } )
				.query( { contentType } )
				.end( ( err,res ) => {
					let val = JSON.parse(res.text);
					userContext.contentType=val.data;
					expect( res ).to.have.status( 200 );
					done();
				} );
		} );
		xit( "Should return status OK (contentType & parentId)",done => {
			chai.request( url )
				.get( getParentChildDataEndPoind )
				.set( { "Authorization": userContext.getUserContext().token } )
				.query( { contentType,parentId: userContext.contentType[0].id } )
				.end( ( err,res ) => {
					expect( res ).to.have.status( 200 );
					done();
				} );
		} );
	} );

} );
