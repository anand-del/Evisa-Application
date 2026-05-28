'use strict';

const encryption = require('../../../utility/encryption_manager');
const configuration = require("../../../configuration/configuration")();
const utility = require('./mofautility');
const resizeImg = require('./resizeimg');
const fs = require('fs');
const dbQueries = require('./queries');
const appConfig = require('../config/appconfig.json');
const utils = require('../../../utility/common-utility_manager');

const visaForm = {};

visaForm.populateJson = async (applicantData,client) => {
  let visaObj = '';
  try {
    if(applicantData) {
      visaObj = JSON.parse(fs.readFileSync(__dirname + '/evisajson.json', 'utf8'));
      //webrefno
      visaObj.idVFS = applicantData.WebRefNo;
      //Jurisdiction id
      visaObj.lotacao = applicantData.MFA_JurisdictionId;
      //applicant personal details
      visaObj.formularioEVisa.prenome = applicantData.GivenName ? encryption.decrypt(applicantData.GivenName,configuration.PI_SALT) : null;
      visaObj.formularioEVisa.sobrenome = applicantData.SurName ? encryption.decrypt(applicantData.SurName,configuration.PI_SALT) : null;
      visaObj.formularioEVisa.dataNascimento = applicantData.DateOfBirth ;
      // visaObj.formularioEVisa.aprovacaoViagemMenor = applicantData.IsMinor ? visaForm.getMinorCaseId(applicantData.MinorCaseId) : 1;
      visaObj.formularioEVisa.sexo = applicantData.GenderId;
      const formerSurName = applicantData.FormerSurName ? encryption.decrypt(applicantData.FormerSurName,configuration.PI_SALT) : '';
      if(formerSurName) {
        visaObj.formularioEVisa.possuiNomesAnteriores = true;
      }
      visaObj.formularioEVisa.nomesAnteriores.prenome = applicantData.FormerGivenName ? encryption.decrypt(applicantData.FormerGivenName,configuration.PI_SALT) : null;
      visaObj.formularioEVisa.nomesAnteriores.sobrenome = applicantData.FormerSurName ? encryption.decrypt(applicantData.FormerSurName,configuration.PI_SALT) : null;
      // visaObj.formularioEVisa.nomesAnteriores.motivo = applicantData.NameChangeReasonId;
      visaObj.formularioEVisa.estadoCivil = applicantData.MaritalStatusId;
      visaObj.formularioEVisa.possuiNacionalidadeBrasileira = applicantData.IsBrazilianNationality ? applicantData.IsBrazilianNationality : false;
      visaObj.formularioEVisa.paisNacionalidade = applicantData.ResidenceNationality;

      //applicant parent 2 details
      if(applicantData.IsParent1Selected == 1) {
          visaObj.formularioEVisa.naoConstaMae = false;
          visaObj.formularioEVisa.mae.prenome = applicantData.Parent2GivenName ? applicantData.Parent2GivenName : null;
          visaObj.formularioEVisa.mae.sobrenome = applicantData.Parent2SurName ? applicantData.Parent2SurName : null;
          visaObj.formularioEVisa.mae.dataNascimento = applicantData.Parent2DateOfBirth ;

          visaObj.formularioEVisa.naoConstaPai = false;
          visaObj.formularioEVisa.pai.prenome = applicantData.Parent1GivenName ? applicantData.Parent1GivenName : null;
          visaObj.formularioEVisa.pai.sobrenome = applicantData.Parent1SurName ? applicantData.Parent1SurName : null;
          visaObj.formularioEVisa.pai.dataNascimento = applicantData.Parent1DateOfBirth;
      }

      if(applicantData.IslegalRepresentative == 1){
        visaObj.formularioEVisa.naoConstaPrimeiroRepresentanteLegal = false;
        visaObj.formularioEVisa.primeiroRepresentanteLegal.prenome = applicantData.LegalGuardian1GivenName ;
        visaObj.formularioEVisa.primeiroRepresentanteLegal.sobrenome = applicantData.LegalGuardian1SurName ;
        visaObj.formularioEVisa.primeiroRepresentanteLegal.dataNascimento = applicantData.LegalGuardian1DateOfBirth ;
      
        visaObj.formularioEVisa.naoConstaSegundoRepresentanteLegal = false;
        visaObj.formularioEVisa.segundoRepresentanteLegal.prenome = applicantData.LegalGuardian2GivenName ;
        visaObj.formularioEVisa.segundoRepresentanteLegal.sobrenome = applicantData.LegalGuardian2SurName ;
        visaObj.formularioEVisa.segundoRepresentanteLegal.dataNascimento = applicantData.LegalGuardian2DateOfBirth ;
      }

      //applicant passport and trip details
      visaObj.formularioEVisa.motivoViagem = applicantData.PurposeofTripId;
      visaObj.formularioEVisa.tipoDocumentoViagemVisto = applicantData.PassportTypeId;
      visaObj.formularioEVisa.numeroDocumento = applicantData.PassportNo ? encryption.decrypt(applicantData.PassportNo,configuration.PI_SALT) : null;
      visaObj.formularioEVisa.dataExpedicao = applicantData.DateOfIssue ;
      visaObj.formularioEVisa.dataExpiracao = applicantData.PassportExpiryDate ;
      visaObj.formularioEVisa.profissao = applicantData.OccupationId;

      if(applicantData.personalMeanOfContactId == 0){
        visaObj.formularioEVisa.formasContato[0].conteudo = applicantData.emailAddress;
      }else{
        visaObj.formularioEVisa.formasContato[0].conteudo = applicantData.PrimaryEmailId;  
      }

      if(applicantData.MobileNo == null){
        visaObj.formularioEVisa.formasContato[1].conteudo = applicantData.landlineNumber ? applicantData.landlineNumber : "0000000";
      }else{
        visaObj.formularioEVisa.formasContato[1].conteudo = applicantData.MobileNo ? applicantData.MobileNo : "0000000";
      }

      //applicant nationality and address details
      visaObj.formularioEVisa.endereco.idPais = applicantData.MFA_Mapping_Id;
      visaObj.formularioEVisa.endereco.uf = applicantData.StateName;
      visaObj.formularioEVisa.endereco.cidade = applicantData.CityName;
      visaObj.formularioEVisa.endereco.logradouro = applicantData.Address1;
      visaObj.formularioEVisa.endereco.cep = applicantData.PinCode;

      //for each document list create arquivosDigitalizados
      let docListCount = applicantData.documentList.length;
      visaObj.formularioEVisa.arquivosDigitalizados = [];
      for(let i=0; i<docListCount; i++) {
        let docObj = applicantData.documentList[i];
        visaObj.formularioEVisa.arquivosDigitalizados.push({"tipoArquivoUpload" : docObj.DocumentListId ? docObj.DocumentListId : null,
          "descricaoOutros" : docObj.Document ? docObj.Document : null,
          "bytes" : await resizeImg.getResizedImg(docObj.Document, docObj.FileContent, docObj.SharepointLink, docObj.ApplicantDocId),
          "mimeType" :  docObj.DocumentFileName ? utility.getMimeType(docObj.DocumentFileName) : null,
          "originalFileName" : docObj.DocumentFileName ? utility.changeFileExtension(docObj.DocumentFileName) : null});
      }

      //applicant monthlyincome
      visaObj.formularioEVisa.proventosMensais = applicantData.MonthlyIncome;
    }
  } catch (err) {
    return '';
  }
   return visaObj;
}

visaForm.getVisaJson = async (applicantData,client) => {
     return await visaForm.populateJson(applicantData,client);
}
visaForm.getMinorCaseId = (minorCaseId) => {
    if(utils.strictCompare(minorCaseId, appConfig.BOTH_PARENTS)) {
        return appConfig.BOTH_PARENTS - 1;
    } else if(utils.strictCompare(minorCaseId, appConfig.ONLY_PARENT)) {
        return appConfig.ONLY_PARENT - 1;
    } else if(utils.strictCompare(minorCaseId, appConfig.ONLY_LEGEL_GUARDIAN)) {
        return appConfig.ONLY_LEGEL_GUARDIAN - 1;
    } else if(utils.strictCompare(minorCaseId, appConfig.BOTH_LEGEL_GUARDIAN)) {
        return appConfig.BOTH_LEGEL_GUARDIAN - 1;
    }
}
module.exports = visaForm;