/**
 * @module TravelRepository
 * @description Respository for Travel
 * @author TejasShinde
 */
const sqlProcess = require("../../database_adapters/mssql/index");
const { commonUtility } = require("./../../utility");
const commonRepository = require("./../common");

module.exports.upsertTravel = async (data, client) => {
	let values = [
		{ key: "applicationAlphId", value: data.applicationAlphId },
		{ key: "multitenancyId", value: data.multitenancyId },
		{ key: "userId", value: data.userId },
		{ key: "boardedCountry", value: data.boardedCountry },
		{ key: "arrivalAirportId", value: data.arrivalAirportId },
		{ key: "arrivalDate", value: data.arrivalDate },
		{ key: "arrivalTime", value: data.arrivalTime },
		{ key: "arrivalFlightNumber", value: data.arrivalFlightNumber },
		{ key: "arrivalAirlinesId", value: data.arrivalAirlinesId },
		{ key: "arrivalPNRNumber", value: data.arrivalPNRNumber },
		{ key: "arrivalTypeOfFlight", value: data.arrivalTypeOfFlight },
		{ key: "departureAirportId", value: data.departureAirportId },
		{ key: "departureDate", value: data.departureDate },
		{ key: "departureTime", value: data.departureTime },
		{ key: "departureFlightNumber", value: data.departureFlightNumber },
		{ key: "departureAirlinesId", value: data.departureAirlinesId },
		{ key: "departurePNRNumber", value: data.departurePNRNumber },
		{ key: "departureTypeOfFlight", value: data.departureTypeOfFlight },
		{ key: "lengthOfStay", value: data.lengthOfStay },
		{ key: "others", value: JSON.stringify(data.others) },
		{ key: "isDraftFlag", value: data.isDraft },
		{ key: "nextStatusName", value: data.stage },
		{ key: "isPriorityFlag", value: data.isPriority }
	];


	const travelContents = await sqlProcess.executeStoredProcedure(
		"PROC_Online_TravelInformationAdd",
		values,
		client
	);

	return commonUtility.extractSingleDataFromQueryOutput(travelContents);
};

module.exports.getTravel = async (queryData, client) => {

	const query = `SELECT boardedCountry, arrivalAirportId, arrivalDate, arrivalTime, arrivalFlightNumber, arrivalAirlinesId, arrivalPNRNumber,
				arrivalTypeOfFlight, departureAirportId, departureDate, departureTime, departureFlightNumber, departureAirlinesId,
				departurePNRNumber, departureTypeOfFlight, lengthOfStay, TTI.others
				FROM TrnApplicationTrack TAT INNER JOIN TrnTravelInformation TTI
				ON TAT.travelInformationId = TTI.travelInformationId
				WHERE TAT.multitenancyId = @multitenancyId AND TAT.applicationAlphId = @applicationAlphId AND TAT.createdBy = @userId`;

	const values = [
		{ key: "multitenancyId", value: queryData.multitenancyId },
		{ key: "applicationAlphId", value: queryData.applicationAlphId },
		{ key: "userId", value: queryData.userId },
	];
	const dbResult = await sqlProcess.executeQuery( query,values,client );
	return commonUtility.extractSingleDataFromQueryOutput( dbResult );
};

module.exports.getMappedObj = async (travelObj, client, multitenancyId, cultureCode) => {

	//remove buffer content
	delete travelObj.fileContent;
	let queryData={
		cultureCode,
		multitenancyId,
	};

	return {
		arrivalAirlinesId: travelObj.ArrivalAirlinesId?await commonRepository.getMasterForExtraction( queryData,"MstAirLines",travelObj.ArrivalAirlinesId,client ):"",
		arrivalAirportId: travelObj.ArrivalAirportId?await commonRepository.getMasterForExtraction( queryData,"MstAirport",travelObj.ArrivalAirportId,client ):"",
		arrivalDate: travelObj.ArrivalDate?commonUtility.getFormattedDate( travelObj.ArrivalDate ):"",
		arrivalFlightNumber: travelObj.ArrivalFlightNumber?travelObj.ArrivalFlightNumber:"",
		arrivalPNRNumber: travelObj.ArrivalPNRNumber?travelObj.ArrivalPNRNumber:"",
		arrivalTime: travelObj.ArrivalTime?commonUtility.getFormattedTime( travelObj.ArrivalTime ):"",
		boardedCountry: travelObj.BoardedCountry?await commonRepository.getMasterForExtraction( queryData,"MstNationality",travelObj.BoardedCountry,client ):"",
		departureAirlinesId: travelObj.DepartureAirlinesId?await commonRepository.getMasterForExtraction( queryData,"MstAirLines",travelObj.DepartureAirlinesId,client ):"",
		departureDate: travelObj.DepartureDate?commonUtility.getFormattedDate( travelObj.DepartureDate ):"",
		departureFlightNumber: travelObj.DepartureFlightNumber?travelObj.DepartureFlightNumber:"",
		departurePNRNumber: travelObj.DeparturePNRNumber?travelObj.DeparturePNRNumber:"",
		departureTime: travelObj.DepartureTime?commonUtility.getFormattedTime( travelObj.DepartureTime ):"",
		lengthOfStay: travelObj.LengthOfStay?travelObj.LengthOfStay.replace( "days","" ):""
	};
};

module.exports.getMergedObj = (obj1, obj2) => {
	return {
		arrivalAirlinesId: obj1.arrivalAirlinesId?obj1.arrivalAirlinesId:obj2.arrivalAirlinesId,
		arrivalAirportId: obj1.arrivalAirportId?obj1.arrivalAirportId:obj2.arrivalAirportId,
		arrivalDate: obj1.arrivalDate?obj1.arrivalDate:obj2.arrivalDate,
		arrivalFlightNumber: obj1.arrivalFlightNumber?obj1.arrivalFlightNumber:obj2.arrivalFlightNumber,
		arrivalPNRNumber: obj1.arrivalPNRNumber?obj1.arrivalPNRNumber:obj2.arrivalPNRNumber,
		arrivalTime: obj1.arrivalTime?obj1.arrivalTime:obj2.arrivalTime,
		boardedCountry: obj1.boardedCountry?obj1.boardedCountry:obj2.boardedCountry,
		departureAirlinesId: obj1.departureAirlinesId?obj1.departureAirlinesId:obj2.departureAirlinesId,
		departureDate: obj1.departureDate?obj1.departureDate:obj2.departureDate,
		departureFlightNumber: obj1.departureFlightNumber?obj1.departureFlightNumber:obj2.departureFlightNumber,
		departurePNRNumber: obj1.departurePNRNumber?obj1.departurePNRNumber:obj2.departurePNRNumber,
		departureTime: obj1.departureTime?obj1.departureTime:obj2.departureTime,
		lengthOfStay: obj1.lengthOfStay?obj1.lengthOfStay:obj2.lengthOfStay
	};
};
