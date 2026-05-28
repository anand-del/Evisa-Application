import { Component, OnInit, ViewChild } from '@angular/core';
import { BaseFormComponent } from '@components/base-form/base-form.component';
import { Constants, ERRORS, ROUTE_NAMES, STORAGE_KEYS, VFS_GLOBAL_URL, GEOLOCATION_API, VALIDATIONS, MISSION } from '@models/constants';
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { HttpParams } from '@angular/common/http';
import { HttpClient } from '@angular/common/http';
import * as countries from 'country-codes-list';
import message from '@providers/json/message.json';
import { distinctUntilChanged } from 'rxjs/operators';
import { RecaptchaComponent } from 'ng-recaptcha';
import { environment } from '@environments/environment';
import { DatePipe } from "@angular/common";
import moment from 'moment';
@Component({
  selector: 'app-on-boarding',
  templateUrl: './on-boarding.component.html'
})
export class OnBoardingComponent extends BaseFormComponent implements OnInit {
  formGroup: FormGroup = new FormGroup({});
  scope: any = this;
  currentApplications: Array<any> = [];
  url: string = VFS_GLOBAL_URL;
  otpSentFlag: boolean;
  showResendBtn: boolean;
  otpForm: FormGroup;
  personalDetailsForm: FormGroup;
  @ViewChild('captchaRef') captchaRef: RecaptchaComponent;
  siteKey: string = environment.captchaKey;
  url1 = new URL(window.location.href);
  param = this.url1.searchParams.get('site');
  MISSION_LOGIN_URL = window.location.origin + '/' + this.sessionService.tenent + '/' +
  this.sessionService.appLanguageCode + '/' + ROUTE_NAMES.LOGIN + ((this.param) ? '?site=' + this.param : '');

  maxDate: any;
  minDate: any;
  date: any;
  value: any;
  errorMsg: boolean = false;

  constructor(
    private http: HttpClient,
    private fb: FormBuilder
  ) {
    super();
    this.initBaseForm(Constants.modules.ON_BOARDING);
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.utilityService.disableBrowswerBack();
    this.createLoginForm();
    this.showResendBtn = false;
    this.otpSentFlag = true;
    const url = new URL(window.location.href);
    if (url.searchParams !== undefined) {
      const param = url.searchParams.get('site');
      if (param === Constants.missionCustomer[this.sessionService.tenent]) {
        sessionStorage.setItem('isAirwaysUser', param);
      }
    }
    if (this.sessionService.loginStatus) {
      if (this.router.url.endsWith(ROUTE_NAMES.ADD_APPLICANT)) {
        const grpId = this.sessionService.applicantGroupAplhaId === 'null' ? null : this.sessionService.applicantGroupAplhaId;
        if (grpId) {
          if(this.sessionService.tenent == MISSION.BRA){
            this.sessionService.saveToSession(STORAGE_KEYS.primaryNationalityId,null);
            this.sessionService.setStorageValue(STORAGE_KEYS.primaryNationalityId, null);    
          }
         this.getApplicants();
        } else {
          this.currentApplications = [];
        }
      } else {
        this.commonService.routeToDashboard();
      }
    } else {
      // INFO: to redirect to login page if Internal Login mechanism is false
      setTimeout(() => {
        this.sessionService.loginFlag.pipe(distinctUntilChanged()).subscribe((value: boolean) => {
          if (!value) {
            this.commonService.routeToLogin();
          }
        });
      }, 3000);
    }

    // Disable date from tomorrow's date
    const datePipe = new DatePipe('en-Us');
    this.maxDate = datePipe.transform(new Date(), 'yyyy-MM-dd');

    // Disable date before 65 years
    this.date = new Date();
    this.date.setDate(this.date.getDate() - 6 );
    this.date.setFullYear(this.date.getFullYear() - 65 );
    this.value = ((this.date.getFullYear() + '-' + (this.date.getMonth() + 1)) + '-' + (this.date.getDate() + 6));
    this.minDate = datePipe.transform(this.value, 'yyyy-MM-dd');
  }

