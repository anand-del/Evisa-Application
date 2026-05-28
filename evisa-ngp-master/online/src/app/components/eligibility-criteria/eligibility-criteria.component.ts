import { Component, OnInit } from '@angular/core';
import { BaseFormComponent } from '@components/base-form/base-form.component';
import { Constants, ERRORS, STORAGE_KEYS } from '@models/constants';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { HttpParams } from '@angular/common/http';
import { MatDialogConfig, MatDialog } from '@angular/material/dialog';
import { CommonDialogBoxComponent } from '@components/common-dialog-box/common-dialog-box.component';
import moment from 'moment';

@Component({
  selector: 'app-eligibility-criteria',
  templateUrl: './eligibility-criteria.component.html',
  styleUrls: ['./eligibility-criteria.component.css']

})
export class EligibilityCriteriaComponent extends BaseFormComponent implements OnInit {
  scope: any = this;
  messages: string;
  isAirwayCustomer = false;
  ImmigrationOfficeMessages: string;
  stampingLocationMessages: string;
  stampMessages: string;

  constructor(private dialog: MatDialog) {
    super();
    this.initBaseForm(Constants.modules.ELIGIBILITY_CRITERIA);
  }
  /**
   * Initialize the component
   */
  ngOnInit(): void {
    // overflow: auto;
    // text-overflow: clip;
    if (this.sessionService.getStorageValue('tenent') === Constants.mission.BRA) {
      const ss = document.getElementsByClassName('mat-option-text')[0];
    }
    if (this.sessionService.getStorageValue('tenent') === Constants.mission.IDN) {
      if (sessionStorage.getItem('isAirwaysUser') === Constants.missionCustomer[this.sessionService.tenent]) {
        this.isAirwayCustomer = true;
        sessionStorage.setItem('isAirwayCustomer', this.isAirwayCustomer.toString());
      } else {
        sessionStorage.setItem('isAirwayCustomer', this.isAirwayCustomer.toString());
      }
    }
    this.utilityService.disableBrowswerBack();
  }
  /**
   * This method will save the form and continue to the next module
   * @param url - save api url
   */
  async saveAndContinue(url: any, params: any): Promise<any> {
    try {
      if (!this.currentFormGroup || !this.currentFormGroup.valid) {
        await this.scrollToInvalidForm(this.currentFormGroup);
        return;
      }
      const resp = this.setVisaCategory();
      const vType = this.setVisaType();
      if (this.dataShareService.tempRouteId) {
        this.sessionService.setRouteId(this.dataShareService.tempRouteId);
      }
      

      const dialogConfig = new MatDialogConfig();
      dialogConfig.data = {
        dialogDisplay: 'small',
        body: this.stampMessages,
        translateBody: true,
        rightButton: 'reviewAndPayment.buttons.button4',
        translateRightButton: true,
        leftButton: 'commonSections.buttons.button3',
        translateLeftButton: true
      };

      if(this.sessionService.getStorageValue('tenent') === Constants.mission.JPN){
        dialogConfig.data = {
          dialogDisplay: 'small',
          body: 'eligibilityCriteria.pageDetails.para3',
          translateBody: true,
          rightButton: 'commonSections.buttons.button24',
          translateRightButton: true
        };
      }

      if (this.sessionService.getStorageValue('tenent') === Constants.mission.THAI || this.sessionService.getStorageValue('tenent') === Constants.mission.JPN) {
        const dialogRef = this.dialog.open(CommonDialogBoxComponent, dialogConfig);
        dialogRef.afterClosed().subscribe((result: any) => {
          if (result) {
            this.callToSaveContine(url, params, resp, vType);
          }
        });
      } else {
        this.callToSaveContine(url, params, resp, vType);
      }

    } catch (error) {
      this.logger.error(error);
    }
   
  }


  async callToSaveContine(url: any, params: any, resp: any, vType: any): Promise<void> {
    if (resp && vType) {
      // const savedDataResp: object = await super.saveFormData(url).catch(err => { throw new Error(err); }).then(val => val);
      let constructedParams = this.coreCommonService.extractAndConstructParams(params, this.currentFormGroup);
      constructedParams = this.addFlowSequenceToParams(constructedParams, this.coreSessionService.getApplicationSchema());
      const savedDataResp: object = await super.saveApplicantModule(url, constructedParams).catch((err) => {
        this.logger.error(err);
        throw new Error(err);
      });

      if (savedDataResp.hasOwnProperty('applicationAlphId')) {
        this.sessionService.setApplicantAplhaId(savedDataResp['applicationAlphId']);
      }
      if (savedDataResp.hasOwnProperty('applicantGroupAlphId')) {
        this.sessionService.setApplicantGroupAplhaId(savedDataResp['applicantGroupAlphId']);
      }
      if (this.sessionService.applicantGroupAplhaId != null) {
        this.commonService.updateLeftPanel({ applicationAlphId: savedDataResp['applicationAlphId'] });
      }
      if (savedDataResp.hasOwnProperty('routeId')) {
        this.sessionService.setRouteId(savedDataResp['routeId']);
      }
      this.resetPrimaryApplicantData();
      this.routeNext();
      
    }
  }

