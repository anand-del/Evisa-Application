import { Component, OnDestroy } from '@angular/core';
import { ERRORS, Constants, ROUTE_NAMES, STORAGE_KEYS } from '@models/constants';
import { CoreBaseFormService, DFPAGEDATA } from '@vapnpm/vap-dynamic-form';
import { DependencyInjectorService } from '@utilities/services/dependency-injector.service';
import { SessionService } from '@providers/services/session.service';
import { Router } from '@angular/router';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { CommonService } from '@providers/services/common.service';
import { throwError } from 'rxjs';
import { ApiSchema } from '@models/interfaces';
import { DataShareService } from '@providers/services/data-share.service';
import { HttpService } from '@utilities/services/http.service';
import { environment } from '@environments/environment';
import { UtilityService } from '@utilities/services/utility.service';
import { NetworkAwarePreloadStrategy } from '@utilities/network-aware-preload-strategy.service';
import { SubSink } from 'subsink';
import { CoreComponent } from '@vapnpm/vap-dynamic-form';
import { HttpParams } from '@angular/common/http';
import { ApplicantInfo, Module } from '@models/common';
import { NGXLogger } from 'ngx-logger';
import moment from 'moment';

@Component({
  selector: 'app-base-form',
  templateUrl: './base-form.component.html'
})
export class BaseFormComponent extends CoreComponent implements OnDestroy {
  fields: Array<any> = [];
  protected coreBaseFormService: CoreBaseFormService;
  sessionService: SessionService;
  protected router: Router;
  protected formBuilder: FormBuilder;
  currentFormGroup: FormGroup;
  protected currentModuleName: string = undefined;
  currentModule: object;
  commonService: CommonService;
  utilityService: UtilityService;
  protected dataShareService: DataShareService;
  protected httpService: HttpService;
  subs: SubSink;
  currentModuleButtons: object;
  apiEndPoint: ApiSchema;
  connectionService: NetworkAwarePreloadStrategy;
  primaryApplicantDetails: ApplicantInfo;
  formMetaData: DFPAGEDATA;
  showSaveAndContinue: boolean;
  labelArr: any = [];
  public logger: NGXLogger;

  constructor() {
    super(environment);
    // INFO: required below code for testcases - will be used in future
    // this.sessionService = new SessionService(null);
    this.showSaveAndContinue = true;
    this.subs = new SubSink();
    this.initDependencyInjection();
    document.querySelector('body').classList.remove('defaultImg');
    document.querySelector('body').classList.remove('defaultNigerImg');
  }

  /**
   * This method will initialize all the required dependency injections
   */
  private initDependencyInjection(): void {
    try {
      const injector = DependencyInjectorService.getInjector();
      this.coreBaseFormService = injector.get(CoreBaseFormService);
      this.sessionService = injector.get(SessionService);
      this.router = injector.get(Router);
      this.formBuilder = injector.get(FormBuilder);
      this.commonService = injector.get(CommonService);
      this.utilityService = injector.get(UtilityService);
      this.dataShareService = injector.get(DataShareService);
      this.httpService = injector.get(HttpService);
      this.connectionService = injector.get(NetworkAwarePreloadStrategy);
      this.logger = injector.get(NGXLogger);
      return;
    } catch (error) {
      throwError(error);
    }
  }

  /**
   * This method will route the user to next page/module
   */
  protected routeNext(): void {
    try {
      // INFO: no need to check connection here
      // if (!this.connectionService.hasGoodConnection()) {
      //   return;
      // }
      const allModules: Array<any> = this.getAllModules();
      const currentModule = this.coreSessionService.currentModule;
      const indexOfCurrentMod = allModules.findIndex(
        (mod: Module) => Number(mod.displayPosition) === Number(currentModule['displayPosition'])
      );
      if (indexOfCurrentMod === allModules.length - 1) {
        return;
      }
      this.commonService.routeToPostLoginModule(allModules[indexOfCurrentMod + 1].routeUrl);
    } catch (error) {
      this.logger.error(ERRORS.ROUTE_NEXT_FAILED, error);
    }
  }