  /**
   * this method init the form
   */
  createLoginForm(): void {
    this.otpForm = this.fb.group({
      OTP: ['', [Validators.required, Validators.pattern(VALIDATIONS.otpPattern), Validators.minLength(4), Validators.maxLength(8)]]
    });
    this.personalDetailsForm = this.fb.group({

      firstName: ['', Validators.required],

      lastName: ['', Validators.required],

      DateofBirth: ['', Validators.required]

    })
  }
  /**
   * This method will fetch the total applicants list
   */
  async getApplicants(): Promise<void> {
    this.currentApplications = await this.httpService
      .doGet(Constants.api.applicantList, new HttpParams().set('applicantGroupAlphId', this.sessionService.applicantGroupAplhaId))
      .toPromise()
      .catch((err) => this.logger.error(err));
      this.sessionService.updateAddApplicantFlag(true)
      this.sessionService.saveToSession("addApplicantFlag",this.sessionService.addApplicantFlag);
      this.sessionService.setStorageValue("addApplicantFlag",this.sessionService.addApplicantFlag);
    this.setPrimaryApplicantData();
  }

  /**
   * This method will set the primary applicant's data for pre population
   */
  setPrimaryApplicantData(): void {
    for (const applicant of this.currentApplications) {
      if (applicant?.isPrimary) {
        // INFO: use below primary data to pre populate into the eligibility page
        this.sessionService.saveToSession(STORAGE_KEYS.primaryNationalityId,null);
        this.sessionService.setStorageValue(STORAGE_KEYS.primaryNationalityId, null);

        this.sessionService.setStorageValue(STORAGE_KEYS.primaryVisaCatg, applicant?.visaCategoryId);
        this.sessionService.setStorageValue(STORAGE_KEYS.primaryVisaType, applicant?.visaTypeId);
        this.sessionService.setStorageValue(STORAGE_KEYS.primaryGroupMFAKey, applicant?.groupMFAKey);
        this.sessionService.setStorageValue(STORAGE_KEYS.destinationId, applicant?.destinationId);
        this.sessionService.setStorageValue(STORAGE_KEYS.residencyId, applicant?.residencyId);
        break;
      }
    }
  }

  /**
   * This method will validate the captcha and call the register function
   */
  validateAndRegister(): void {
    if (this.captchaValue && !this.showOtp) {
      this.captchaRef.execute();
    } else {
      this.registerUser();
    }
  }

  /**
   * This method will validate the captcha and call the send otp function
   * NOTE: This send in registration now available only for saprecheck mission
   */
  validateAndSendOTP(): void {
    if (this.captchaValue) {
      this.captchaRef.execute();
    } else {
      this.sendOTP();
    }
  }

  /**
   * This method will check the action and flags and will call respective function
   */
  resolveCaptcha(captchaRes?: any): void {
    if (this.showOtp) {
      this.sendOTP(captchaRes);
    } else {
      this.registerUser(captchaRes);
    }
  }

  /**
   * This method will register the user to the application
   * @param param - data
   */
  async registerUser(captchaResponse?: any): Promise<void> {
    try {
      if (this.captchaValue && !captchaResponse && !this.showOtp && !(this.sessionService.tenent == MISSION.QAT)) {
        this.captchaRef.reset();
        return;
      }

      if (!this.currentFormGroup.valid || (this.showOtp && !this.otpForm.valid)) {
        this.touchAllFields(this.currentFormGroup);
        this.touchAllFields(this.otpForm);

        if((this.sessionService.tenent == MISSION.QAT && !this.personalDetailsForm.valid)){
          this.touchAllFields(this.personalDetailsForm);
        }

        this.captchaRef.reset();
        return;
      }

      const formData = this.currentFormGroup.value;
      if (this.showOtp) {
        formData.OTP = this.otpForm.get('OTP').value;
      }
      if(this.sessionService.tenent == MISSION.QAT){
        formData.firstName = this.personalDetailsForm.get('firstName').value;
        formData.lastName = this.personalDetailsForm.get('lastName').value;
        formData.DateofBirth = this.personalDetailsForm.get('DateofBirth').value;
      }
      if (captchaResponse) {
        formData['recaptcha'] = captchaResponse;
      }
      const userDetails = await this.register(formData);
      this.setStorageValues();
      this.setSecondaryStorageValues();
      await this.commonService.postLoginActivity(this.coreBaseFormService, userDetails, Constants.modules.ON_BOARDING);
      await this.commonService.getAllowCopyStatus(Constants.GET_PRODUCT_CONFIG_FLAG.allowCopyTravel);
      await this.commonService.getAllowCopyStatus(Constants.GET_PRODUCT_CONFIG_FLAG.allowCopyAccommodation);
      await this.commonService.getAllowCopyStatus(Constants.GET_PRODUCT_CONFIG_FLAG.showDeleteButtonSubmittedApplication);
      this.commonService.routeToPostLoginModuleByIndex(0);
    } catch (error) {
      this.captchaRef.reset();
      this.logger.error('REGISTRATION_FAILED', error);
    }
  }