  /**
   * This method will reset the primary applicant's data after submit eligibility
   */
  resetPrimaryApplicantData(): void {
    localStorage.removeItem(STORAGE_KEYS.primaryVisaCatg);
    localStorage.removeItem(STORAGE_KEYS.primaryVisaType);
    localStorage.removeItem(STORAGE_KEYS.primaryGroupMFAKey);
  }

  /**
   * This method will set the visa category
   */
  private setVisaCategory(): boolean {
    const visaCategory = this.currentFormGroup.get('visaCategoryId')?.value;
    let resp = true;
    if (visaCategory) {
      this.sessionService.setCurrApplicantVisaCategory(visaCategory);
    } else {
      resp = false;
    }
    return resp;
  }

  /**
   * This method will set the visa type
   */
  private setVisaType(): number {
    try {
      if (this.sessionService.getStorageValue('tenent') === 'qat'){
        this.currentFormGroup.addControl('visaTypeId', new FormControl(this.sessionService.getValue(STORAGE_KEYS.visaTypeId), Validators.required));
      }
      const visaType = this.currentFormGroup.get('visaTypeId').value ? this.currentFormGroup.get('visaTypeId').value : null;
      if (visaType) {
        this.sessionService.setCurrApplicantVisaType(visaType);
      }
      return visaType;
    } catch (error) {
      this.logger.error(error);
      throw error;
    }
  }

  /**
   * This function will filter control based on selected value and saves filtered schema to session
   * Usually called on value change from eligibility criteria. Function ref in schema
   * @param fieldSchema - application schema
   * @param selectedVal - selected value
   * @param form - angular form group
   * @param params - params if any
   */
  filterControlsOnValue(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): void {
   
    
    const appSchema = this.coreSessionService.getApplicationSchema();
    const filteredSchema = this.coreCommonService.filterControlsOnSelectedValues(appSchema, selectedVal);
    this.coreSessionService.saveApplicationSchemaInBrowser(filteredSchema);
    // if (this.sessionService.getStorageValue('applicationAlphId') === "" ){
    //  this.currentFormGroup.controls['ImmigrationOffice'].reset();
    //  this.currentFormGroup.controls['stampingLocation'].reset();
    // }

   const temp = this.sessionService.currentApplicantVisaCat;
   
    if(selectedVal != null  && fieldSchema.logicalName == 'visaCategoryId' && temp != selectedVal){
      form.controls['ImmigrationOffice'].reset();
      form.controls['stampingLocation'].reset();
    }
    
     //this.currentFormGroup.reset();
  }

