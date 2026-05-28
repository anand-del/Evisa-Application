import { Component, OnInit, Input, OnChanges, SimpleChanges, ElementRef, ViewChild, EventEmitter } from '@angular/core';
import { VisaDetails, VafResponseType } from '@shared-models/workspace';
import { MasterService } from '@services/master.service';
import { FormGroup, FormBuilder, FormControl, FormArray } from '@angular/forms';
import { UtilityService } from '@shared-utility/services/utility.service';
import { AppConstants, ERRORS, KEY } from '@shared-models/constants';
import { saveAs } from 'file-saver';
import { throwError } from 'rxjs';
import { DatashareService } from '@services/datashare.service';
import { environment } from '@environments/environment';
import { ApplicationLevelCommonServices } from '@services/applicationlevelcommon.service';
import { SessionService } from '@services/session.service';
import { DFPAGEDATA } from '@vapnpm/vap-dynamic-form';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
import { ApplicationStatus, LoggedInUser, LoggedInUserRole, Params, FunctionType, ProductConfigs } from '@shared-models/common';
import { DocumentSummary } from '@shared-models/application-details';
import { CommonStatus } from '@shared-models/status';
import { NGXLogger } from 'ngx-logger';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { UploadDocumentListComponent } from '@evisa-components/workspace/upload-document-list/upload-document-list.component';
import { ConfirmDialogComponent } from '@shared-component/confirm-dialog/confirm-dialog.component';
import moment from 'moment';
import { HttpService } from '@shared-utility/services/http.service';
import { HttpParams } from '@angular/common/http';
import { MasterData } from '@shared-models/workspace';
import { ImageCropModalComponent } from '../image-crop-modal/image-crop-modal.component';

@Component({
  selector: 'app-application-details',
  templateUrl: './application-details.component.html'
})
export class ApplicationDetailsComponent extends UnsubscribeOnDestroyAdapter implements OnInit, OnChanges {
  @Input() application: VisaDetails;
  @Input() loggedInUser: LoggedInUser;
  @Input() loggedInUserRoleDetails: LoggedInUserRole;
  @Input() activeTabPermission: Array<ProductConfigs> = [];

  applicationAlphId: string;
  applicantGroupAlphId: string;
  allDocuments: Array<DocumentSummary> = [];
  selectedDocument: DocumentSummary;
  selectedDocumentData: any;
  schemaArray: Array<object> = [];
  setOfForms: Array<any> = [];
  scope = this;
  getVafResponse: object = {};
  applicantDetails: object = {};
  travelDetails: object = {};
  accommodationDetails: object = {};
  editable: boolean;
  saveFormObj: object = {};
  constant = AppConstants;
  appraiserId: string;
  applicationStatus: string;
  applicantName: string;
  searchDocument: string;
  filteredDocuments: Array<DocumentSummary> = [];
  counter: number;
  visaCategoryId: number;
  pristineApplicantDetails: VafResponseType;
  assignForm: FormGroup;
  schema: any;
  applicationStatusSummary: ApplicationStatus;
  documentFilteredTypeArray: Array<any> = [];
  routeName: string;
  residencyId: number;
  destinationId: number;
  @ViewChild('fileInput1') fileInput1: ElementRef;
  currentUploadMode: string;
  uploadButtonClicked = true;
  selectedFile: any = {};
  messages: string;
  familyMemberForm: FormGroup;
  familyMemberData: any;
  genderList: Array<MasterData> = [];
  passportTypeList: Array<MasterData> = [];
  issuedByList: Array<MasterData> = [];
  isMalta: boolean;
  ImmigrationOfficeMessages: any;
  stampingLocationMessages: any;
  stampMessages: string;
  isQatar: boolean;

  constructor(
    private masterService: MasterService,
    private formBuilder: FormBuilder,
    public utilityService: UtilityService,
    private sessionService: SessionService,
    private dataShareService: DatashareService,
    private element: ElementRef,
    private commonService: ApplicationLevelCommonServices,
    private logger: NGXLogger,
    private dialog: MatDialog,
    private httpService: HttpService
  ) {
    super();
    this.counter = 0;
    this.searchDocument = '';
    this.initAssignForm();
    this.loadGender();
    this.loadPassportType();
    this.loadIssuedBy();

    this.familyMemberForm = new FormGroup({
      formArrayName: this.formBuilder.array([])
    });

    if (this.sessionService.mission === 'mt') {
      this.isMalta = true;
    }
    if (this.sessionService.mission === 'qat') {
      this.isQatar = true;
    }
  }
 /**
  * This method create a Family Member Form
  */
  createFamilyMemberForm() {
    const controlArray = this.familyMemberForm.get('formArrayName') as FormArray;

    Object.keys(this.familyMemberData).forEach((i) => {
      controlArray.push(
        this.formBuilder.group({
          surName: new FormControl({ value: this.familyMemberData[i].surName, disabled: true }),
          givenName: new FormControl({ value: this.familyMemberData[i].givenName, disabled: true }),
          dateOfBirth: new FormControl({ value: this.familyMemberData[i].dateOfBirth, disabled: true }),
          genderId: new FormControl({ value: this.familyMemberData[i].Gender, disabled: false }),
          passportTypeId: new FormControl({ value: this.familyMemberData[i].passportName, disabled: true }),
          otherDocument: new FormControl({ value: this.familyMemberData[i].otherDocument, disabled: true }),
          passportNumber: new FormControl({ value: this.familyMemberData[i].passportNumber, disabled: true }),
          issueDate: new FormControl({ value: this.familyMemberData[i].issueDate, disabled: true }),
          expiryDate: new FormControl({ value: this.familyMemberData[i].expiryDate, disabled: true }),
          issuedBy: new FormControl({ value: this.familyMemberData[i].issuedByName, disabled: true })

        })
      );
    });

    console.log(controlArray.controls);
  }
 /**
  * This method edit a Family Member Form
  */
  toggleEdit(i) {
    const controlArray = this.familyMemberForm.get('formArrayName') as FormArray;
    if (controlArray.controls[i].status === 'DISABLED') {
      controlArray.controls[i].enable();
    } else {
      controlArray.controls[i].disable();
    }
  }
 /**
  * This method for Family Member Array
  */
  formControlState(i) {
     const controlArray = this.familyMemberForm.get('formArrayName') as FormArray;
     return controlArray.controls[i].disabled;
  }
 /**
  * This method for submit
  */
  onSubmit() {
    // Here I would like to be able to access the values of the 'forms'
    console.log(this.familyMemberForm.value);
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.subs.sink = this.dataShareService.vafEditEnable.subscribe((val: boolean) => {
      if (this.utilityService.compareValues(val, true)) {
        this.editable = val;
      }
    });
    this.subs.sink = this.dataShareService.saveVAF.subscribe((val) => {
      if (this.utilityService.compareValues(val, true)) {
        this.saveVafDetails();
      }
    });
    document.querySelector('body').classList.remove('defaulHeaderLabel');
    document.querySelector('body').classList.remove('defaulHeaderLabel-es');
  }