  get captchaValue(): any {
    return this.getProductConfigFlags(Constants.GET_PRODUCT_CONFIG_FLAG.allowGoogleCaptcha);
  }

  /**
   * This method will set the selected values in storage while signing up
   */
  setStorageValues(): void {
    // INFO: use below primary data to pre populate into the add applicant sign up page
    this.sessionService.setStorageValue(STORAGE_KEYS.primaryEmailId, this.currentFormGroup.get('email')?.value);
    this.sessionService.setStorageValue(STORAGE_KEYS.primaryCountryCode, this.currentFormGroup.get('countryCode')?.value);
    this.sessionService.setStorageValue(STORAGE_KEYS.primaryMobileNumber, this.currentFormGroup.get('mobileNumber')?.value);
    this.sessionService.setStorageValue(STORAGE_KEYS.primaryNationalityId, this.currentFormGroup.get('nationalityId')?.value);
    sessionStorage.setItem(STORAGE_KEYS.primaryEmailId, this.currentFormGroup.get('email')?.value);
  }

  /**
   * This method will set the selected values in storage while adding new applicant
   */
  setSecondaryStorageValues(): void {
    // INFO: use below data to send on 'submit-eligibility' api call
    this.sessionService.setStorageValue(STORAGE_KEYS.emailId, this.currentFormGroup.get('email')?.value);
    this.sessionService.setStorageValue(STORAGE_KEYS.countryCode, this.currentFormGroup.get('countryCode')?.value);
    this.sessionService.setStorageValue(STORAGE_KEYS.mobileNumber, this.currentFormGroup.get('mobileNumber')?.value);
    // INFO: use below nationality id to pre populate into other places post login/ signup
    this.sessionService.setStorageValue(STORAGE_KEYS.nationalityId, this.currentFormGroup.get('nationalityId')?.value);
    sessionStorage.setItem(STORAGE_KEYS.primaryEmailId, this.currentFormGroup.get('email')?.value);
    this.sessionService.saveToSession(STORAGE_KEYS.primaryNationalityId, this.currentFormGroup.get('nationalityId')?.value);
    this.sessionService.setStorageValue(STORAGE_KEYS.primaryNationalityId, this.currentFormGroup.get('nationalityId')?.value);

  }

  /**
   * This method will register the user to the application
   * @param param - data
   */
  async saveAndContinueToEligibility(): Promise<void> {
    try {
      if (!this.currentFormGroup.valid) {
        this.touchAllFields(this.currentFormGroup);
        return;
      }
      this.setSecondaryStorageValues();
      this.commonService.routeToPostLoginModuleByIndex(0);
    } catch (error) {
      this.logger.error('ADD_APPLICANT_FAILED', error);
    }
  }

  /**
   * This method will take user back to the review and payment page
   */
  goBack(): void {
    try {
      if (this.sessionService.getStorageValue('temp_application_alphId')) {
        this.sessionService.setApplicantAplhaId(this.sessionService.getStorageValue('temp_application_alphId'));
        this.sessionService.setStorageValue('temp_application_alphId', null);
      }
      this.commonService.updateLeftPanel({ applicationAlphId: this.sessionService.applicantAplhaId });
      this.commonService.routeToPostLoginModule(ROUTE_NAMES.REVIEW_AND_PAY);
    } catch (error) {
      this.logger.error(ERRORS.ROUTE_PREV_FAILED, error);
    }
  }

  /**
   * This method will route the user to login page
   */
  routeToSignIn(): void {
    this.MISSION_LOGIN_URL = window.location.origin + '/' + this.sessionService.tenent + '/' +
    this.sessionService.appLanguageCode + '/' + ROUTE_NAMES.LOGIN + ((this.param) ? '?site=' + this.param : '');
    // this.commonService.routeToLogin();
  }

  // ------------------------------- PRIVATE FUNCTIONS ------------------------------------
  // TODO: Optimize this code
  /**
   * This method will call the register user api
   * @param formData - data
   * @param onClickData - data
   */
  private async register(formData: object): Promise<any> {
    try {
      const response = await this.httpService
        .doPost(this.showOtp ? Constants.api.verifyOTP : Constants.api.registration, formData)
        .toPromise();
      if (!response.hasOwnProperty('userContext')) {
        throw new Error(ERRORS.INVALID_REGISTRATION_RESPONSE);
      }
      return response;
    } catch (error) {
      this.logger.error('ERRORS.INVALID_REGISTRATION_RESPONSE', error);
    }
  }

