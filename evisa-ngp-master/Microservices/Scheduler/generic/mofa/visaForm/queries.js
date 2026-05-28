/**
 * Created by tejas shinde on 08/16/2018.
 */
'use strict';

const sqlProcess = require("../../../connection");
const utils = require('../../../utility/common-utility_manager');


let dbQueries = {};

dbQueries.getApplicantDetails = async (Recommanded, MissingDocuments) => {
  const query = `SELECT TAT.ApplicantGroupId, TAG.CreatedDateTime, TAT.WebRefNo, TAT.ApplicationId, TAM.ApplicantId, MMJ.MFA_JurisdictionId,
                      TAP.GivenName, TAP.SurName, TAP.DateOfBirth, MMS.MFA_Mapping_Id AS MaritalStatusId, TAM.MobileNo,VAF.PrimaryEmailId,
                      MSG.MFA_Mapping_Id AS GenderId, NT1.MFA_Mapping_Id, TAP.PassportNo, TAP.DateOfIssue, TAP.PassportExpiryDate, MPT.MFA_Mapping_Id AS PassportTypeId,
                      TAA.Address1,TAA.StateId,STT.Name AS StateName, TAA.CityName, TAA.PinCode, MDL.MFA_Mapping_Id AS DocumentListId,
                      NT3.Name AS ResidenceNationality, MDL.Name AS Document, TAD.Extension,TAD.FileName AS DocumentFileName,TAD.FileContent,
                      VAF.FormerGivenName, VAF.FormerSurName, MNC.MFA_Mapping_Id AS NameChangeReasonId,VAF.MonthlyIncome, VAF.IsBrazilianNationality, MOC.MFA_Mapping_Id AS OccupationId,
                      POT.MFA_Mapping_Id AS PurposeofTripId, VAF.IsParent1Selected,VAF.Parent1GivenName, VAF.Parent1SurName,
                      VAF.Parent1DateOfBirth, VAF.Parent2GivenName,VAF.Parent2SurName, VAF.Parent2DateOfBirth, VAF.LegalGuardian1GivenName,
                      VAF.LegalGuardian1SurName, VAF.LegalGuardian1DateOfBirth, VAF.LegalGuardian2GivenName, VAF.LegalGuardian2SurName,VAF.LegalGuardian2DateOfBirth,
                      TVS.MFAReferenceNumber, TAA.ResidencyId AS countryId, TAP.NationalityId as nationalityId , TAD.Width, TAD.Height , VAF.IsMinor , TAT.StatusId, TAT.MinorCaseId , TAD.SharepointLink , TAD.ApplicantDocId 
                      FROM TrnApplicantGroup TAG INNER JOIN TrnApplicationTrack TAT ON TAG.ApplicantGroupId = TAT.ApplicantGroupId 
                      AND TAT.StatusId in (@INPUT1, @INPUT2)                    
                      LEFT JOIN TrnApplicantMaster TAM ON TAM.ApplicantId = TAT.ApplicantId
                      LEFT JOIN TrnApplicantPassport TAP ON TAP.ApplicantId = TAM.ApplicantId
                      LEFT JOIN TrnVAF VAF ON VAF.ApplicationId = TAT.ApplicationId
                      LEFT JOIN MstMartialStatus MMS ON MMS.Id = TAM.MaritalStatusId
                      LEFT JOIN TrnApplicantDocument TAD ON TAD.ApplicantId = TAT.ApplicantId
                      AND TAD.ApplicationId = TAT.ApplicationId
                      INNER JOIN MstDocumentList MDL ON MDL.Id = TAD.DocumentListId
                      INNER JOIN MstStatus MST ON MST.Id = TAT.StatusId
                      LEFT JOIN MstGender MSG  ON MSG.Id = TAP.GenderId
                      LEFT JOIN MstNationality NT1  ON NT1.Id = TAP.NationalityId
                      LEFT JOIN MstPassportType MPT ON MPT.Id = TAP.PassportTypeId                    
                      LEFT JOIN TrnApplicantAddress TAA ON TAA.ApplicantId = TAM.ApplicantId
                      LEFT JOIN MstState STT ON STT.Id = TAA.StateId                    
                      LEFT JOIN MstNationality NT3 ON NT3.Id = TAA.ResidencyId
                      LEFT JOIN MstMinorCases MMC ON MMC.Id = VAF.MinorCaseId
                      LEFT JOIN MstOccupation MOC ON MOC.Id = VAF.OccupationId
                      LEFT JOIN MstPurposeOfTrip POT ON POT.Id = VAF.PurposeofTripId
                      LEFT JOIN MstRelationShip MRS ON MRS.Id = VAF.RelationShipId
                      LEFT JOIN MstMinistryJurisdiction MMJ ON MMJ.MFA_JurisdictionId = VAF.JurisdictionId
                      LEFT JOIN TrnVisaStatus TVS ON TVS.ApplicationId = TAT.ApplicationId
                      LEFT JOIN MstNameChangeReason MNC ON MNC.Id = VAF.NameChangeReasonId
                      ORDER BY TAG.CreatedDateTime, TAT.ApplicationId`;

  const paramObject = [
    {key: 'INPUT1', value: Recommanded},
    {key: 'INPUT2', value: MissingDocuments}
  ];

  return await sqlProcess.executeQuery(query, paramObject);
}

