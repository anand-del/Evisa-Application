import { Component, Input, SimpleChanges, OnChanges } from '@angular/core';
import { VisaDetails } from '@shared-models/workspace';
import { MasterService } from '@services/master.service';
import { FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
import { AppConstants, ERRORS } from '@shared-models/constants';
import { UtilityService } from '@shared-utility/services/utility.service';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
import { ApplicationLevelCommonServices } from '@services/applicationlevelcommon.service';
import { CheckList, CheckListStatus, CommentSubmitInfo, DocSizeAndType, Evoa, MasterCodeName } from '@shared-models/status';
import { ApplicationStatus, LoggedInUser, LoggedInUserRole, ProductConfigs } from '@shared-models/common';
import { NGXLogger } from 'ngx-logger';
import { DFPAGEDATA } from '@vapnpm/vap-dynamic-form';
import * as moment from 'moment';
import { UserDetails } from '@app/shared/models/userToken';
import FieldsSchema from '@evisa-components/workspace/status/fieldsSchema.json';
import VACFieldsSchema from '@evisa-components/workspace/status/VACFieldsSchema.json';
import nigerAdjudicatorFieldsSchema from '@evisa-components/workspace/status/adjudicatorVisaFieldSchema.json';
import adjVerifierMOIApprovedSchema from '@evisa-components/workspace/status/adjVerifierMOIApprovedSchema.json';

@Component({
  selector: 'app-workspace-detail-status',
  templateUrl: './status.component.html',
  styleUrls: ['./status.component.css']
})
export class WorkspaceDetailStatusComponent extends UnsubscribeOnDestroyAdapter implements OnChanges {
  form: FormGroup;
  tenantStatus: string;
  statusName: string;
  commentMode: boolean;
  checklists: Array<CheckList> = [];
  applicationStatus: ApplicationStatus;
  tenantBasedStatus: Array<MasterCodeName> = [];
  @Input() application: VisaDetails;
  @Input() loggedInUser: LoggedInUser;
  @Input() loggedInUserRoleDetails: LoggedInUserRole;
  @Input() activeTabPermission: Array<ProductConfigs> = [];
  applicationAlphId: string;
  commentFormError: boolean;
  constant = AppConstants;
  appraiserId: string;
  statusMasterCode: string;
  hideUploadEvoa: boolean;
  evoaUploaded: boolean;
  evoaDocName: string;
  allowedDocSizeAndType: DocSizeAndType;
  selectedStatus: any;
  checkListFormArray: Array<any> = [];
  assignForm: FormGroup;
  isCommentMandatoryFlag: boolean;
  schema: any = FieldsSchema;
  nigerAdjudicatorFieldsSchema: any = nigerAdjudicatorFieldsSchema;
  thisScope: any = this;
  scope = this;
  setOfForms: any;
  verificationDataStatus: any;
  userDetails: UserDetails;
  tenent: boolean;
  vacSchema: any = VACFieldsSchema;
  nigerAdjudicatorSchema: boolean = false;
  nigerVACSchema: boolean = false;
  nigerVisaExpress: boolean = false;
  qatarAdjVerifierSchema: boolean = false;
  adjVerifierMOIApprovedSchema: any = adjVerifierMOIApprovedSchema;

  constructor(
    private masterService: MasterService,
    private formBuilder: FormBuilder,
    public utilityService: UtilityService,
    private commonService: ApplicationLevelCommonServices,
    private logger: NGXLogger
  ) {
    super();
    this.commentFormError = false;
    this.hideUploadEvoa = false;
    this.evoaUploaded = false;
    this.isCommentMandatoryFlag = true;
    this.initForm();
    this.initAssignForm();
    this.userDetails = JSON.parse(this.utilityService.getStorageData(AppConstants.sessionStorageKeys.userDetails));
    const apiUrl = AppConstants.API_URL.getConfigTableData + 'Adjudicator_Schema' + '&isDownloaded=true';
    this.masterService.getData(apiUrl).subscribe(
      (response: any) => {
        if (response[this.userDetails.role]) {
          this.schema = response[this.userDetails.role];
        }
      },
      (error) => {
        this.logger.error(error);
      }
    );
  }

  /**
   * Initialize status form
   */
  initForm(): void {
    const userDetails = JSON.parse(this.utilityService.getStorageData('userDetails'));
    let role = userDetails['role'];
    // if(localStorage.getItem('mission') === 'qat' && role == 'Adjudication Verifier' && this.tenantStatus == AppConstants.MOI_APPROVED){
      // this.form = this.formBuilder.group({
      //   checklistMapIds: this.formBuilder.array([]),
      //   comments: [null, Validators.compose([Validators.pattern(AppConstants.PATTERN.freeTextPattern), Validators.maxLength(400)])],
      //   applicationAlphId: [null],
      //   statusId: [null],
      //   visaNumber: [null]
      // });
    // }else {
      this.form = this.formBuilder.group({
        checklistMapIds: this.formBuilder.array([]),
        comments: [null, Validators.compose([Validators.pattern(AppConstants.PATTERN.freeTextPattern), Validators.maxLength(400)])],
        applicationAlphId: [null],
        statusId: [null]
      });
    // }
  
    if(localStorage.getItem('mission') === 'ner' && role == 'Adjudication Verifier'){
      this.nigerVisaExpress = true;
    }
  }

  /**
   * Initialize assign Form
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
   * A callback method that is invoked if any data-bound properties change
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes && changes.application && changes.application.currentValue) {
      this.appraiserId = changes.application.currentValue.empId;
      this.applicationAlphId = changes.application.currentValue.applicationAlphId;
      this.getStatusSummary();
      this.getEvoa();
      this.verificationStatus();
    }
  }

  /**
   * This method handle the on change of checklist
   */
  onChange(checkListId: number, isChecked: boolean): void {
    const checklistFormArray = this.form.controls.checklistMapIds as FormArray;
    if (isChecked) {
      checklistFormArray.push(new FormControl(checkListId));
      this.checkListFormArray.push(checkListId);
    } else {
      const index = checklistFormArray.controls.findIndex((x: any) => x.value === checkListId);
      checklistFormArray.removeAt(index);
      this.checkListFormArray.splice(index, 1);
    }
  }

  /**
   * This method retrieve current status for application
   */
  getStatusSummary(): void {
    try {
      const apiURL = AppConstants.API_URL.applications + this.applicationAlphId + AppConstants.API_URL.status;
      this.subs.sink = this.masterService.getData(apiURL).subscribe(
        (data: ApplicationStatus) => {
          this.applicationStatus = data;
          console.log("applicationStatus==>",this.applicationStatus);
          this.getStatus();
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
   * This method retreive all status for tenant and employee
   */
  getStatus(): void {
    const apiURL = AppConstants.API_URL.statusByTenant + this.applicationStatus.masterCode;
    try {
      this.subs.sink = this.masterService.getData(apiURL).subscribe(
        (data: Array<MasterCodeName>) => {
          this.tenantBasedStatus = data;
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
   * This method submits the status selection form
   */
  statusSubmit(): void {
    try {
      this.initForm();
      this.commentMode = true;
      const tenantStatus = {
        statusId: this.tenantStatus
      };
      this.subs.sink = this.masterService.getData(AppConstants.API_URL.checklist, tenantStatus).subscribe(
        (response: CheckListStatus) => {
          this.checklists = response.checkList.filter((data: CheckList) => data.isActive === true);
          this.isCommentMandatoryFlag = this.IsCommentMandatory();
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
   * This method is triggered on status change
   * @param val selected statusId
   */
  statusChange(event: any): void {
    const target = event.source.selected._element.nativeElement;
    this.tenantStatus = event.value;
    this.statusName = target.innerText.trim();
    this.tenantBasedStatus.filter((status: MasterCodeName) => {
      if (status.id === this.tenantStatus) {
        this.statusMasterCode = status.masterCode;
      }
    });
    if (localStorage.getItem('mission') === 'ner') {
      if (this.tenantStatus == AppConstants.GRANT_VISA_SHOW_PURPOSE_OF_VISIT || this.tenantStatus == AppConstants.VISA_REJECT_SHOW_PURPOSE_OF_VISIT
        || this.tenantStatus == AppConstants.GRANT_VISA_SHOW_VISA_EXPIRY_DATE) {
        this.nigerAdjudicatorSchema = true;
        if (this.tenantStatus == AppConstants.SHOW_GRANT_VISA_SHOW_VISA_EXPIRY_DATE) {
          this.nigerAdjudicatorFieldsSchema = nigerAdjudicatorFieldsSchema.GrantVisaSchema
        }
        else {
          this.nigerAdjudicatorSchema = false;
        }
      } else {
        this.nigerAdjudicatorSchema = false;
      }

      if (this.tenantStatus == AppConstants.PASSPORT_DISPATCHED || this.tenantStatus == AppConstants.PASSPORT_REJECTED) {
        this.nigerVACSchema = true;
      } else {
        this.nigerVACSchema = false;
      }
    }

    if(localStorage.getItem('mission') === 'qat'){
      if (this.tenantStatus == AppConstants.MOI_APPROVED){
        this.adjVerifierMOIApprovedSchema = adjVerifierMOIApprovedSchema.MOIApprovedSchema
        this.qatarAdjVerifierSchema = true;
      } else {
        this.qatarAdjVerifierSchema = false;
      }
    }
    this.commentMode = false;
    this.statusSubmit();
    this.checkListFormArray = [];
  }

  /**
   * This method hide / show comment box
   */
  changeCommentMode(): void {
    this.commentMode = !this.commentMode;
    this.selectedStatus = null;
  }

  /**
   * This method submits form data to api
   */
  submitComment(): void {
    try {
      this.form.get('applicationAlphId').setValue(this.applicationAlphId);
      this.form.get('applicationAlphId').updateValueAndValidity();
      this.form.get('statusId').setValue(this.tenantStatus);
      this.form.get('statusId').updateValueAndValidity();
      const apiURL = AppConstants.API_URL.applications + this.applicationAlphId + AppConstants.API_URL.comments;
      const submitValues = (this.setOfForms && this.setOfForms.value) ?
        Object.assign(this.form.value, this.setOfForms.value) : this.form.value;
      this.subs.sink = this.masterService.postCall(apiURL, submitValues).subscribe(
        (response: CommentSubmitInfo) => {
          this.utilityService.onResponsesAlertBar({ status: response.data.status, statusCode: response.data.code, isError: false });
          this.commentMode = false;
          this.commentFormError = false;
          this.applicationStatus.processCompleted = response.processCompleted;
          this.applicationStatus.backOfficeProcessCompleted = response.backOfficeProcessCompleted;
          this.form.setControl('comments', this.formBuilder.control(''));
          this.form.setControl('checklistMapIds', this.formBuilder.array([]));
          this.applicationStatus.currentStatus = this.statusName;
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
   * this method will assign an application to OC Supercisor role user automatically
   * only if that user is updating/saving form or uploading/replacing any document and
   * that application is not assigned to him/her already
   */
  assignApplication(): void {
    try {
      if (
        (this.activeTabPermission[0].others?.MasterAccess && this.activeTabPermission[0].others?.assign) ||
        (!this.activeTabPermission[0].others?.MasterAccess && this.activeTabPermission[0].others?.reassign)
      ) {
        if (
          this.activeTabPermission[0].others?.MasterAccess &&
          !this.activeTabPermission[0].others?.selfAssign &&
          !this.application?.empId
        ) {
          this.submitComment();
          return;
        }
        this.assignForm.get('appraiseeId').setValue(this.loggedInUser?.employee?.employeeId);
        this.assignForm.get('appraiseeId').updateValueAndValidity();
        this.assignForm
          .get('applicantGroupIds')
          .setValue(this.activeTabPermission[0].others?.assign ? [this.application?.applicantGroupAlphId] : []);
        this.assignForm.get('applicantGroupIds').updateValueAndValidity();
        this.assignForm
          .get('applicationAlphIds')
          .setValue(this.activeTabPermission[0].others?.reassign ? [this.application?.applicationAlphId] : []);
        this.assignForm.get('applicationAlphIds').updateValueAndValidity();
        this.assignForm
          .get('operation')
          .setValue(
            this.activeTabPermission[0].others?.MasterAccess && this.activeTabPermission[0].others?.assign
              ? AppConstants.ASSIGNMENT_OPERATION_KEYS[0]
              : AppConstants.ASSIGNMENT_OPERATION_KEYS[1]
          );
        this.assignForm.get('operation').updateValueAndValidity();
        this.subs.sink = this.masterService.postCall(AppConstants.API_URL.applicationAssignURL, this.assignForm.value).subscribe(
          (data: string) => {
            this.application.empId = this.loggedInUser?.employee?.employeeId;
            this.application.employeeName = this.loggedInUserRoleDetails?.employeeName;
            this.submitComment();
          },
          (error) => {
            this.logger.error(error);
          }
        );
      } else {
        this.submitComment();
      }
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * this method upload evoa replaced document
   * @param event document
   */
  uploadReplaceDoc(event: any): void {
    try {
      const file = event.target.files[0];
      const validExtAndSize = this.utilityService.validateFileExtensionAndSize(
        file.size,
        this.allowedDocSizeAndType['fileTypes'],
        this.allowedDocSizeAndType['fileSize'],
        file.name
      );
      if (validExtAndSize.isValidEx && validExtAndSize.isValidFs) {
        const input = new FormData();
        input.append('applicationAlphId', this.applicationAlphId);
        input.append('file', file);
        this.subs.sink = this.masterService.postCall(AppConstants.API_URL.uploadEvoa, input).subscribe(
          (response: any) => {
            this.utilityService.onResponsesAlertBar({ status: response.status, statusCode: response.code, isError: false });
            this.hideUploadEvoa = true;
            this.getEvoa();
          },
          (error) => { }
        );
      } else {
        this.utilityService.translationService('applicationDetails.messages.errorMessages.message1', 'error', {
          docSize: this.allowedDocSizeAndType['fileSize'],
          docType: this.allowedDocSizeAndType['fileTypes']
        });
      }
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * this method call loads uploaded evoa
   */
  getEvoa(): void {
    const apiUrl = AppConstants.API_URL.getEvoa + this.applicationAlphId;
    this.subs.sink = this.masterService.getData(apiUrl).subscribe(
      (response: Evoa) => {
        this.allowedDocSizeAndType = JSON.parse(response.keyValue);
        if (response.fileName) {
          this.evoaDocName = response.fileName;
          this.evoaUploaded = true;
        }
      },
      (error) => { }
    );
  }

  /**
   * this method call loads uploaded Document Verification Status
   */
  verificationStatus(): void {
    if (this.activeTabPermission[0]?.others?.verifyDocument) {
      const apiUrl = AppConstants.API_URL.verificationStatus + this.applicationAlphId;
      this.subs.sink = this.masterService.getData(apiUrl).subscribe(
        (response: any) => {
          this.verificationDataStatus = response;
        },
        (error) => { }
      );
    }
  }

  /**
   * This method is decision maker for show and hide status dropdown.
   */
  showHideStattusDropdown(): boolean {
    if (this.activeTabPermission[0]) {
      return (
        (this.activeTabPermission[0].others.MasterAccess &&
          this.activeTabPermission[0].others.updateVaf &&
          !this.applicationStatus?.backOfficeProcessCompleted) ||
        (this.utilityService.compareValues(this.appraiserId, this.loggedInUser?.employee?.employeeId) &&
          this.activeTabPermission[0].others.updateVaf &&
          !this.applicationStatus?.backOfficeProcessCompleted) ||
        (this.utilityService.compareValues(this.appraiserId, this.loggedInUser?.employee?.employeeId) &&
          !this.activeTabPermission[0].others.updateVaf &&
          !this.applicationStatus?.processCompleted) ||
        (!this.activeTabPermission[0].others.MasterAccess &&
          this.activeTabPermission[0].others.statuschange &&
          this.activeTabPermission[0].others.reassign &&
          !this.applicationStatus?.processCompleted)
      );
    } else {
      return false;
    }
  }
  /**
   * Function to show hide the date pickers in mofa status screen
   * @returns boolean
   */
  showHideDatePicker(): boolean {
    if (this.activeTabPermission[0]) {
      return (
        this.activeTabPermission[0]?.others?.isAdjudicator &&
        AppConstants.STATUS_LIST_TO_SHOW_DATE_PICKER.includes(this.statusMasterCode)
      );
    }
  }
  /**
   * Function to show hide the condition and coments
   * @returns boolean
   */
  showHideConditions(): boolean {
    if (this.activeTabPermission[0]) {
      return (
        this.activeTabPermission[0]?.others?.isAdjudicator
      );
    }
  }
  /**
   * this method disables the submit button
   */
  disableSubmitButton(): boolean {
    if (this.activeTabPermission[0]) {
      return (
        !this.form.valid ||
        (this.checklists.length > 0 && this.utilityService.compareValues(this.checkListFormArray.length, 0)) ||
        (!this.activeTabPermission[0].others.updateVaf &&
          this.activeTabPermission[0].others.statuschange &&
          this.utilityService.compareValues(AppConstants.STATUS_LIST_TO_SHOW_DOWNLOAD_EVOA_BTN[1], this.statusMasterCode) &&
          this.activeTabPermission[0].others.uploadEvoa &&
          !this.evoaUploaded) ||
        (!this.utilityService.compareValues(AppConstants.STATUS_LIST_TO_SHOW_DOWNLOAD_EVOA_BTN[1], this.statusMasterCode) &&
          this.utilityService.compareValues(this.checklists.length, 0) &&
          !this.form.value.comments) ||
        (AppConstants.STATUS_LIST_TO_SHOW_DATE_PICKER.includes(this.statusMasterCode) &&
          this.activeTabPermission[0]?.others?.isAdjudicator &&
          this.utilityService.compareValues(this.checklists.length, 0) &&
          (!this.setOfForms || !this.setOfForms.valid))
      );
    } else {
      return false;
    }
  }
  /**
   * this method removes the blank spaces
   */
  trimComment(): void {
    const value = this.form.value.comments.replace(/^\s+|\s+$/g, '');
    this.form.get('comments').setValue(value.length > 0 ? value : null);
  }
  /**
   * this method show/hide upload evoa button
   */
  showUploadEvoaButton(): boolean {
    return (
      this.utilityService.compareValues(AppConstants.STATUS_LIST_TO_SHOW_DOWNLOAD_EVOA_BTN[1], this.statusMasterCode) &&
      this.activeTabPermission[0].others?.uploadEvoa &&
      this.commentMode
    );
  }
  /**
   * this method decides to show/hide asterisk mark of comment
   * @returns - flag
   */
  IsCommentMandatory(): boolean {
    if (
      this.utilityService.compareValues(AppConstants.STATUS_LIST_TO_SHOW_DOWNLOAD_EVOA_BTN[1], this.statusMasterCode) &&
      this.activeTabPermission[0].others.uploadEvoa
    ) {
      return false;
    } else if (
      !this.utilityService.compareValues(AppConstants.STATUS_LIST_TO_SHOW_DOWNLOAD_EVOA_BTN[1], this.statusMasterCode) &&
      this.utilityService.compareValues(this.checklists.length, 0)
    ) {
      return true;
    }
  }

  /**
   * This method will handle the post form creation activities
   * @param form - current form
   * @param checkForSavedData - flag to check if save is initiated or not
   * @param currentModule - current section
   */
  postPageLoadActivities(formData: DFPAGEDATA): void {
    this.setOfForms = formData.form;
    if (this.setOfForms.controls && this.setOfForms.controls.visaValidFrom) {
      this.setOfForms.controls.visaValidFrom.touched = false;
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
   * save data to local storage
   * @param param - params
   */
  fetchDate(param: any): any {
    const date = localStorage.getItem(param.value);
    if (date) {
      return JSON.parse(date);
    } else {
      return false;
    }
  }

  /**
   * save data to local storage
   * @param param - params
   */
  fetchOtherPurposeOfVisit(param: any, form: FormControl): any {
    const otherPurposeOfVisit = localStorage.getItem(param.value);
    if (otherPurposeOfVisit) {
      return otherPurposeOfVisit;
    } else {
      return false;
    }
  }
  /**
  * This method will handle the Arrival Date
  * @param form - current form
  * @param fieldSchema - key
  * @param selectedVal - value
  */
  enableVisaCategory(fieldSchema: any, selectedVal: any, form: FormControl): void {
    try {
      if (selectedVal == AppConstants.PURPOSE_OF_VISIT_VISATYPE) {
        form.get('visaCategoryId').enable({ onlySelf: false });
        form.get('otherPurposeOfVisit').disable({ onlySelf: true });
      } else {
        form.get('visaCategoryId').disable({ onlySelf: true });
      }
    } catch (error) {
      this.logger.error(ERRORS.ERROR_OCCURED, error);
    }
  }
  /**
   * save data to local storage
   * @param param - params
   */
  fetchAddress(param: any): any {
    const address = localStorage.getItem(param.value);
    if (address) {
      return address;
    } else {
      return false;
    }
  }
  /**
   * save data to local storage
   * @param fieldSchema - key
   * @param selectedVal - value
   * @param form - form
   * @param params - params
   */
  calculateExpiryDate(fieldSchema: any, selectedVal: any, form: FormGroup, params: any) {
    try {
      const visaValidFrom = { ...form.value.visaValidFrom };
      visaValidFrom.month = visaValidFrom.month - 1;
      const date = moment(visaValidFrom);
      const expiryDate = moment(date).add('days', selectedVal).format('DD-MM-YYYY').split('-');
      const str = ({ year: parseInt(expiryDate[2], 10), month: parseInt(expiryDate[1], 10), day: parseInt(expiryDate[0], 10) });
      this.setOfForms.controls['visaExpiry'].setValue(str);
    } catch (error) {
      this.logger.error(error);
    }
  }
  
}