  /**
   * This method will check for any onchange events associated with field
   * @param targetField - target field
   * @param selectedValue - selected value
   * @param control - control details
   */
  private async updateListenerTextField(targetField: object, selectedValue: any, control: any): Promise<void> {
    this.showResendBtn = false;
    if (this.sessionService.loginStatus) {
      return;
    }
    try {
      if (!targetField['onChangeEvent'] || targetField['onChangeEvent'].length === 0) {
        return;
      }
      for (const event of targetField['onChangeEvent']) {
        const url = event['url'];
        const param = this.coreCommonService.extractAndConstructParams(event.params, this.currentFormGroup);
        const response = await this.httpService.doCheck(url, event['type'], param).toPromise();
        this.commonService.removeError(control, 'emailExists');
        this.setOtpSentFlag(false);
        if (response?.data?.exist) {
          control.setErrors({ emailExists: true });
          control.markAsTouched({ onlySelf: true });
        }
      }
    } catch (error) {
      this.logger.error(error);
      control.setErrors({ emailExists: true });
      control.markAsTouched({ onlySelf: true });
    }
  }

  /**
   * This function returns Observable<string> which yields ISD Code based on IP Address
   */
  async getISDCode(param: any): Promise<string> {
    const { value } = param;
    let response;

    try {
      response = await this.http
        .get<{
          city: string;
          country_code: string;
          country_name: string;
          ip: string;
          latitude: number;
          longitude: number;
          metro_code: number;
          region_code: string;
          region_name: string;
          time_zone: string;
          zip_code: string;
        }>(GEOLOCATION_API)
        .toPromise();

      const countryName = response?.country_name;
      const country = countries.all().find((c: any) => c.countryNameEn === countryName);
      if (!country || !country.countryCallingCode) {
        return '';
      }
      const isdCode = country?.countryCallingCode;
      const data = { isdCode: `+${isdCode}` };
      return data[value];
    } catch (error) {
      this.logger.error(error);
      return '';
    }
  }
  /**
   * this method desides to show or hide the OTP
   */
  get showOtp(): boolean {
    return this.getProductConfigFlags(Constants.GET_PRODUCT_CONFIG_FLAG.showOtpSignup);
  }
  /**
   * this method disable send otp button
   */
  get isSendOtpDisabled(): boolean {
    if (!this.currentFormGroup.valid) {
      return true;
    }
    return this.otpSentFlag;
  }
  /**
   * This method will send otp to the user
   */
  async sendOTP(captchaResponse?: any): Promise<void> {
    try {
      if (this.captchaValue && !captchaResponse) {
        this.captchaRef.reset();
        return;
      }
      const sendObj = {
        email: this.currentFormGroup.get('email').value,
        countryCode: this.currentFormGroup.get('countryCode').value,
        mobileNumber: this.currentFormGroup.get('mobileNumber').value,
        nationalityId: this.currentFormGroup.get('nationalityId').value,
        firstName:  this.personalDetailsForm.get('firstName').value,
        lastName:  this.personalDetailsForm.get('lastName').value,
        DateofBirth:  this.personalDetailsForm.get('DateofBirth').value,
      };
      if(this.sessionService.tenent == 'saprecheck'){
        delete sendObj.firstName;
        delete sendObj.lastName
        delete sendObj.DateofBirth
      }
      if (captchaResponse) {
        sendObj['recaptcha'] = captchaResponse;
      }
      this.disableSendOtpButton(15000);
      const params = '';
      const data = await this.httpService
        .doPost(Constants.api.registration, sendObj)
        .toPromise();
      this.commonService.showAlertBar(message[200].OTP_SUCCESS[this.sessionService.appLanguageCode], false);
      this.captchaRef.reset();
    } catch (error) {
      this.logger.error(error);
      this.setOtpSentFlag(false);
    }
  }
  /**
   * This method will disable the send otp button for mentioned time
   * @param timeInMilliSeconds - time period
   */
  private disableSendOtpButton(timeInMilliSeconds: number): void {
    this.setOtpSentFlag(true);
    setTimeout(() => {
      this.setOtpSentFlag(false);
      this.showResendBtn = true;
    }, timeInMilliSeconds);
  }
  /**
   * This method will set the send ot flag
   * @param flag - flag
   */
  private setOtpSentFlag(flag: boolean): void {
    this.otpSentFlag = flag;
  }

  dateValidate(){
    let date = this.personalDetailsForm.get('DateofBirth').value;
    const today = moment();
    const selectedDate = moment(date);
    const yearDiff = today.diff(selectedDate, 'year');
    if(date < this.minDate || date > this.maxDate || yearDiff < 20){
      this.errorMsg = true;
    }else{
      this.errorMsg = false;
    }
  }
}