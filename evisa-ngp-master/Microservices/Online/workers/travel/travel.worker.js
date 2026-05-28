/**
 * @module TravelWorker
 * @description Travel worker
 * @author TejasShinde
 */
const { travelRepository, commonRepository } = require("./../../repositories");
const { commonUtility, response, statusCode } = require("./../../utility");

const fixedColumnArr = ["stage", "applicationAlphId", "boardedCountry", "arrivalAirportId", "arrivalDate", "arrivalTime", "arrivalFlightNumber",
	"arrivalAirlinesId", "arrivalPNRNumber", "arrivalTypeOfFlight", "departureAirportId", "departureDate", "departureTime", "departureFlightNumber", "departureAirlinesId", "departurePNRNumber",
	"departureTypeOfFlight", "lengthOfStay", "client","isDraft"];

module.exports.upsertTravel = async (ctx) => {

	const { client, userId, multitenancyId } = ctx.meta.details.user;

	let requestBody = ctx.params;
	let formattedRequestObj = commonUtility.formatRequest(requestBody, fixedColumnArr);
	requestBody = formattedRequestObj.obj;

	const travelObj = {
		applicationAlphId: requestBody.applicationAlphId,
		boardedCountry: requestBody.boardedCountry,
		arrivalAirportId: requestBody.arrivalAirportId,
		arrivalDate: requestBody.arrivalDate,
		arrivalTime: requestBody.arrivalTime,
		arrivalFlightNumber: requestBody.arrivalFlightNumber,
		arrivalAirlinesId: requestBody.arrivalAirlinesId,
		arrivalPNRNumber: requestBody.arrivalPNRNumber,
		arrivalTypeOfFlight: requestBody.arrivalTypeOfFlight,
		departureAirportId: requestBody.departureAirportId,
		departureDate: requestBody.departureDate,
		departureTime: requestBody.departureTime,
		departureFlightNumber: requestBody.departureFlightNumber,
		departureAirlinesId: requestBody.departureAirlinesId,
		departurePNRNumber: requestBody.departurePNRNumber,
		departureTypeOfFlight: requestBody.departureTypeOfFlight,
		lengthOfStay: requestBody.lengthOfStay,
		stage: requestBody.stage,
		isDraft: requestBody.isDraft,
		isPriority: requestBody.isPriority,
		others: formattedRequestObj.others,
		userId,
		multitenancyId,
	};
	const travelResult = await travelRepository.upsertTravel(travelObj, client);
	if(commonUtility.checkSuccess(travelResult)){
		return response.success.send(ctx, { responseStatus: statusCode.HttpStatus[200].ADDED });
	}
	throw new response.error.APIError(statusCode.HttpStatus[424].UPDATE_FAILED);
};

module.exports.getTravel = async (ctx) => {
	const { client, userId, cultureCode, multitenancyId } = ctx.meta.details.user;

	const travelObj = {
		applicationAlphId: ctx.params.applicationAlphId,
		client,
		userId,
		multitenancyId,
		cultureCode,
	};

	let [travelDetails, documentDetails] = await Promise.all([
		travelRepository.getTravel(travelObj, client),
		commonRepository.getDocumentDetails({ applicationAlphId: travelObj.applicationAlphId, multitenancyId, userId, type: "flightbookingsv2" }, travelObj.client)
	]);
	if (!commonUtility.checkIfDataExists(travelDetails)) {
		return response.success.send( ctx,{ responseStatus: statusCode.HttpStatus[ 220 ].DATA_NOT_FOUND } );
	}

	let isDocSame = false;
	if (documentDetails && documentDetails.length > 1) {
		for (let index = 0; index < documentDetails.length; index++) {
			if (documentDetails[index].IsDocumentSame) {
				isDocSame = true;
			}
		}
	}
	if (commonUtility.isExtractionEnabled(documentDetails,"isTravelInformationCompleted")) {

		if (isDocSame || commonUtility.strictCompare(documentDetails.length, 1)) {
			//call only once
			let response = await ctx.call("v1.extraction.getDocumentExtractedDetailsById", {
				identifier: documentDetails[0].taigerKeyValue,
				client: travelObj.client
			});

			//mapped the object
			response = await travelRepository.getMappedObj(response, travelObj.client, travelObj.multitenancyId, cultureCode);
			travelDetails = {
				...travelDetails,
				...response
			};
		} else {
			//call for all
			let responses = [];
			for (let index = 0; index < documentDetails.length; index++) {
				responses.push(ctx.call("v1.extraction.getDocumentExtractedDetailsById", {
					identifier: documentDetails[index].taigerKeyValue,
					client: travelObj.client
				}));
			}

			let mergedObj = "";
			Promise.all(responses).then(async (results) => {
				//get first mapped obj
				const firstObj = await travelRepository.getMappedObj(results[0], travelObj.client, travelObj.multitenancyId, cultureCode);
				//get second mapped obj
				const secondObj = await travelRepository.getMappedObj(results[1], travelObj.client, travelObj.multitenancyId, cultureCode);

				mergedObj = travelRepository.getMergedObj(firstObj, secondObj);
			});

			travelDetails = {
				...travelDetails,
				...mergedObj
			};
		}
	}

	let formattedResponse=commonUtility.formatResponse(travelDetails);
	return response.success.send(ctx, { data: formattedResponse });
};