dbQueries.getStatusId = async (status, client) => {
  const query = `SELECT DISTINCT Id FROM LstStatus AS LS WHERE Ls.masterCode = @INPUT1`;
  const paramObject = [
    {key: 'INPUT1', value: status}
  ];
  return  await sqlProcess.executeQuery(query, paramObject, client);
}

dbQueries.JuridictionIdCityZip = async (city, zipcode, IsActive) => {
  const query = `SELECT DISTINCT MFA_JurisdictionId FROM MstMinistryAddlJurisdiction AS MMIJ
  INNER JOIN MstCity AS MTC ON MMIJ.CityId = MTC.Id
  WHERE MTC.IsActive = @INPUT3 AND MTC.Name = @INPUT1
  AND MMIJ.IsActive = @INPUT3 AND MMIJ.ZipCode = @INPUT2
  AND MMIJ.MFA_JurisdictionId IS NOT NULL`;

  const paramObject = [
    {key: 'INPUT1', value: city},
    {key: 'INPUT2', value: zipcode},
    {key : 'INPUT3', value : IsActive}
  ];

  return await sqlProcess.executeQuery(query, paramObject);
}

dbQueries.JuridictionId = async (field, value, IsActive) => {
  const query = `SELECT DISTINCT MFA_JurisdictionId FROM MstState WHERE ${field} = @INPUT1 AND IsActive = @INPUT2 AND MFA_JurisdictionId IS NOT NULL`;

  const paramObject = [
    {key: 'INPUT1', value: value},
    {key: 'INPUT2', value: IsActive}
  ];

  return  await sqlProcess.executeQuery(query, paramObject);
}

dbQueries.getCountryId = async (name) => {
  const query = `SELECT DISTINCT Id FROM MstNationality WHERE Name = @INPUT1`;
  const paramObject = [
    {key: 'INPUT1', value: name}
  ];

  return await sqlProcess.executeQuery(query, paramObject);
}

dbQueries.getMinistryId = async (name) => {
  const query = `SELECT DISTINCT MFA_JurisdictionId FROM MstMinistryJurisdiction WHERE Abbrevation = @INPUT1`;
  const paramObject = [
    {key: 'INPUT1', value: name}
  ];

  return await sqlProcess.executeQuery(query, paramObject);
}

dbQueries.updateTransactionTrack =  async  (applicationObj, whereObj) => {
  const result = utils.createUpdateStatement('TrnApplicationTrack', applicationObj, 'System', whereObj);
  return await sqlProcess.executeQuery(result.query, result.val);
}

dbQueries.updateTrnVisaStatus =  async  (applicationObj, whereObj, client) => {
  const result = utils.createUpdateStatement('TrnVisaStatus', applicationObj, 'System', whereObj);
  return await sqlProcess.executeQuery(result.query, result.val, client);
}

dbQueries.insertAssessmentHistory =  async  (insertObj) => {
  insertObj.CreatedDateTime = utils.getCurrentDate();
  const queryObj = utils.createInsertStatementWithoutBasicData('TrnApplicationHistory', insertObj, '');
  return await sqlProcess.executeQuery(queryObj.query, queryObj.val);
};

dbQueries.insertTrnVisaStatus =  async  (insertObj) => {
  const queryObj = utils.createInsertStatement('TrnVisaStatus', insertObj, '');
  return await sqlProcess.executeQuery(queryObj.query, queryObj.val);
}

dbQueries.insertClientIntegrationLog =  async  (insertObj,client) => {
  const queryObj = utils.createInsertStatement('ClientIntegrationLog', insertObj, '');
  return await sqlProcess.executeQuery(queryObj.query, queryObj.val,client);
}

dbQueries.getVisaStatusDetails =  async  (mfaRefNum) => {
  const query = `SELECT DISTINCT ApplicationId FROM TrnVisaStatus WHERE MFAReferenceNumber = @INPUT1`;
  const paramObject = [
    {key: 'INPUT1', value: mfaRefNum}
  ];

  return await sqlProcess.executeQuery(query, paramObject);
}