  /**
   * This method will route the user to previous page/module
   */
  async routePrevious(): Promise<void> {
    try {
      const currentModule = this.coreSessionService.currentModule;
      const allModules: Array<any> = this.getAllModules();
      const indexOfCurrentMod = allModules.findIndex(
        (mod: Module) => Number(mod.displayPosition) === Number(currentModule['displayPosition'])
      );
      if (indexOfCurrentMod <= 0) {
        return;
      }
      await this.commonService.autoSave();
      this.commonService.routeToPostLoginModule(allModules[indexOfCurrentMod - 1].routeUrl);
    } catch (error) {
      this.logger.error(ERRORS.ROUTE_PREV_FAILED, error);
    }
  }

  /**
   * This method will provide the next module name as per status flow
   */
  protected getNextModuleName(): string {
    try {
      const allModules: Array<any> = this.getAllModules();
      const currentModule = this.coreSessionService.currentModule;
      const indexOfCurrentMod = allModules.findIndex(
        (mod: Module) => Number(mod.displayPosition) === Number(currentModule['displayPosition'])
      );
      if (indexOfCurrentMod === allModules.length - 1) {
        return;
      }
      return allModules[indexOfCurrentMod + 1].logicalName;
    } catch (error) {
      this.logger.error(ERRORS.NEXT_MODULE_NAME_FETCH_FAILED, error);
    }
  }

