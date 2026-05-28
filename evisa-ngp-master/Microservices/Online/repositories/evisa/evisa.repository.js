/**
 * @module EvisaRepository
 * @description Respository for Evisa
 * @author Sameer Sinha
 */

const sqlProcess = require("../../database_adapters/mssql/index");
const commonUtility = require("../../utility");
const commonRepository = require("../common");

module.exports.getApplicantDetailsEvisa = async (data, client) => {
	//console.log("----->>>>>----- DATA ----->>>>>-----", data);

	const query = `select 
			TAP.givenName, 
			TAP.surName, 
			TAP.middleName,
			TAP.dateOfBirth,
			TAP.passportNumber,
			TAP.issueDate,
			TAP.expiryDate,
			MG.masterCode as 'Sex',
			MN.description as 'Nationality',
			TVS.visaExpiryDate,
			TVS.visaSticker
		from 
			TrnApplicantPassport TAP
			inner join TrnApplicationTrack TAT
			on TAP.passportId = TAT.passportID
			inner join TrnVisaStatus TVS
			on TAT.applicationNumId = TVS.applicationNumId
			inner join MstGender MG
			on TAP.genderId = MG.id
			inner join MstNationality MN
			on TAP.nationalityId = MN.id
		where TVS.visaNumber = @INPUT1`;

	const values = [
	  { key: "INPUT1", value: data.evisaNumber }
	];

	return sqlProcess.executeQuery(query, values, client);
};