  /**
   * The trackBy function takes the index and the current item as arguments
   * and needs to return the unique identifier for this item
   * @param index - item index
   */
  trackByFn(index: number, item): number {
    if (!item) {
      return null;
    }
    return index;
  }

  /**
   * This method create a instance of assignForm formgroup
   */
  initAssignForm(): void {
    this.assignForm = this.formBuilder.group({
      appraiseeId: [null],
      applicantGroupIds: [null],
      applicationAlphIds: [null],
      operation: [null]
    });
  }
  /**
   * Function to perform page load events
   */
  private async initApplication(): Promise<void> {
    try {
      const moduleLevelFiltered = await this.moduleAccessibilityFilter(this.schema);
      const fieldLevelFiltered = this.filterSchemaOnSelectedValues(
        this.schema,
        moduleLevelFiltered,
        this.pristineApplicantDetails?.eligibilityCriteria
      );
      if (fieldLevelFiltered && fieldLevelFiltered?.modules.length > 0) {
        this.schemaArray = fieldLevelFiltered.modules;
      }
      this.editable = false;
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * Filters schema on values selected by controls mentioned in 'filter' of schema
   */
  private filterSchemaOnSelectedValues(unfilteredSchema: object, filteredSchema: object, applicationDetails: object): any {
    try {
      const filter = unfilteredSchema.hasOwnProperty('filter') ? unfilteredSchema['filter'] : undefined;
      let finalFilteredSchema: any;
      if (filter && filter.hasOwnProperty('module') && filter.module.hasOwnProperty('key')) {
        const moduleFilterValue = applicationDetails.hasOwnProperty(filter.module.key) ? applicationDetails[filter.module.key] : undefined;
        if (moduleFilterValue) {
          finalFilteredSchema = this.filterModulesOnSelectedValue(unfilteredSchema['modules'], filteredSchema, moduleFilterValue);
        } else {
          throw new Error(ERRORS.FILTER_KEY_NOT_FOUND_IN_RESPONSE);
        }

        if (filter && filter.hasOwnProperty('field') && filter.field.hasOwnProperty('key')) {
          const fieldFilterValue = applicationDetails.hasOwnProperty(filter.field.key) ? applicationDetails[filter.field.key] : undefined;
          if (fieldFilterValue) {
            finalFilteredSchema = this.filterControlsOnSelectedValues(filteredSchema, fieldFilterValue);
          }
        }
        finalFilteredSchema = this.filterControlsOnDomain(finalFilteredSchema);
        return finalFilteredSchema;
      }
    } catch (error) {
      this.logger.error(error);
      throw error;
    }
  }

  /**
   * Filters schema based on the filter name passed on the 'filter' key on schema base level
   * @param params - params containing mapping of selected value to bucket id
   * @param selectedValue - value selected by user
   */
  filterModulesOnSelectedValue(modules: Array<any>, applicationSchema: object, selectedValue: any): any {
    try {
      const filter = applicationSchema.hasOwnProperty('filter') ? applicationSchema['filter'] : undefined;
      const eligibilityCriteriaModule = modules.find((mod) => mod.logicalName === 'eligibilityCriteria');
      if (!filter || !eligibilityCriteriaModule) {
        return;
      }
      const bucketId = this.getBucketIdFromEligibilityCritera(eligibilityCriteriaModule, selectedValue, filter.module?.key);
      const filteredModule = this.visaTypeAccessibilityFilter(applicationSchema, bucketId, selectedValue);
      return filteredModule;
    } catch (error) {
      this.logger.error(error);
      throw error;
    }
  }

  /**
   * Extracts bucket id from Eligibility-Criteria module
   * @param moduleSchema - schema of eligibility-criteria module
   * @param selectedValue - value selected by user
   * @param eventTriggerFieldName - logical name of field on which hide / show has to be triggered
   */
  private getBucketIdFromEligibilityCritera(moduleSchema: object, selectedValue: any, eventTriggerFieldName: string): string {
    try {
      if (!eventTriggerFieldName) {
        throw new Error(ERRORS.NO_BUCKET_FIELD_REF_SCHEMA);
      }
      const fieldSchema = moduleSchema['controls'].find((ctrl: any) => ctrl?.fields[0].logicalName === eventTriggerFieldName);
      const onChangeEvent: Array<any> = fieldSchema?.fields[0].onChangeEvent;
      const eventSchema = onChangeEvent.find((param: FunctionType) => param.functionName === 'filterModulesOnValue');
      const moduleBucketId = this.getBucketIdFromValue(eventSchema.params, selectedValue);
      return moduleBucketId;
    } catch (error) {
      this.logger.error(error);
      throw error;
    }
  }

  /**
   * this method returns the bucket id
   * @param params - params containing mapping of selected value to bucket id
   * @param selectedValue - value selected by user
   */
  getBucketIdFromValue(params: Array<any>, selectedValue: any): string {
    try {
      const bucket = params.find((param: Params) => Number(param.key) === Number(selectedValue));
      if (bucket) {
        return bucket.value;
      } else {
        throw new Error(ERRORS.NO_BUCKET_PROVIDED);
      }
    } catch (error) {
      this.logger.error(error);
      throw error;
    }
  }

  /**
   * filters schema based on criteria selected in Eligibility-Criteria module
   * @param appSchema - app schema
   * @param moduleBucketId - bucklet id
   * @param selectedValue - value selected by user
   */
  visaTypeAccessibilityFilter(appSchema: object, moduleBucketId: string, selectedValue?: number): object {
    try {
      const schemaCopy = JSON.parse(JSON.stringify(appSchema));
      const modules: Array<any> = schemaCopy.modules;
      let bucket = [];
      if (AppConstants.MODULE_BUCKET.hasOwnProperty(moduleBucketId)) {
        bucket = AppConstants.MODULE_BUCKET[moduleBucketId];
      } else {
        throw new Error(ERRORS.BUCKET_NOT_FOUND);
      }
      const filteredModules = modules.filter((mod: any) => {
        if (bucket.indexOf(mod.logicalName) > -1) {
          return mod;
        }
      });
      schemaCopy.modules = filteredModules;
      return schemaCopy;
    } catch (error) {
      this.logger.error(error);
      throw error;
    }
  }

  /**
   * This function will filter control based on selected value.
   * Usually called on value change from eligibility criteria. Function ref in schema
   * @param actualSchema - application schema
   * @param selectedVal - selected value
   */
  filterControlsOnSelectedValues(actualSchema: object, selectedValue: any): object {
    try {
      const schemaCopy = JSON.parse(JSON.stringify(actualSchema));
      const modules: any[] = schemaCopy.modules || [];

      for (const module of modules) {
        const controls: Array<any> = module.controls;
        const filteredControls = controls.filter((ctrl: any) => {
          for (const field of ctrl.fields) {
            const accessibility = field.accessibility;
            if (accessibility.hasOwnProperty('eligibility') && accessibility.eligibility.hasOwnProperty('value')) {
              const eligibilityValue = accessibility.eligibility.value;
              if (
                eligibilityValue === AppConstants.ALL ||
                (Array.isArray(eligibilityValue) && eligibilityValue.indexOf(selectedValue) > -1)
              ) {
                return ctrl;
              }
            }
          }
        });
        module.controls = filteredControls;
      }
      return schemaCopy;
    } catch (error) {
      this.logger.error(error);
      throwError(`schema_filter_failed: ${error}`);
    }
  }

  /**
   * A callback method that is invoked if any data-bound properties change
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes && changes.application && changes.application.currentValue) {
      // INFO: Commented below code for future reference: it fetches schema for BLR-LTU route
      // which is not required as of now, added module filtering if VAF form is being uploaded
      // this.residencyId = changes.application.currentValue[AppConstants.localStorageKeys.residencyId] || null;
      // this.destinationId = changes.application.currentValue[AppConstants.localStorageKeys.destinationId] || null;
      // if (
      //   this.residencyId &&
      //   this.destinationId &&
      //   this.utilityService.compareValues(this.residencyId, AppConstants.BLR_RESIDENCY_ID) &&
      //   this.utilityService.compareValues(this.destinationId, AppConstants.LTU_DESTINATION_ID)
      // ) {
      //   this.getApplicationSchema(this.residencyId, this.destinationId);
      // } else {
      this.getSchema();
      // }
      this.routeName = changes.application.currentValue.route;
      this.appraiserId = changes.application.currentValue.empId;
      this.applicationStatus = changes.application.currentValue.statusNameForOps;
      this.applicationAlphId = changes.application.currentValue.applicationAlphId;
      this.applicantGroupAlphId = changes.application.currentValue.applicantGroupAlphId;
      this.applicantName = changes.application.currentValue['Applicant Name'];
      this.getStatus();
      if (this.activeTabPermission[0] && this.activeTabPermission[0].others?.reassign && this.activeTabPermission[0].others?.selfAssign) {
        this.assignApplication();
      }
      if (!this.activeTabPermission[0].others?.isImgrofficer) {
        this.getApplicantDocumentsSummary();
      } else {
        this.displayEvisaPdf();
      }
    }
  }
  /**
   * Get application schema from server
   */
  async getApplicationSchema(resId, destId): Promise<any> {
    const dataToSend = {
      residencyId: resId,
      destinationId: destId
    };
    this.subs.sink = this.masterService.getData(AppConstants.API_URL.schema, dataToSend).subscribe((data: any) => {
      this.schema = data;
      if (!this.utilityService.compareValues(this.schema.configPointer, KEY)) {
        return;
      }
      this.getVafDetails();
      this.getValidationValues();
    });
    // return this.httpServiceHandler.doGet(Constants.schema.postLogin);
  }
  /**
   * this method fetch status from api
   */
  getStatus(): void {
    try {
      const apiURL = AppConstants.API_URL.applications + this.applicationAlphId + AppConstants.API_URL.status;
      this.subs.sink = this.masterService.getData(apiURL).subscribe(
        (data: ApplicationStatus) => {
          this.applicationStatusSummary = data;
          this.applicationStatus = this.applicationStatusSummary?.masterCode;
        },
        (error) => {
          this.logger.error(error);
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * This method will fetch the VAF details
   */
  getVafDetails(): void {
    try {
      const dataToSend = {
        applicationAlphId: this.applicationAlphId
      };
      this.subs.sink = this.masterService.getData(AppConstants.API_URL.workspaceVaf, dataToSend).subscribe(
        async (data: VafResponseType) => {
          if (data) {
            this.utilityService.setStorageData(AppConstants.localStorageKeys.postalAddressLineOne,
               data?.accommodationInformation?.postalAddressLineOne);
            this.utilityService.setStorageData(AppConstants.localStorageKeys.postalAddressLineTwo,
               data?.accommodationInformation?.postalAddressLineTwo);
            this.utilityService.setStorageData(AppConstants.localStorageKeys.otherPurposeOfVisit, data?.eligibilityCriteria?.otherPurposeOfVisit);
            this.sessionService.saveToSession('otherPurposeOfVisit', data?.eligibilityCriteria?.otherPurposeOfVisit);
            this.sessionService.removeFromSession('curr_appl_visa_cat_id')
            this.sessionService.removeFromSession('curr_appl_visa_cat')
            this.sessionService.removeFromSession('isQatarResident')
            this.sessionService.saveToSession('curr_appl_visa_cat_id', data?.eligibilityCriteria?.visaCategoryId);
            this.sessionService.saveToSession('curr_appl_visa_cat', data?.eligibilityCriteria?.visaCategoryId);
            this.sessionService.saveToSession('is_primary', data?.eligibilityCriteria?.isPrimary);
            this.sessionService.saveToSession('isQatarResident', data?.eligibilityCriteria?.isQatarResident);

            if(this.sessionService.mission === 'qat' && localStorage.getItem('languageCode') == 'en'){
              sessionStorage.setItem('cultureCode', AppConstants.localStorageKeys.english)
            }else if(this.sessionService.mission === 'qat' && localStorage.getItem('languageCode') == 'ae') {
              sessionStorage.setItem('cultureCode', AppConstants.localStorageKeys.arabic)
            }

            this.getVafResponse = data;
            this.pristineApplicantDetails = data;
            this.visaCategoryId = this.setApplCategory(data);
            this.initApplication();
            if (this.sessionService.mission === 'mt') {
              this.isMalta = true;
              await this.getFamilyMemberDetails();
              await this.createFamilyMemberForm();
            }
          }
        },
        (error) => {
          this.logger.error(error);
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will set the visaCategoryId from ApplicantDetails
   */
  private setApplCategory(applicantDetails: any): number {
    try {
      const eligibilityCriteria = applicantDetails.eligibilityCriteria;
      return eligibilityCriteria['visaCategoryId'];
    } catch (error) {
      this.logger.error(error);
      throwError(error);
    }
  }

  /**
   * This method returns the schema json value
   */
  private async getSchema(): Promise<void> {
    try {
      this.subs.sink = this.masterService.getData(AppConstants.API_URL.schema).subscribe(
        (data: any) => {
          this.schema = data;
          if (!this.utilityService.compareValues(this.schema.configPointer, KEY)) {
            return;
          }
          this.getVafDetails();
          this.getValidationValues();
        },
        (error) => {
          this.logger.error(error);
        }
      );
    } catch (error) {
      this.logger.error(error);
      throwError(ERRORS.MODULE_NOT_FOUND, error);
    }
  }
  /**
   * this method makes api call for getting data for vaf validations
   */
  getValidationValues(): void {
    try {
      this.utilityService.removeStorageItem(AppConstants.localStorageKeys.expecteddeliverydate);
      this.utilityService.removeStorageItem(AppConstants.localStorageKeys.noofdays);
      this.utilityService.removeStorageItem(AppConstants.localStorageKeys.passportexpirydate);
      this.utilityService.removeStorageItem(AppConstants.localStorageKeys.arrivaldate);
      const dataToSend = {
        applicationAlphId: this.applicationAlphId
      };
      this.subs.sink = this.masterService.getData(AppConstants.API_URL.getvalidationvalues, dataToSend).subscribe(
        (data: any) => {
          this.utilityService.setStorageData(AppConstants.localStorageKeys.expecteddeliverydate, JSON.stringify(data.ExpectedDate));
          this.utilityService.setStorageData(AppConstants.localStorageKeys.noofdays, data.noofDays);
          this.utilityService.setStorageData(AppConstants.localStorageKeys.passportexpirydate, JSON.stringify(data.expiryDate));
          this.utilityService.setStorageData(AppConstants.localStorageKeys.arrivaldate, JSON.stringify(data.arrivalDate));
          this.sessionService.saveToSession('isQatarResident', data.isQatarResident);
          this.utilityService.setStorageData(AppConstants.localStorageKeys.isQatarResident, JSON.stringify(data.isQatarResident));
        },
        (error) => {
          this.logger.error(error);
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * Filters schema on module level accessibility
   */
  moduleAccessibilityFilter(appSchema: object): object {
    try {
      const schemaCopy = JSON.parse(JSON.stringify(appSchema));
      const modules: Array<any> = schemaCopy.modules;
      const filteredModules = modules.filter((mod: any) => {
        const accessibility = mod.accessibility;
        if (accessibility?.domain?.value === 'ALL' || accessibility?.domain?.value === environment.applicationType) {
          return mod;
        }
      });
      schemaCopy.modules = filteredModules;
      return schemaCopy;
    } catch (error) {
      this.logger.error(error);
      throwError(error);
    }
  }

  /**
   * This method will filter the schema based on accessibility
   * @param actualSchema - original schema
   */
  private filterControlsOnDomain(actualSchema: object): object {
    try {
      const schemaCopy = JSON.parse(JSON.stringify(actualSchema));

      for (const module of schemaCopy?.modules) {
        const controls: Array<any> = module.controls || [];
        const filteredControls = controls.filter((ctrl) => {
          for (const field of ctrl.fields) {
            const accessibility = field.accessibility;
            if (accessibility?.domain?.value === AppConstants.ALL || accessibility?.domain?.value === environment.applicationType) {
              return ctrl;
            }
          }
        });
        module.controls = filteredControls;
      }
      return schemaCopy;
    } catch (error) {
      this.logger.error(error);
      throw new Error(`schema_filter_failed: ${error}`);
    }
  }

  /**
   * This method will check for all zeros
   * @param fieldSchema - fieldSchema
   * @param selectedVal - selectedVal
   * @param form - form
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
   * This method will validate length of stay based on visa category selected
   * @param fieldSchema - fieldSchema
   * @param selectedVal - selectedVal
   * @param form - form
   */
  validateLengthOfStay(fieldSchema: any, selectedVal: any, form: FormGroup): void {
    try {
      if (Number(selectedVal) > parseInt(this.utilityService.getStorageData(AppConstants.localStorageKeys.noofdays), 10)) {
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
   * Binding the residencyId with POSLocation
   */
  async bindPOSLocation(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): Promise<void> {
    for (const param of params) {
      form.get(param.key).setValue(form.get(param.value).value);
    }
  }

  /**
   * save data to local storage
   * @param fieldSchema - key
   * @param selectedVal - value
   * @param form - form
   * @param params - params
   */
  saveToSession(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): boolean {
    try {
      const valueOfParams = this.commonService.extractAndConstructParams(params, form);
      for (const key of Object.keys(valueOfParams)) {
        this.utilityService.setStorageData(key, JSON.stringify(valueOfParams[key]));
      }
      return true;
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will handle the post form creation activities
   * @param form - current form
   * @param checkForSavedData - flag to check if save is initiated or not
   * @param currentModule - current section
   */
  postPageLoadActivities(formData: DFPAGEDATA, checkForSavedData?: boolean, currentModule?: any): void {
    this.schemaArray.forEach((data, i) => {
      if (currentModule.id === 6 && localStorage.getItem('mission') === 'gnq') {
        if (localStorage.getItem('languageCode') === 'en') {
          document.querySelector('body').classList.add('defaulHeaderLabel');
        } else if (localStorage.getItem('languageCode') === 'es') {
          document.querySelector('body').classList.add('defaulHeaderLabel-es');
        }
      }
      if (
        this.utilityService.compareValues(data['logicalName'], currentModule.logicalName) &&
        this.getVafResponse[currentModule.logicalName]
      ) {
        formData.form.patchValue(this.getVafResponse[currentModule.logicalName]);
        this.setOfForms[i] = this.formBuilder.group({});
        this.setOfForms[i] = formData.form;
        formData.form.updateValueAndValidity();
      }
    });
  }

  /**
   * This method will save/update the VAF details
   */
  async saveVafDetails(): Promise<any> {
    try {
      if (!this.editable) {
        return;
      }
      this.saveFormObj = {};
      const isValid = this.checkIfFormValid(this.setOfForms);
      if (isValid) {
        const dataToSave = await this.constructFormToSave(this.schemaArray, this.setOfForms, this.pristineApplicantDetails);
        this.updateForm(dataToSave);
      } else {
        const invalidControl = this.element.nativeElement.querySelector('.ng-invalid');
        if (invalidControl) {
          invalidControl.scrollIntoView();
        }
        return;
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will check whether the application is primary or not
   * @returns boolean
   */
  checkIfPrimaryApplicant(): boolean {
    try {
      const isPrimary = sessionStorage.getItem('is_primary');
      return typeof isPrimary !== 'boolean' ? Boolean(JSON.parse(isPrimary)) : Boolean(isPrimary);
    } catch (err) {
      return false;
    }
  }
 /**
  * This method will handle the age limit
  * @param form - current form
  * @param fieldSchema - key
  * @param selectedVal - value
  */
  checkAge(fieldSchema: any, selectedVal: any, form: FormControl): void {
    const isPrimary = sessionStorage.getItem('is_primary');
    try {
      if (isPrimary === 'true') {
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
   * Saves modified applicant-details
   */
  private updateForm(dataToSave: object): any {
    if (!dataToSave) {
      return;
    }
    let apiURL;
    // INFO: Commented below code for future reference: it fetches schema for BLR-LTU route
    // which is not required as of now, added module filtering if VAF form is being uploaded
    // if (
    //   this.residencyId &&
    //   this.destinationId &&
    //   this.utilityService.compareValues(this.residencyId, AppConstants.BLR_RESIDENCY_ID) &&
    //   this.utilityService.compareValues(this.destinationId, AppConstants.LTU_DESTINATION_ID)
    // ) {
    //   apiURL = AppConstants.API_URL.updateVaf + this.applicationAlphId + '&route=' + this.routeName;
    // } else {
    apiURL = AppConstants.API_URL.updateVaf + this.applicationAlphId;
    // }
    this.subs.sink = this.masterService.postCall(apiURL, dataToSave).subscribe(
      (data: any) => {
        if (data) {
          this.utilityService.onResponsesAlertBar({ status: data.status, statusCode: data.code, isError: false });
          this.dataShareService.vafEditEnable.next(false);
          this.editable = !this.editable;
          for (const form of this.setOfForms) {
            this.utilityService.resetAllFormFields(form);
          }
          this.assignApplication();
          this.getValidationValues();
        }
      },
      (error) => {
        this.logger.error(error);
      }
    );
  }

  /**
   * This method will construct form to be saved
   */
  private async constructFormToSave(
    fieldSchemas: Array<any>,
    forms: Array<FormGroup>,
    applicantDetails: VafResponseType
  ): Promise<VafResponseType> {
    for (const [index, schema] of fieldSchemas.entries()) {
      if (applicantDetails.hasOwnProperty(schema.logicalName)) {
        const oldVal = JSON.parse(JSON.stringify(applicantDetails[schema.logicalName]));
        const updatedVal = Object.assign({}, oldVal, forms[index].getRawValue());
        applicantDetails[schema.logicalName] = updatedVal;
      }
    }
    return applicantDetails;
  }

  /**
   * This method will check if form is invalid or not
   * also update the object as per changed form for save request
   */
  checkIfFormValid(forms: Array<FormGroup>): boolean {
    let status = true;
    for (const form of forms) {
      if (form.invalid) {
        this.utilityService.validateAllFormFields(form);
        status = false;
      }
    }
    return status;
  }

  /**
   * this method will assign an application to OC Supercisor role user automatically
   * only if that user is updating/saving form or uploading/replacing any document and
   * that application is not assigned to him/her already
   */
  assignApplication(): void {
    try {
      if (
        (this.activeTabPermission[0].others?.MasterAccess && !this.application?.empId) ||
        (!this.activeTabPermission[0].others?.MasterAccess && this.activeTabPermission[0].others?.reassign)
      ) {
        this.assignForm.get('appraiseeId').setValue(this.loggedInUser?.employee?.employeeId);
        this.assignForm.get('appraiseeId').updateValueAndValidity();
        this.assignForm
          .get('applicantGroupIds')
          .setValue(this.activeTabPermission[0].others?.MasterAccess ? [this.application?.applicantGroupAlphId] : []);
        this.assignForm.get('applicantGroupIds').updateValueAndValidity();
        this.assignForm
          .get('applicationAlphIds')
          .setValue(
            !this.activeTabPermission[0].others?.MasterAccess && this.activeTabPermission[0].others?.reassign
              ? [this.application?.applicationAlphId]
              : []
          );
        this.assignForm.get('applicationAlphIds').updateValueAndValidity();
        this.assignForm
          .get('operation')
          .setValue(
            this.activeTabPermission[0].others?.MasterAccess
              ? AppConstants.ASSIGNMENT_OPERATION_KEYS[0]
              : AppConstants.ASSIGNMENT_OPERATION_KEYS[1]
          );
        this.assignForm.get('operation').updateValueAndValidity();
        this.subs.sink = this.masterService.postCall(AppConstants.API_URL.applicationAssignURL, this.assignForm.value).subscribe(
          (data: any) => {
            this.application.empId = this.loggedInUser?.employee?.employeeId;
            this.application.employeeName = this.loggedInUserRoleDetails?.employeeName;
          },
          (error) => {
            this.logger.error(error);
          }
        );
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will fetch the document list summary
   */
  getApplicantDocumentsSummary(): void {
    try {
      const apiURL = AppConstants.API_URL.documents + this.applicationAlphId + AppConstants.API_URL.summary;
      const documentObj = {
        mandatory: [],
        optional: []
      };

      this.subs.sink = this.masterService.getData(apiURL).subscribe(
        (data: Array<DocumentSummary>) => {
          if (data) {
            this.allDocuments = data;
            this.filteredDocuments = data;
            documentObj.mandatory = data
              .filter((doc: DocumentSummary) => doc.isMandatory)
              .map((docObj: DocumentSummary) => ({ ...docObj, dockeyName: 'Mandatory Documents' }));
            documentObj.optional = data
              .filter((doc: DocumentSummary) => !doc.isMandatory)
              .map((docObj: DocumentSummary) => ({ ...docObj, dockeyName: 'Optional Documents' }));
            this.documentFilteredTypeArray = [];
            this.documentFilteredTypeArray.push(documentObj);
            if (this.allDocuments.length > 0) {
              this.selectedDocument = this.allDocuments[0];
              this.getDocument(this.selectedDocument);
            }
          }
        },
        (error) => {
          this.logger.error(error);
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will fetch document of specific type
   */
  getDocument(selectedDocument: any): void {
    try {
      const dataToSend = {
        applicationAlphId: this.applicationAlphId,
        multiple: selectedDocument?.multiple
      };
      this.selectedDocumentData = null;

      //  if (this.selectedDocument.applicantDocId) {
      const apiURL = AppConstants.API_URL.documents + selectedDocument?.applicantDocId;
      this.subs.sink = this.masterService.getFile(apiURL, dataToSend).subscribe(
        (data: object) => {
          if (data) {
            this.selectedDocumentData = data;
          }
        },
        (error) => {
          this.logger.error(error);
        }
      );
      // }
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will upload/replace document for selected type in doc list dropdown
   */
  uploadReplaceDoc(file: any): Promise<any> {
    return new Promise((resolve, reject) => {
      try {
        const validExtAndSize = this.utilityService.validateFileExtensionAndSize(
          file.size,
          this.selectedDocument.fileTypes,
          this.selectedDocument.allowedMaxFileSize,
          file.name,
          this.selectedDocument.fileNameLength
        );
        if (validExtAndSize.isValidEx && validExtAndSize.isValidFs && validExtAndSize.isValidName) {
          const input = new FormData();
          input.append('documentListId', this.selectedDocument.documentListId);
          input.append('applicationAlphId', this.applicationAlphId);
          input.append('width', '300');
          input.append('height', '400');
          input.append('fileName', file.name);
          input.append(
            'statusToUpdate',
            this.utilityService.compareValues(this.applicationStatus, this.constant.VFS_HOLD) ? 'DocumentsUpload' : ''
          );
          input.append('originalFileName', this.selectedDocument.fileName ? this.selectedDocument.fileName : file.name);
          input.append('mimeType', file.type);
          input.append('oldapplicantDocId', this.selectedFile.applicantDocId || null);
          input.append('document', file);
          this.subs.sink = this.masterService.postCall(AppConstants.API_URL.documentUpload, input).subscribe(
            (response: any) => {
              this.selectedFile = {};
              if (response && !this.utilityService.compareValues(response.length, 0)) {
                this.utilityService.onResponsesAlertBar({ status: response.data.status, statusCode: response.data.code, isError: false });
                this.assignApplication();
                this.selectedDocument.applicantDocId = response.applicantDocId;
                this.allDocuments.filter((doc: DocumentSummary) => {
                  if (this.utilityService.compareValues(doc?.documentListId, this.selectedDocument.documentListId)) {
                    doc.applicantDocId = response.applicantDocId;
                    doc.documentName = this.selectedDocument.documentName;
                    doc.fileName = file.name;
                  }
                });
              }
              resolve(true);
            },
            (error) => {
              reject(false);
            }
          );
        } else {
          this.utilityService.translationService('applicationDetails.messages.errorMessages.message1', 'error', {
            docSize: this.selectedDocument.allowedMaxFileSize,
            docType: this.selectedDocument.fileTypes
          });
        }
      } catch (error) {
        this.logger.error(error);
      }
    });
  }
  /**
   * this method select document and make api call for get document.
   * @param document - selected document
   */
  changeDocument(document: DocumentSummary): void {
    window.scroll(0, 0);
    this.selectedDocument = this.allDocuments.find((v: DocumentSummary) => {
      return this.utilityService.compareValues(v.documentListId, document.documentListId);
    });

    this.getDocument(document);
  }
  /**
   * this method select document and make api call for get document.
   * @param document - selected document
   */
   verifyDocument(doc: DocumentSummary): void {
    const apiURL =
      this.masterService.postCall(AppConstants.API_URL.verifyDocument + this.applicationAlphId, { documentListId: doc.documentListId })
      .subscribe((data: any) => {
        doc.verification = true;
      });
  }

  /**
   * this method call download evisa api
   */
  downloadevisa(): void {
    try {
      const apiURL = AppConstants.API_URL.getApplicationEvisa + this.applicationAlphId;
      this.subs.sink = this.masterService.getData(apiURL).subscribe(
        (response: any) => {
          if (response) {
            saveAs(response, this.applicantName);
          }
        },
        (error) => {
          this.logger.error(error);
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * this method call display evisa pdf file
   */
    displayEvisaPdf(): void {
      try {
        const apiURL = AppConstants.API_URL.getEvisaDocument + this.applicationAlphId;
        this.subs.sink = this.masterService.getFile(apiURL).subscribe(
          (response: any) => {
            if (response) {
              this.selectedDocument = {
                documentName : 'EVISA PDF'
              };
              this.allDocuments = [this.selectedDocument];
              this.selectedDocumentData = response;
            }
          },
          (error) => {
            this.logger.error(error);
          }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * this method call download vaf form
   */
  downloadVAF(): void {
    try {
      const apiURL = AppConstants.API_URL.downloadApplicationForm + this.applicationAlphId;
      this.subs.sink = this.masterService.getData(apiURL).subscribe(
        (response: any) => {
          if (response) {
            saveAs(response, AppConstants.fileName.applicantVAF + this.applicantName + '.pdf');
          }
        },
        (error) => {
          this.logger.error(error);
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * this method call download all documents api
   */
  downloadAllDocuments(): void {
    try {
      const apiURL = AppConstants.API_URL.downloadDocument + this.applicationAlphId;
      this.subs.sink = this.masterService.getData(apiURL).subscribe(
        (response: any) => {
          if (response) {
            saveAs(response, AppConstants.fileName.allDocuments + this.applicantName + '.zip');
          }
        },
        (error) => {
          this.logger.error(error);
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * this method call download for specific document api
   * @param document - selected document
   */
  downloadSelectedDocument(document: DocumentSummary): void {
    try {
      const apiURL =
        AppConstants.API_URL.downloadDocument +
        this.applicationAlphId +
        AppConstants.API_URL.documentListId +
        document.documentListId;
      this.subs.sink = this.masterService.getData(apiURL).subscribe(
        (response: any) => {
          if (response) {
            saveAs(response, 'file' + document.documentName + '.zip');
          }
        },
        (error) => {
          this.logger.error(error);
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * this method call delete document api .
   */
  deleteDocument(): void {
    try {
      const apiURL =
        AppConstants.API_URL.deleteDocument +
        this.applicationAlphId +
        AppConstants.API_URL.applicantDocId +
        this.selectedDocument.applicantDocId;
      this.subs.sink = this.masterService.getData(apiURL).subscribe(
        (response: CommonStatus) => {
          this.utilityService.onResponsesAlertBar({ status: response.status, statusCode: response.code, isError: false });
          this.allDocuments.filter((doc: DocumentSummary) => {
            if (this.utilityService.compareValues(doc?.documentListId, this.selectedDocument.documentListId)) {
              doc.applicantDocId = null;
              doc.fileName = null;
              doc.originalFileName = null;
              this.selectedDocument = doc;
            }
          });
          this.selectedDocumentData = null;
          this.selectedDocument = this.allDocuments[0];
          this.getDocument(this.selectedDocument);
        },
        (error) => {
          this.logger.error(error);
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * this method filter the dropdown values
   */
  changeDrpValues(): void {
    this.filteredDocuments = !!this.searchDocument
      ? this.allDocuments.filter((val: any) => val.documentName.toLowerCase().includes(this.searchDocument.toLowerCase()))
      : this.allDocuments;
  }
  /**
   * take dicision on visibility of document upload/replace button
   */
  showHideDocumentUploadButton(): boolean {
    // console.log(this.activeTabPermission[0])
    if (this.activeTabPermission[0]) {
      return (
        (this.activeTabPermission[0].others?.MasterAccess && !this.applicationStatusSummary?.backOfficeProcessCompleted) ||
        (this.activeTabPermission[0].others?.uploadreplaceDocument &&
          this.utilityService.compareValues(this.appraiserId, this.loggedInUser?.employee?.employeeId) &&
          !this.applicationStatusSummary?.backOfficeProcessCompleted)
      );
    } else {
      return false;
    }
  }

  /**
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
   * Show/hide form field based on value passed from schema
   */
  uploadButtonClick() {
    if (!this.uploadButtonClicked || this.currentUploadMode === 'replace') {
      return;
    }
    if (this.selectedDocument?.multiple === false && this.selectedDocument?.data?.length > 0) {
      this.selectedFile = this.selectedDocument.data[0];
    }
    // this.uploadButtonClicked = false;
    const doc = this.selectedDocument;
    if(this.selectedDocument.documentListId == 12){
      this.openCropModal(doc, this.selectedFile)
    }else{
      if (doc?.applicantDocId && doc?.multiple === true) {
        let dialogRef;
        const actionEmitter = new EventEmitter();
        actionEmitter.subscribe((obj) => {
          const type = obj?.type;
          this.currentUploadMode = type;
          if (type === 'replace') {
            dialogRef.close();
            this.selectedFile = obj?.document;
            this.fileInput1.nativeElement.click();
          } else if (type === 'remove') {
            const dialogConfig = new MatDialogConfig();
            dialogConfig.data = {
              dialogDisplay: 'small',
              body: this.commonService.transalte('workSpace.messages.confirmMessages.message1') + doc.fileName + ' ?',
              translateBody: true,
              rightButton: 'workSpace.buttons.button4',
              translateRightButton: true,
              leftButton: 'workSpace.buttons.button3'
            };
            const confirmRef = this.dialog.open(ConfirmDialogComponent, dialogConfig);
            confirmRef.afterClosed().subscribe((result: any) => {
              if (result) {
                this.RemoveDocument(obj?.document || {});
              }
              dialogRef.close();
            });
          }
          this.currentUploadMode = '';
        });
        dialogRef = this.dialog.open(UploadDocumentListComponent, {
          width: '1000px',
          disableClose: true,
          data: { title: this.selectedDocument?.documentName, documentList: this.selectedDocument?.data, actionEmitter }
        });
      } else {
        this.fileInput1.nativeElement.click();
      }
    }
  }
  /**
   * This method will open modal/popup
   * @param dataForModal - data to display
   */
  openCropModal(dataForModal: any, selectedFile): void {
    let applicationAlphId = this.applicationAlphId;
    let applicationStatus = this.applicationStatus;
    const dialogRef = this.dialog.open(ImageCropModalComponent, { data: {dataForModal, applicationAlphId, applicationStatus, selectedFile} });
    dialogRef.componentInstance.emitService.subscribe((emmitedValue) => {
      this.selectedDocumentData = emmitedValue.selectedDocumentData;
      this.selectedDocument = emmitedValue.selectedDocument;
    });
  }

  /**
   * Function to be called after file upload.
   */
  async confirmFileSelect(event: any): Promise<void> {
    const files = event.target.files;
    const fileArr = Array.from(files);
    await Promise.all([
      fileArr.forEach(async (e) => {
        await this.uploadReplaceDoc(e);
      })
    ]);
    this.currentUploadMode = '';
    setTimeout(() => {
      this.getApplicantDocumentsSummary();
      this.getDocument(this.selectedDocument);
    }, 1000);
  }

  /**
   * To Remove the existing document
   */
  RemoveDocument(doc): void {
    this.masterService.postCall(AppConstants.API_URL.removeDocument, { applicantDocId: doc.applicantDocId }).subscribe((data: any) => {
      this.getApplicantDocumentsSummary();
      this.getDocument(this.selectedDocument);
    });
  }

  /**
   * Show/hide form field based on value passed from schema
   */
  uploadMoreButtonClicked(): void {
    this.uploadButtonClicked = false;
    this.fileInput1.nativeElement.click();
    setTimeout(() => {
      this.uploadButtonClicked = true;
    }, 100);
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
          } else if ( daysDiff > 90) {
            form.get('departureDate').setErrors({ min: true });
          } else {
            this.commonService.removeError(form, 'min');
            this.commonService.removeError(form.get('departureDate'), 'min');
          }
     } catch (error) {
       this.logger.error(ERRORS.ERROR_OCCURED, error);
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
    const dialogRef = this.dialog.open(ConfirmDialogComponent, dialogConfig);
    dialogRef.afterClosed().subscribe((result: any) => {
          dialogRef.close();
        });
  }

  /**
   * This method will display Visa Message
   */
   displayVisaMessageThaiExt(field: object, selectedVal: any, form: FormGroup): void {
    try {
    if (this.editable) {
    if ((form.value.currentVisaCategoryId === AppConstants.EXEMPTION_CURRENT_VISA_CATEGORY_ID  && selectedVal != null)) {
     this.messages = AppConstants.visaMessages[selectedVal];
     this.displayPopupMessage();
     }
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
      const newParams = this.commonService.extractAndConstructParams(params, form);
      let ImmigrationOffice = newParams['ImmigrationOffice'];
      let stampingLocation = newParams['stampingLocation'];
      if (ImmigrationOffice == undefined && stampingLocation == undefined || ImmigrationOffice == null && stampingLocation == null || ImmigrationOffice == '' && stampingLocation == '' || stampingLocation == 1) {

      } else {
        this.ImmigrationOfficeMessages = AppConstants.stamplocationMessages[ImmigrationOffice];
        this.stampingLocationMessages = AppConstants.stamplocationMessages[stampingLocation];
        this.stampMessages = "You have selected the below locations for application. Applying from" + this.ImmigrationOfficeMessages + " Stamping at: " + this.stampingLocationMessages;
        //this.displayStampingLocationPopupMessage();
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will display stamping location Message popup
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
    const dialogRef = this.dialog.open(ConfirmDialogComponent, dialogConfig);
    dialogRef.afterClosed().subscribe((result: any) => {
      dialogRef.close();
    });
  }

  /**
   * This method will display Non-Immigran Visa Message
   */
     displayNonImmigrantMessage(field: object, selectedVal: any, form: FormGroup): void {
      try {
      if (this.editable) {
      if ((form.value.currentVisaCategoryId === AppConstants.NONIMMIGRANT_CURRENT_VISA_CATEGORY) &&
       selectedVal === AppConstants.FAMILY_MEMBER_NEW_VISA_CATEGORY) {
        this.messages = AppConstants.visaMessages.nonImmigrantMessage;
        this.displayPopupMessage();
       }
      }
      } catch (error) {
     this.logger.error(error);
      }
    }

  /**
   * This method will get the contact form details and populate the same
   */
  async getFamilyMemberDetails(): Promise<void> {
    await this.httpService
      .doGet(
        AppConstants.API_URL.getFamilyMemberDetails
        ,
        new HttpParams()
          .set('applicantGroupAlphId', this.applicantGroupAlphId)
      )
      .toPromise()
      .catch((err) => {
        this.logger.error(err);
        throw err;
      })
      .then((val: any) => {
        console.log(val);
        this.familyMemberData = val;
      //  this.familyMemberForm.patchValue(val[0]);
      });
  }

  /**
   * This methods load gender from api
   */
  loadGender(): void {
    try {
      this.subs.sink = this.masterService.getMasterData(AppConstants.API_URL.gender).subscribe(
        (data: Array<MasterData>) => {
          this.genderList = data;
        },
        (error) => {
          this.logger.error(error);
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This methods load passportType from api
   */
    loadPassportType(): void {
      try {
        this.subs.sink = this.masterService.getMasterData(AppConstants.API_URL.passportType).subscribe(
          (data: Array<MasterData>) => {
            this.passportTypeList = data;
          },
          (error) => {
            this.logger.error(error);
          }
        );
      } catch (error) {
        this.logger.error(error);
      }
    }

  /**
   * This methods load issued By country list from api
   */
    loadIssuedBy(): void {
      try {
        this.subs.sink = this.masterService.getMasterData(AppConstants.API_URL.nationality, {isNationality: 1}).subscribe(
          (data: Array<MasterData>) => {
            this.issuedByList = data;
          },
          (error) => {
            this.logger.error(error);
          }
        );
      } catch (error) {
        this.logger.error(error);
      }
    }

       /**
     * Call state API and set values to form control
     */
       async callAndSetJuridiction(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): Promise<void> {
        const dataToSend = {
          nationalityId : form.get('nationalityId').value ,
          stateOrProvinceofAddressId: form.get('stateOrProvinceofAddressId').value,
          zipcodeIdOfAddress: form.get('zipcodeIdOfAddress').value
        };
        if(dataToSend.nationalityId && dataToSend.stateOrProvinceofAddressId && dataToSend.zipcodeIdOfAddress){
          this.subs.sink = this.masterService.getData(AppConstants.API_URL.juridiction, dataToSend).subscribe(
            (data: any) => {

           },
            (error) => {
              this.logger.error(error);
            }
          );
        }
      }

      async callAndSetZipcode(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): Promise<void> {
        const dataToSend = {
          nationalityId : form.get('nationalityId').value ,
          stateOrProvinceofAddressId: form.get('stateOrProvinceofAddressId').value
        };
        if(dataToSend.nationalityId && dataToSend.stateOrProvinceofAddressId){
          this.subs.sink = this.masterService.getData(AppConstants.API_URL.zipcode, dataToSend).subscribe(
            (data: any) => {

           },
            (error) => {
              this.logger.error(error);
            }
          );
        }
      }

  // createFamilyMemberForm(): void {
  //   this.familyMemberForm = this.formBuilder.group({
  //       surName: [
  //         { value: '', disabled: true }
  //       ],
  //       givenName: [
  //         { value: '', disabled: true }
  //       ],
  //       dateOfBirth: [
  //         { value: '', disabled: true }
  //       ],
  //       genderId: [
  //         { value: '', disabled: true }
  //       ],
  //       passportTypeId: [
  //         { value: '', disabled: true }
  //       ],
  //       otherDocument: [
  //         { value: '', disabled: true }
  //       ],
  //       passportNumber: [
  //         { value: '', disabled: true }
  //       ],
  //       issueDate: [
  //         { value: '', disabled: true }
  //       ],
  //       expiryDate: [{ value: '', disabled: true }],
  //       issuedBy: [
  //         { value: '', disabled: true }
  //       ]
  //     })
  // }
}