  /**
   * This method will save the form and continue to the next module
   * @param url - save api url
   */
  async saveAndContinue(url: any, params?: any): Promise<void> {
    try {
      let schemaParams;
      if (!this.currentFormGroup || !this.currentFormGroup.valid) {
        this.touchAllFields(this.currentFormGroup);
        // const invalidControl = document.querySelector('.ng-invalid');
        const invalidControl = document.querySelector('.mat-card');
        if (invalidControl) {
          invalidControl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        return;
      }
      if (params?.length > 0) {
        schemaParams = this.coreCommonService.extractAndConstructParams(params, this.currentFormGroup);
      }
      const response = await this.saveApplicantModule(url, schemaParams);
      if (response) {
        this.routeNext();
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will save the data from current from and add new applicant to the application
   * @param url - save api url
   */
  async saveAndAddApplicant(url: string, params?: any): Promise<void> {
    try {
      // INFO: no need to check connection here
      // if (!this.connectionService.hasGoodConnection()) {
      //   this.commonService.showAlertBar(this.commonService.transalte('login.messages.errorMessages.message1'), true);
      //   return;
      // }
      if (!this.currentFormGroup || !this.currentFormGroup.valid) {
        await this.touchAllFields(this.currentFormGroup);
        const invalidControl = document.querySelector('.mat-card');
        if (invalidControl) {
          invalidControl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        return;
      }
      let schemaParams;
      if (params?.length > 0) {
        schemaParams = this.coreCommonService.extractAndConstructParams(params, this.currentFormGroup);
      }
      const response = await this.saveApplicantModule(url, schemaParams);
      if (response) {
        this.sessionService.setStorageValue('temp_application_alphId', this.sessionService.applicantAplhaId);
        this.commonService.setSessionValues(
          this.sessionService.applicantGroupAplhaId,
          null,
          this.sessionService.currentApplicantVisaCat,
          this.sessionService.currentApplicantVisaType,
          this.sessionService.routeId
        );
        // this.commonService.routeToPostLoginModuleByIndex(0);
        // TODO: Check if below code is generic or needs to be parameterized
       // this.commonService.routeToPostLoginModule(ROUTE_NAMES.ADD_APPLICANT);
        if (this.sessionService.tenent === Constants.mission.MALTA) {
          // this.sessionService.setStorageValue('applicant_alpha_id', "db5146d0-21e6-4cf2-a91a-27db141cff05");
           this.commonService.routeToPostLoginModule(ROUTE_NAMES.PASSPORT_DETAILS);

       } else {
         this.commonService.routeToPostLoginModule(ROUTE_NAMES.ADD_APPLICANT);
       }
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will call the save api to save the data
   * @param url - save api url
   */
  async saveApplicantModule(url: string, params?: any): Promise<any> {
    try {
      // INFO: no need to check connection here
      // if (!this.connectionService.hasGoodConnection()) {
      //   this.commonService.showAlertBar(this.commonService.transalte('login.messages.errorMessages.message1'), true);
      //   return;
      // }
      const formDataObject = params ? { ...params, ...this.currentFormGroup.getRawValue() } : this.currentFormGroup.getRawValue();
      // formDataObject['isDraft'] = this.commonService.checkCurrentModuleWithStatus(this.currentModuleName);
      formDataObject['isDraft'] = false; // Need to reset status of application after any modifications(save & continue)
      formDataObject['stage'] = this.getNextModuleName();
      const response = await this.coreBaseFormService
        .saveModuleForm(url, formDataObject)
        .toPromise()
        .catch((err) => {
          this.logger.error(err);
          throw err;
        });
      return response;
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * getter function for constants
   */
  get appConstants(): any {
    return Constants;
  }

  /**
   * This method will be called post page load and populate the form
   * @param form - form data
   * @param checkForSavedData - flag to check the page is loaded properly or not
   */
  postPageLoadActivities(formData: DFPAGEDATA, checkForSavedData?: boolean): void {
    try {
      this.setFormGroup(formData.form);
      if (checkForSavedData) {
        this.checkAndPopulateForm(formData.form);
      }
      this.formMetaData = formData;
      this.formValueChanges();
    } catch (error) {
      this.logger.error(error);
    }
  }

  // --------------------------------- helper functions ------------------------

  // INFO: Do not rearrange params. This function is called from schema
  /**
   * This method will filter the modules based on selected value
   * @param actualSchema - original schema
   */
  async filterModulesOnValue(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): Promise<boolean> {
    try {
      const fullSchema = this.sessionService.getFullApplicationSchema();
      // INFO: Added condition to not execute change events if field is read only or disabled
      if (!fullSchema || fieldSchema.readOnly) {
        return;
      }
      const domainFiltered = await this.coreCommonService.moduleAccessibilityFilter(fullSchema);
      const bucketId = this.coreCommonService.getBucketIdFromValue(params, selectedVal);
      const visaTypeFiltered = await this.commonService.visaTypeAccessibilityFilter(domainFiltered, bucketId, selectedVal);
      this.coreSessionService.saveApplicationSchemaInBrowser(visaTypeFiltered);

      const isFlowSeqUpdateReq = params.find((param) => param.mandatory);
      if (isFlowSeqUpdateReq) {
        await this.updateFlowSequence(visaTypeFiltered);
      }
      return true;
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will update flow sequence to show proper modules
   * @param visaTypeFiltered - filtered schema
   */
  updateFlowSequence(visaTypeFiltered: any): Promise<any> {
    const flowSequence = Array.from(visaTypeFiltered['modules']).map((m) => m['logicalName']);
    // INFO: update flow sequence as well if modules are filtered
    return this.httpService
      .doPost(Constants.api.updateApplicantFlowSequence, {
        flowSequence,
        applicationAlphId: this.sessionService.applicantAplhaId
      })
      .toPromise()
      .then((val) => val)
      .catch((error) => {
        throw error;
      });
  }

  /**
   * This method will validate length of stay based on visa category selected
   */
   validateLengthOfStay(fieldSchema: any, selectedVal: any, form: FormGroup): void {
    try {
      if (Number(selectedVal) > this.sessionService.getValue(STORAGE_KEYS.noOfDays)) {
        form.markAsTouched({ onlySelf: true });
        form.setErrors({ invalidLengthOfStay: true });
      } else {
        this.commonService.removeError(form, 'invalidLengthOfStay');
      }
    } catch (error) {
      this.logger.error(ERRORS.ERROR_OCCURED, error);
    }
  }

  /**
   * this function decides to which modules neesd to show on the basis of haveFilledSchengenApplicationForm
   * @param fieldSchema - field schema
   * @param selectedVal - selected value
   * @param form - form
   */
  async checkBucketId(fieldSchema: any, selectedVal: any, form: FormGroup): Promise<void> {
    try {
      const fullSchema = this.sessionService.getFullApplicationSchema();
      // INFO: Added condition to not execute change events if field is read only or disabled
      if (!fullSchema || fieldSchema.readOnly) {
        return;
      }
      const domainFiltered = await this.coreCommonService.moduleAccessibilityFilter(fullSchema);
      const bucketId =
        form.value.haveFilledSchengenApplicationForm && this.utilityService.strictCompare(form.value.haveFilledSchengenApplicationForm, 1)
          ? 'b8'
          : 'b1';
      const filteredModule = await this.commonService.visaTypeAccessibilityFilter(domainFiltered, bucketId, selectedVal);
      this.coreSessionService.saveApplicationSchemaInBrowser(filteredModule);
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * Filter modules based on diff fields combination
   */
  async filterModulesOnMultipleValues(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): Promise<boolean> {
    try {
      const fullSchema = this.sessionService.getFullApplicationSchema();
      if (!fullSchema) {
        return;
      }
      const domainFiltered = await this.coreCommonService.moduleAccessibilityFilter(fullSchema);
      const newParams = this.coreCommonService.extractAndConstructParams(params, form);
      const response = await this.httpService
        .doGet(Constants.api.otherCategory, new HttpParams({ fromObject: newParams }))
        .toPromise()
        .catch((error) => {
          this.logger.error(error);
          throw error;
        });
      this.showSaveAndContinue = response.isButton === undefined || response.isButton === null ? true : response.isButton;
      const bucketId = response.bucketId;
      this.labelArr = response.labelArr;
      form.get('visaTypeId').setValue(response.visaTypeId);
      const filteredModule = await this.commonService.visaTypeAccessibilityFilter(domainFiltered, bucketId, selectedVal);
      this.coreSessionService.saveApplicationSchemaInBrowser(filteredModule);
      return true;
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will hide/show add applicant button based on curr app displayed
   */
  hideAddApplicant(): boolean {
    try {
      return this.sessionService.addApplicantFlag;
    } catch (error) {
      return false;
    }
  }

  /**
   * This method will check whther the application is priority or not and set the vaue in session
   * @param fieldSchema field schema
   * @param form  form group
   * @param selectedVal field value
   * @param params params from schema
   * @returns booelan
   */
saveIsPriority(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): boolean {
  if ( params && params.length > 0 ) {
    let isPriority = false;
    for (const obj of params) {
      const fieldValue = form.get(obj.field).value;
      if (this.ValidateConditionToShowAlertBar(obj, fieldValue, isPriority, fieldSchema)) {
          this.commonService.showAlertBar(this.commonService.transalte('commonSections.messages.infoMessages.message4'), false);
          isPriority = true;
      } else if (obj && obj.type === 'DATE') {
        const fieldVal = ('0' + fieldValue.month).slice(-2) + '/' + ('0' + fieldValue.day).slice(-2) + '/' + fieldValue.year;
        const priorityDate = moment(new Date()).add(Number(obj.value), 'days');
        const fieldValObj = moment(fieldVal);
        if ( !isPriority && fieldValObj.isSameOrBefore(priorityDate) &&
        fieldSchema && fieldSchema.logicalName === obj.field ) {
          this.commonService.showAlertBar(this.commonService.transalte('commonSections.messages.infoMessages.message3'), false);
          isPriority = true;
        }
      }
    }
    this.sessionService.saveToSession(params[0].key, isPriority);
    return true;
  }
  return false;
  }

  /**
   * This method will check whther the application is priority or not and set the vaue in session
   * @param obj field
   * @param fieldValue  form groupfieldValue
   * @param isPriority isPriority
   * @param fieldSchema field schema
   * @returns booelan
   */
ValidateConditionToShowAlertBar(obj: any, fieldValue: any, isPriority: any, fieldSchema: any ) {
  return obj && obj.type === 'DROPDOWN' &&
      !isPriority && obj.value.includes(fieldValue) &&
      fieldSchema && fieldSchema.logicalName === obj.field;
}

  /**
   * This method will enable/disable URN field based on conditions
   */
  disableURN(): boolean {
    try {
      let data;
      let flag = true;
      this.subs.sink = this.commonService.primaryApplicantData$.subscribe((applicant: any) => {
        if (Object.keys(applicant).length) {
          flag = this.utilityService.strictCompare(applicant.applicationAlphId, this.sessionService.applicantAplhaId);
        }
        data = !(flag && this.utilityService.strictCompare(this.sessionService.applicationStatus, 'null'));
      });
      return data;
    } catch (error) {
      return false;
    }
  }

/**
 * This method will check whether the application is primary or not
 * @returns boolean
 */
  checkIfPrimaryApplicant(): boolean {
    try {
      return this.sessionService.getIsPrimaryApplication;
    } catch (err) {
      return false;
    }
  }
  /**
   * This method will hide/show add applicant button based on curr app displayed
   */
  showPrimarySelection(): boolean {
    try {
      let data;
      this.subs.sink = this.commonService.primaryApplicantData$.subscribe((applicant: ApplicantInfo) => {
        if (Object.keys(applicant).length) {
          data = !this.utilityService.strictCompare(applicant.applicationAlphId, this.sessionService.applicantAplhaId);
          this.primaryApplicantDetails = applicant;
        }
      });
      return data;
    } catch (error) {
      this.logger.error(error);
      return false;
    }
  }

  /**
   * This method will hide/show copy primary appc data checkbox based on config
   * @param moduleName - name of service
   */
  getProductConfigFlags(moduleName: string): boolean {
    try {
      return JSON.parse(this.sessionService.getStorageValue(moduleName));
    } catch (error) {
      this.logger.error(error);
      return false;
    }
  }

  /**
   * Save data to session
   */
  saveToSession(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): boolean {
    try {
      const valueOfParams = this.coreCommonService.extractAndConstructParams(params, this.currentFormGroup);
      for (const key of Object.keys(valueOfParams)) {
        this.sessionService.saveToSession(key, valueOfParams[key]);
      }
      return true;
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * Save data to local storage
   */
  saveToLocalStorage(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): boolean {
    try {
      const valueOfParams = this.coreCommonService.extractAndConstructParams(params, this.currentFormGroup);
      for (const key of Object.keys(valueOfParams)) {
        this.sessionService.setStorageValue(key, valueOfParams[key]);
      }
      return true;
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will check for all zeros
   */
  checkAllZeros(fieldSchema: any, selectedVal: any, form: FormControl): void {
    try {
      // INFO: if value prepopulated from storage, then it's type is number
      // so for saving string conversion is required
      if (selectedVal) {
        form.setValue(String(selectedVal));
        if (Number(selectedVal) < 1) {
          form.markAsTouched({ onlySelf: true });
          form.setErrors({ min: true });
        } else {
          this.commonService.removeError(form, 'min');
        }
      } else {
        this.commonService.removeError(form, 'min');
      }
    } catch (error) {
      this.logger.error(ERRORS.ERROR_OCCURED, error);
    }
  }

  /**
   * Scroll user to invalid form fields
   * @param form current form
   */
  scrollToInvalidForm(form: FormGroup): any {
    this.touchAllFields(form);
    const invalidControl = document.querySelector('.ng-invalid');
    if (invalidControl) {
      invalidControl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    return;
  }

  /**
   * 
   * Show/hide form field based on value passed from schema
   */
  showHideFormField(form: FormGroup, fieldSchema: any, hideShowSchema: any, params: any): any {
    try {
      for (const key of Object.keys(params)) {
        return params[key];
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

    /**
   * Show/hide form field based on value passed from schema
   */
    showHideFormFieldSponsor(form: FormGroup, fieldSchema: any, hideShowSchema: any, params: any): any {
    
      let curr_appl_visa_cat = params['curr_appl_visa_cat'];
      let isQatarResident = params['isQatarResident']
      try {
        if (curr_appl_visa_cat == 2 && isQatarResident == 1) {
          return 2;
        } else { 
          return 1;
        }
      } catch (error) {
        this.logger.error(error);
      }
    }

  /**
   * Unsubscribe Observables and detach event handlers to avoid memory leaks
   */
  ngOnDestroy(): void {
    this.subs?.unsubscribe();
  }
  /**
   * This method will handle the age limit
   * @param form - current form
   * @param fieldSchema - key
   * @param selectedVal - value
   */
   checkAge(fieldSchema: any, selectedVal: any, form: FormControl): void {
    try {
        if (this.sessionService.getIsPrimaryApplication === true) {
          const today = moment();
          selectedVal.month = selectedVal.month - 1;
          const selectedDate = moment(selectedVal);
          const yearDiff = today.diff(selectedDate, 'year');
          if (yearDiff < 18) {
            form.get('dateOfBirth').markAsTouched({ onlySelf: true });
            form.get('dateOfBirth').setErrors({ min: true });
          } else {
            this.commonService.removeError(form, 'min');
          }
        } else {
          return selectedVal;
        }
      } catch (error) {
       this.logger.error(ERRORS.ERROR_OCCURED, error);
     }
   }

  /**
   * This method will hide/show dependent information
   */
   hideDependentInformation(form: FormGroup, fieldSchema: any, hideShowSchema: any, params: any): boolean {
    try {
     const item = parseInt(sessionStorage.getItem('curr_appl_visa_cat'), 10);
     if (!hideShowSchema.params.includes(item)) {
      return true;
     }
    } catch (error) {
      return false;
    }
  }
  /**
   * This method will show default Document Section
   */
   hideDocumentSection(form: FormGroup, fieldSchema: any, hideShowSchema: any, params: any): any {
    try {
     const item = parseInt(sessionStorage.getItem('curr_appl_visa_cat'), 10);
     if (!hideShowSchema.params.includes(item)) {
      document.querySelector('body').classList.add('defaultImg');
     }
    } catch (error) {
      return false;
    }
  }
  /**
   * This method will show default Document Section
   */
    hideDocumentSectionForNiger(form: FormGroup, fieldSchema: any, hideShowSchema: any, params: any): any {
      try {
       const item = parseInt(sessionStorage.getItem('curr_appl_visa_cat'), 10);
       if (hideShowSchema.params.includes(item)) {
        document.querySelector('body').classList.add('defaultNigerImg');
       }
      } catch (error) {
        return false;
      }
    }
  /**
   * This method will handle the Departure Date
   * @param form - current form
   * @param fieldSchema - key
   * @param selectedVal - value
   */
  checkDepartureDate(fieldSchema: any, selectedVal: any, form: FormControl): void {
    try {
        const arrivalDate = moment(form.value.arrivalDate).subtract(1, 'months');
        const selectedDate = moment(selectedVal).subtract(1, 'months');
        const daysDiff = selectedDate.diff(arrivalDate, 'days');
        if (daysDiff < 1 || daysDiff > 90) {
            form.get('departureDate').markAsTouched({ onlySelf: true });
            form.get('departureDate').setErrors({ min: true });
          } else if ( daysDiff > 90) {
            form.get('departureDate').setErrors({ min: true });
          } else {
            this.commonService.removeError(form, 'min');
            this.commonService.removeError(form.get('arrivalDate'), 'min');
          }
     } catch (error) {
       this.logger.error(ERRORS.ERROR_OCCURED, error);
     }
   }

  /**
   * This method will handle the Arrival Date
   * @param form - current form
   * @param fieldSchema - key
   * @param selectedVal - value
   */
  checkArrivalDate(fieldSchema: any, selectedVal: any, form: FormControl): void {
      try {
        const departureDate = moment(form.value.departureDate).subtract(1, 'months');
        const selectedDate = moment(selectedVal).subtract(1, 'months');
        const daysDiff = departureDate.diff(selectedDate, 'days');
        if (daysDiff < 1) {
            form.get('arrivalDate').markAsTouched({ onlySelf: true });
            form.get('arrivalDate').setErrors({ min: true });
        } else {
            this.commonService.removeError(form, 'min');
            this.commonService.removeError(form.get('departureDate'), 'min');
          }
     } catch (error) {
       this.logger.error(ERRORS.ERROR_OCCURED, error);
     }
   }

  /**
   * This method will hide/show is child acompanied 
   */
  hideIsChildAccompanied(): boolean {
      try {
       const item = sessionStorage.getItem('IsChildAccompanied');
       if (item) {
        return false;
       }
      } catch (error) {
        return true;
      }
    }

    /**
   * This method will handle the Departure Date
   * @param form - current form
   * @param fieldSchema - key
   * @param selectedVal - value
   */
  checkDepartureDateNew(fieldSchema: any, selectedVal: any, form: FormControl): void {
    try {
        const ad = form.value.arrivalDate
        const arrivalDate = moment(`${ad.day}/${ad.month}/${ad.year}`, "DD/MM/YYYY").subtract(1, 'months');
        const dd = selectedVal
        const selectedDate = moment(`${dd.day}/${dd.month}/${dd.year}`, "DD/MM/YYYY").subtract(1, 'months');
        const daysDiff = selectedDate.diff(arrivalDate, 'days');

        if (daysDiff < 0 || daysDiff > 90) {
            form.get('departureDate').markAsTouched({ onlySelf: true });
            form.get('departureDate').setErrors({ min: true });
          } else if ( daysDiff > 90) {
            form.get('departureDate').setErrors({ min: true });
          } else {
            this.commonService.removeError(form, 'min');
            this.commonService.removeError(form.get('arrivalDate'), 'min');
          }
     } catch (error) {
       this.logger.error(ERRORS.ERROR_OCCURED, error);
     }
   }

  /**
   * This method will handle the Arrival Date
   * @param form - current form
   * @param fieldSchema - key
   * @param selectedVal - value
   */
  checkArrivalDateNew(fieldSchema: any, selectedVal: any, form: FormControl): void {
      try {
        const dd = form.value.departureDate
        const departureDate = moment(`${dd.day}/${dd.month}/${dd.year}`, "DD/MM/YYYY").subtract(1, 'months');
        const ad = selectedVal
        const selectedDate = moment(`${ad.day}/${ad.month}/${ad.year}`, "DD/MM/YYYY").subtract(1, 'months');
        const daysDiff = departureDate.diff(selectedDate, 'days');
        if (daysDiff < 0) {
            form.get('arrivalDate').markAsTouched({ onlySelf: true });
            form.get('arrivalDate').setErrors({ min: true });
        } else {
            this.commonService.removeError(form, 'min');
            this.commonService.removeError(form.get('departureDate'), 'min');
          }
     } catch (error) {
       this.logger.error(ERRORS.ERROR_OCCURED, error);
     }
   }

}