dbQueries.getRejectedApplicantDetails =  async  (rejectedStatus, applicantId) => {
  const query = `SELECT DISTINCT TAP.ApplicantId, TAT.WebRefNo, TAP.GivenName, TAP.SurName, TAP.MiddleName, TrnVAF.PrimaryEmailId 
  FROM TrnApplicationTrack AS TAT INNER JOIN TrnApplicantPassport AS TAP
  ON TAT.ApplicantId = TAP.ApplicantId
  INNER JOIN TrnVAF on TAT.ApplicationId = TrnVAF.ApplicationId
  WHERE TAT.StatusId = @INPUT1 AND TAT.ApplicationId = @INPUT2`;
  const paramObject = [
    {key: 'INPUT1', value: rejectedStatus},
    {key: 'INPUT2', value: applicantId}
  ];

  return await sqlProcess.executeQuery(query, paramObject);
}

dbQueries.getToMailId =  async  (template) => {
  const query = `SELECT DISTINCT ToMail FROM MstEmailTemplates WHERE EmailTemplateName = @INPUT1`;
  const paramObject = [
    {key: 'INPUT1', value: template}
  ];

  return await sqlProcess.executeQuery(query, paramObject);
}

dbQueries.getCountryDetails =  async  (webRefNo) => {
  const query = `SELECT DISTINCT TAA.ResidencyId AS countryId, TAP.NationalityId as nationalityId, MST.Name AS StateName, TAA.CityName, TAA.PinCode
                  FROM TrnApplicationTrack AS TAT
                  INNER JOIN TrnApplicantAddress AS TAA ON TAT.ApplicantId = TAA.ApplicantId
                  INNER JOIN TrnApplicantPassport AS TAP ON TAT.ApplicantId = TAP.ApplicantId
                  INNER JOIN MstState AS MST ON MST.Id = TAT.StatusId 
                  where WebRefNo = @INPUT1`;
  const paramObject = [
    {key: 'INPUT1', value: webRefNo}
  ];

  return await sqlProcess.executeQuery(query, paramObject);
}

dbQueries.updateJuridictionId =  async  (applicationObj, whereObj) => {
  const result = utils.createUpdateStatement('TrnVAF', applicationObj, 'System', whereObj);
  return await sqlProcess.executeQuery(result.query, result.val);
}

dbQueries.updateTable =  async  (tableName, applicationObj, whereObj) => {
  const result = utils.createUpdateStatement(tableName, applicationObj, 'System', whereObj);
  return await sqlProcess.executeQuery(result.query, result.val);
}

dbQueries.getApplicantDetailsEVisa =  async  (mofaApproved) => {
  const query = `SELECT DISTINCT TAT.ApplicantGroupId, TAG.CreatedDateTime, TAT.WebRefNo, TAT.ApplicationId, TAM.ApplicantId, 
                      TAP.GivenName, TAP.SurName, TAP.DateOfBirth, TAM.MobileNo,VAF.PrimaryEmailId,
                      MSG.Name AS Gender, TAP.PassportNo, TAP.DateOfIssue, TAP.PassportExpiryDate, 
                      NT1.Name AS Nationality, TVS.MFAReferenceNumber, TVS.VisaNumber, TVS.strDateOfVisaIssue, TVS.strDateOfVisaExpiry,                                                                 
                      TVS.VisaSticker							
                      FROM TrnApplicantGroup TAG INNER JOIN TrnApplicationTrack TAT ON TAG.ApplicantGroupId = TAT.ApplicantGroupId 
                      AND TAT.StatusId in (@INPUT1)         
                      LEFT JOIN TrnApplicantMaster TAM ON TAM.ApplicantId = TAT.ApplicantId                                
                      LEFT JOIN TrnApplicantPassport TAP ON TAP.ApplicantId = TAM.ApplicantId
                      LEFT JOIN TrnVAF VAF ON VAF.ApplicationId = TAT.ApplicationId                   
                      LEFT JOIN MstGender MSG  ON MSG.Id = TAP.GenderId
                      LEFT JOIN MstNationality NT1  ON NT1.Id = TAP.NationalityId         
                      LEFT JOIN TrnVisaStatus TVS ON TVS.ApplicationId = TAT.ApplicationId            
                      ORDER BY TAG.CreatedDateTime DESC`;
  const paramObject = [
    {key: 'INPUT1', value: mofaApproved}
  ];

  return await sqlProcess.executeQuery(query, paramObject);
}

dbQueries.getMissingDocumentComments  =  async  (applicationId, statusId) => {
    const query = `select DISTINCT Comments, CreatedDateTime from TrnApplicationHistory
                    where ApplicationId = @INPUT1 and StatusId = @INPUT2
                    order by CreatedDateTime desc`;

    const paramObject = [
        {key: 'INPUT1', value: applicationId},
        {key: 'INPUT2', value: statusId}
    ];

    return await sqlProcess.executeQuery(query, paramObject);
}

dbQueries.getCurrentStatus =  async  (applicationId) => {
    const query = `select DISTINCT StatusId from TrnApplicationTrack
                    where ApplicationId = @INPUT1`;

    const paramObject = [
        {key: 'INPUT1', value: applicationId}
    ];

    return await sqlProcess.executeQuery(query, paramObject);
}
module.exports = dbQueries;