  /**
   * Saves route id to data-share service. Called from schema
   */
  async saveRouteId(fieldSchema: any, selectedVal: any, form: FormGroup): Promise<number> {
    try {
      const apiObj = this.coreCommonService.extractApiAsPerDomain(fieldSchema['optionsListApi']);
      let data: Array<any>;
      if (apiObj['params'] && Array.isArray(apiObj['params']) && apiObj['params'].length > 0) {
        const params = new HttpParams({ fromObject: this.coreCommonService.extractAndConstructParams(apiObj['params'], form) });
        data = await this.httpService
          .doGet(apiObj['url'], params)
          .toPromise()
          .catch((error) => {
            this.logger.error(error);
            throw error;
          });
      } else {
        data = await this.httpService
          .doGet(apiObj['url'])
          .toPromise()
          .catch((error) => {
            this.logger.error(error);
            throw error;
          });
      }
      const selectedValObj = data.find((val: any) => String(val[apiObj?.valueKey]) === String(selectedVal));
      if (selectedValObj && selectedValObj.hasOwnProperty('routeId')) {
        this.dataShareService.tempRouteId = Number(selectedValObj.routeId);
        this.sessionService.setStorageValue('temp_route_id', this.dataShareService.tempRouteId);
      } else {
        throw new Error(ERRORS.ROUTE_ID_FETCH_FAILED);
      }
      if (selectedValObj && selectedValObj.hasOwnProperty('route')) {
        this.sessionService.setStorageValue(STORAGE_KEYS.routeName, selectedValObj.route);
      }
      return selectedValObj?.routeId;
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will set the residencyCode, misionCode req for submit eligibility
   */
  async saveLoginCodes(fieldSchema: any, selectedVal: any, form: FormGroup): Promise<boolean> {
    try {
      const apiObj = this.coreCommonService.extractApiAsPerDomain(fieldSchema['optionsListApi']);
      let data: Array<any>;
      if (apiObj['params'] && Array.isArray(apiObj['params']) && apiObj['params'].length > 0) {
        const params = new HttpParams({ fromObject: this.coreCommonService.extractAndConstructParams(apiObj['params'], form) });
        data = await this.httpService
          .doGet(apiObj['url'], params)
          .toPromise()
          .catch((error) => {
            this.logger.error(error);
            throw error;
          });
      } else {
        data = await this.httpService
          .doGet(apiObj['url'])
          .toPromise()
          .catch((error) => {
            this.logger.error(error);
            throw error;
          });
      }
      const selectedValObj = data.find((val: any) => this.utilityService.strictCompare(String(val[apiObj?.valueKey]), String(selectedVal)));
      if (selectedValObj && selectedValObj.hasOwnProperty('residencyCode')) {
        this.sessionService.setStorageValue(STORAGE_KEYS.residencyCode, selectedValObj.residencyCode);
      }

      if (selectedValObj && selectedValObj.hasOwnProperty('destinationCode')) {
        this.sessionService.setStorageValue(STORAGE_KEYS.destinationCode, selectedValObj.destinationCode);
      }
      return true;
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * Modify params and add flowSequence to params
   * @param params - api params
   * @param applicationSchema - application schema containing filtered modules
   */
  private addFlowSequenceToParams(params: object, applicationSchema: object): any {
    try {
      const paramsCopy = JSON.parse(JSON.stringify(params));
      paramsCopy['flowSequence'] = Array.from(applicationSchema['modules']).map((m) => m['logicalName']);

      if (!this.getProductConfigFlags(Constants.GET_PRODUCT_CONFIG_FLAG.internalLoginMechanism)) {
        paramsCopy['missionCode'] = this.sessionService.getStorageValue(STORAGE_KEYS.destinationCode);
        paramsCopy['residencyCode'] = this.sessionService.getStorageValue(STORAGE_KEYS.residencyCode);
      }
      return paramsCopy;
    } catch (error) {
      this.logger.error(error);
      throw error;
    }
  }

  /**
   * Binding the residencyId with POSLocation
   */
  async bindPOSLocation(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): Promise<void> {
    for (const param of params) {
      form.get(param.key).setValue(form.get(param.value).value);
    }
  }

  /**
   * save route id
   * @param fieldSchema - field schema
   * @param selectedVal - selected value
   * @param form - form
   * @param params - parameters
   */
  saveStaticRouteId(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): void {
    const valueOfParams = this.coreCommonService.extractAndConstructParams(params, this.currentFormGroup);
    for (const key of Object.keys(valueOfParams)) {
      this.dataShareService.tempRouteId = valueOfParams[key];
      this.sessionService.setStorageValue('temp_route_id', this.dataShareService.tempRouteId);
    }
  }

  /**
   * Call visa types API
   */
  async IsOnorOffShore(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): Promise<void> {
    const newParams = this.coreCommonService.extractAndConstructParams(params, form);
    const data = await this.httpService
    .doGet(Constants.cacheApi['VISA-TYPES-QATAR'], new HttpParams({ fromObject: newParams }))
    .toPromise()
    .catch((error) => {
      this.logger.error(error);
      throw error;
    });
  }


  /**
   * Call visa category API and set values to form control
   */
  async callAndSetVisaCategory(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): Promise<void> {
    const newParams = this.coreCommonService.extractAndConstructParams(params, form);

    for (const key of Object.keys(newParams)) {
      if (!newParams[key]) {
        return;
      }
    }
    const data = await this.httpService
      .doGet(Constants.cacheApi['VISA-CATEGORIES'], new HttpParams({ fromObject: newParams }))
      .toPromise()
      .catch((error) => {
        this.logger.error(error);
        throw error;
      });
    if (data) {
      if (this.sessionService.getStorageValue('tenent') !== 'gnq' || this.sessionService.getStorageValue('tenent') !== Constants.mission.SE) {
        form.get('visaCategoryId').setValue(data[0]?.visaCategoryId);
      }
      if (data[0]?.noofDays && data[0]?.noofDays !== 0) {
        this.sessionService.saveToSession(STORAGE_KEYS.noOfDays, data[0]?.noofDays);
      }
    }
  }

  /**
   * Call visa category API and set values to form control
   */
  async callAndSetThaiVisaCategory(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): Promise<void> {
    const newParams = this.coreCommonService.extractAndConstructParams(params, form);
    for (const key of Object.keys(newParams)) {
      if (!newParams[key]) {
        return;
      }
    }
    const data = await this.httpService
      .doGet(Constants.cacheApi['THAI-VISA-CATEGORIES'], new HttpParams({ fromObject: newParams }))
      .toPromise()
      .catch((error) => {
        this.logger.error(error);
        throw error;
      });
    if (data) {
      // form.get('visaCategoryId').setValue(data[0]?.visaCategoryId);
      if (data[0]?.noofDays && data[0]?.noofDays !== 0) {
        this.sessionService.saveToSession(STORAGE_KEYS.noOfDays, data[0]?.noofDays);
      }
    }
  }

  /**
   * Call visa sub category API and set values to form control
   */
  async callAndSetSubVisaCategory(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): Promise<void> {
    const newParams = this.coreCommonService.extractAndConstructParams(params, form);
    for (const key of Object.keys(newParams)) {
      if (!newParams[key]) {
        return;
      }
    }
    const data = await this.httpService
      .doGet(Constants.cacheApi['SUB-VISA-CATEGORIES'], new HttpParams({ fromObject: newParams }))
      .toPromise()
      .catch((error) => {
        this.logger.error(error);
        throw error;
      });
    if (data) {
      // form.get('visaSubCategoryId').setValue(data[0]?.visaSubCategoryId);
    }
   
  }

  async callAndSetTouristAgainstImmigration(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): Promise<void> {
    const newParams = this.coreCommonService.extractAndConstructParams(params, form);
    for (const key of Object.keys(newParams)) {
      if (!newParams[key]) {
        return;
      }
    }

    let ImmigrationOffice = newParams['ImmigrationOffice'];
    let visaCategoryId = newParams['visaCategoryId'];

    if (visaCategoryId == 2) {
    } else {
      const apiEndPointUri = Constants.cacheApi['STAMPINGLOCATION'];
      if (apiEndPointUri !== undefined) {
        const data = await this.httpService
          .doGet(apiEndPointUri, new HttpParams({ fromObject: newParams }))
          .toPromise()
          .catch((error) => {
            this.logger.error(error);
            throw error;
          });
      }
    }
  }
  /**
   * Call visa Type API and set values to form control
   */
  async callAndSetVisaType(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): Promise<void> {
    const newParams = this.coreCommonService.extractAndConstructParams(params, form);
    for (const key of Object.keys(newParams)) {
      if (!newParams[key]) {
        return;
      }
    }
    const data = await this.httpService
      .doGet(Constants.cacheApi['VISA-TYPES'], new HttpParams({ fromObject: newParams }))
      .toPromise()
      .catch((error) => {
        this.logger.error(error);
        throw error;
      });
    if (data) {
      form.get('visaTypeId').setValue(data[0]?.visaTypeId);
    }
  }
  /**
   * This method will validate service type based on expiry date selected
   */
  async callServiceTypeValidation(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): Promise<void> {

    const newParams = this.coreCommonService.extractAndConstructParams(params, form);

    for (const key of Object.keys(newParams)) {
      if (key === 'passport_expiry_date') {
        newParams[key] = ('0' + newParams[key].month).slice(-2) + '/' + ('0' + newParams[key].day).slice(-2) + '/' + newParams[key].year;
      }
    }

    const data = await this.httpService
      .doGet(Constants.cacheApi['THAI-VISA-TYPES'], new HttpParams({ fromObject: newParams }))
      .toPromise()
      .catch((error) => {
        this.logger.error(error);
        throw error;
      });
    if (data) {
      form.get('visaTypeId').setValue(data[0]?.visaTypeId);
    }
  }

  /**
   * This method will save data to session
   */
  saveDateToSession(key: string, value: any): void {
    const fieldVal = ('0' + value.month).slice(-2) + '/' + ('0' + value.day).slice(-2) + '/' + value.year;

    try {
      sessionStorage.setItem('expiryDate', fieldVal);
    } catch (error) {
      this.logger.error(error);
      throw error;
    }
  }
  /**
   * This method will display Visa Message popup
   */
  displayPopupMessage() {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.data = {
      dialogDisplay: 'small',
      body: this.messages,
      translateBody: true,
      leftButton: 'commonSections.buttons.button24',
      translateLeftButton: true
    };
    const dialogRef = this.dialog.open(CommonDialogBoxComponent, dialogConfig);
    dialogRef.afterClosed().subscribe((result: any) => {
      dialogRef.close();
    });
  }

  /**
   * This method will display Visa Message
   */
  displayVisaMessageThaiExt(field: object, selectedVal: any, form: FormGroup): void {
    try {
      if ((form.value.currentVisaCategoryId === Constants.EXEMPTION_CURRENT_VISA_CATEGORY_ID && selectedVal != null)) {
        this.messages = Constants.visaMessages[selectedVal];
        this.displayPopupMessage();
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will display Stamping location Message
   */

  displayStampingThaiExt(field: object, selectedVal: any, form: FormGroup, params: any): void {
    try {
      const newParams = this.coreCommonService.extractAndConstructParams(params, form);
      let ImmigrationOffice = newParams['ImmigrationOffice'];
      let stampingLocation = newParams['stampingLocation'];
      if (ImmigrationOffice == undefined && stampingLocation == undefined || ImmigrationOffice == null && stampingLocation == null || ImmigrationOffice == '' && stampingLocation == '') {

      } else {
        this.ImmigrationOfficeMessages = Constants.stamplocationMessages[ImmigrationOffice];
        this.stampingLocationMessages = Constants.stamplocationMessages[stampingLocation];
        this.stampMessages = "You have selected the below locations for application. <br/> Applying from: " + this.ImmigrationOfficeMessages +  "<br/> Stamping at: " + this.stampingLocationMessages;
        //this.displayStampingLocationPopupMessage();
      }
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * This method will display Immigration stamping location Message popup
   */
  displayStampingLocationPopupMessage() {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.data = {
      dialogDisplay: 'small',
      body: this.stampMessages,
      translateBody: true,
      leftButton: 'commonSections.buttons.button24',
      translateLeftButton: true
    };
    const dialogRef = this.dialog.open(CommonDialogBoxComponent, dialogConfig);
    dialogRef.afterClosed().subscribe((result: any) => {
      dialogRef.close();
    });
  }

  /**
   * This method will display Non-Immigran Visa Message
   */
  displayNonImmigrantMessage(field: object, selectedVal: any, form: FormGroup): void {
    try {
      if ((form.value.currentVisaCategoryId === Constants.NONIMMIGRANT_CURRENT_VISA_CATEGORY) &&
        selectedVal === Constants.FAMILY_MEMBER_NEW_VISA_CATEGORY) {
        this.messages = Constants.visaMessages.nonImmigrantMessage;
        this.displayPopupMessage();
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  checkAgeBelowFive(fieldSchema: any, selectedVal: any, form: FormControl): void {
    try {
      const today = moment();
      selectedVal.month = selectedVal.month - 1;
      const selectedDate = moment(selectedVal);
      const yearDiff = today.diff(selectedDate, 'year');
      if (yearDiff < 5) {
        this.sessionService.saveToSession("IsChildAccompanied", true);
      }
      else {
        this.sessionService.saveToSession("IsChildAccompanied", false);
      }
    } catch (error) {
      this.logger.error(ERRORS.ERROR_OCCURED, error);
    }
  }

  /**
   * This method will display Country of residence has to be Qatar as well and for on shore applicant is automatically Qatar
   */
  callAndSetCountryResidence(field: object, selectedVal: any, form: FormGroup, params: any): void {
    const newParams = this.coreCommonService.extractAndConstructParams(params, form);
    console.log(form,"form")
    for (const key of Object.keys(newParams)) {
      if (!newParams[key]) {
        return;
      }
    }

    let isQatarResident = newParams['isQatarResident'];

    if (isQatarResident == 1) {
      form.get('countryNationalityId').setValue(247);
    } else { 
    }
  }

  checkAgeBelowEighteen(fieldSchema: any, selectedVal: any, form: FormControl, params :any): void {
    try {
      const today = moment();
      selectedVal.month = selectedVal.month - 1;
      const selectedDate = moment(selectedVal);
      const yearDiff = today.diff(selectedDate, 'year');
      if (yearDiff < 18) {
        this.sessionService.saveToSession("IsAdultAccompanied", false);
        try {
          for (const key of Object.keys(params)) {
            return params[1];
          }
        } catch (error) {
          this.logger.error(error);
        }
      }
      else {
        this.sessionService.saveToSession("IsAdultAccompanied", true);
      }
    } catch (error) {
      this.logger.error(ERRORS.ERROR_OCCURED, error);
    }
  }

}
