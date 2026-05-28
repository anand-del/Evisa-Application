/**
 * Created by tejas shinde on 08/27/2018.
 */
'use strict';
const dbQueries = require('./queries');
const config = require('../config/appconfig.json');

const mapJuridiction = {};

mapJuridiction.mapjuridiction = async (mappingObj) => {
  try {
      let juridictionId = '';
      //check for first if nationality and COR is same
      if(mappingObj.countryId === mappingObj.nationalityId) {
          //If COR & Nationality is USA and State is CALIFORNIA then Jurisdiction should be chosen based on the selected City and Zip Code
          if(mappingObj.StateName.toUpperCase() === 'CALIFORNIA') {
              const juridicationCityZip = await dbQueries.JuridictionIdCityZip(mappingObj.CityName, mappingObj.PinCode, 1);
              if(juridicationCityZip) {
                  juridictionId = juridicationCityZip.recordset[0] ? juridicationCityZip.recordset[0].MFA_JurisdictionId : '';
              }
          }
          //If Nationality and COR are same then Jurisdcition should be chosen based on the selected State
          else {
              const juridictionState = await dbQueries.JuridictionId('Name', mappingObj.StateName, 1);
              if(juridictionState) {
                  juridictionId = juridictionState.recordset[0] ? juridictionState.recordset[0].MFA_JurisdictionId : '';
              }
          }
      }
      //If Nationality and COR are different
      else {
          //If Nationality is USA and COR is PUERTO RICO then MIAMI CG should be chosen as Jurisdiction
          const USA_CountryId = await dbQueries.getCountryId(config.USA_Name);
          const PUERTO_RICO_CountryId = await dbQueries.getCountryId(config.PR_Name);
          const MIAMI_Consulate_Id =  await dbQueries.getMinistryId(config.Miami_Name);

          const USA_Id = USA_CountryId.recordset[0] ? USA_CountryId.recordset[0].Id : '';
          const PUERTO_RICO_Id = PUERTO_RICO_CountryId.recordset[0] ? PUERTO_RICO_CountryId.recordset[0].Id : '';
          const MIAMI_Consulate = MIAMI_Consulate_Id.recordset[0] ? MIAMI_Consulate_Id.recordset[0].MFA_JurisdictionId : '';

          if(mappingObj.nationalityId === USA_Id && mappingObj.countryId === PUERTO_RICO_Id) {
              juridictionId = MIAMI_Consulate;
          }
          //If above condition is not met then Jurisdcition should be chosen randomly based on the selected Nationality
          else {
              const juridictionNationality = await dbQueries.JuridictionId('NationalityId', mappingObj.nationalityId, 1);
              const juridictionNationalityList = juridictionNationality.recordset ? juridictionNationality.recordset : [];
              const juridictionObj = juridictionNationalityList[Math.floor(Math.random() * juridictionNationalityList.length)];
              juridictionId = juridictionObj.MFA_JurisdictionId;
          }
      }

      let NearestJurisdictionId = '';
      if(juridictionId) {
          NearestJurisdictionId = juridictionId;
      } else {
          const juridictionNationality = await dbQueries.JuridictionId('NationalityId', mappingObj.nationalityId, 1);
          const juridictionNationalityList = juridictionNationality && juridictionNationality.recordset ? juridictionNationality.recordset.MFA_JurisdictionId : [];
          const juridictionObj = juridictionNationalityList ? juridictionNationalityList[Math.floor(Math.random() * juridictionNationalityList.length)] : '';
          NearestJurisdictionId = juridictionObj ? juridictionObj.MFA_JurisdictionId : '';
      }
      return NearestJurisdictionId;
  } catch (error) {
      return '';
  }
}

module.exports = mapJuridiction;
