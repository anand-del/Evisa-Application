import { Component, OnInit, ViewChild } from '@angular/core';
import { BaseFormComponent } from '@components/base-form/base-form.component';
import { Constants, VALIDATIONS, STORAGE_KEYS, ROUTE_NAMES } from '@models/constants';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import message from '@providers/json/message.json';
import { ActivatedRoute } from '@angular/router';
import { distinctUntilChanged } from 'rxjs/operators';
import FieldsSchema from '@components/login/loginSchema.json';
import { HttpParams } from '@angular/common/http';
import { environment } from '@environments/environment';
import { RecaptchaComponent } from 'ng-recaptcha';
import { SessionService } from '@providers/services/session.service';
import moment from 'moment';
import Forge from 'node-forge';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html'
})
export class LoginComponent extends BaseFormComponent implements OnInit {
  siteKey: string = environment.captchaKey;
  loginForm: FormGroup;
  otpSentFlag: boolean;
  otpLimitExceeds: boolean;
  showResendBtn: boolean;
  token: string;
  constants: any = Constants;
  scope: any;
  thisScope: any = this;
  schema: any = FieldsSchema;
  isAirwaysUser: any;
  @ViewChild('captchaRef') captchaRef: RecaptchaComponent;
  registerNow: any = this.commonService.constructURLBeforeLogin(ROUTE_NAMES.ON_BOARDING);
  OTP: any;
  url = new URL(window.location.href);
  param = this.url.searchParams.get('site');
  MISSION_SIGNUP_URL = window.location.origin + '/' + this.sessionService.tenent + '/' +
  this.sessionService.appLanguageCode + '/' + ROUTE_NAMES.ON_BOARDING + ((this.param) ? '?site=' + this.param : '');

  constructor(private fb: FormBuilder, private activatedRoute: ActivatedRoute, public sessionService: SessionService) {
    super();
    this.initBaseForm(Constants.modules.IGNORE);
    this.checkOTPLimits();
    this.subs.sink = this.activatedRoute.queryParams.subscribe((params: object) => {
      if (params['token']) {
        this.token = params['token'];
        this.activateAccount();
      }
    });
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    if (this.sessionService.loginStatus) {
      this.commonService.routeToDashboard();
    } else {
      this.initSession();
    }
    this.formInit();
    const url = new URL(window.location.href);
    if (url.searchParams !== undefined) {
      const param = url.searchParams.get('site');
      if (param === Constants.missionCustomer[this.sessionService.tenent]) {
        sessionStorage.setItem('isAirwaysUser', param);
      }
    }
  }

  /**
   * This method will initialize the form
   */
  formInit(): void {
    this.utilityService.disableBrowswerBack();
    this.createLoginForm();
    this.setOtpSentFlag(true);

    this.subs.sink = this.sessionService.loginFlag.pipe(distinctUntilChanged()).subscribe((value: boolean) => {
      this.addValidations(value);
    });
  }

  /**
   * Conditional Validations for otp and password
   */
  addValidations(flag: boolean): void {
    this.loginForm
      .get('OTP')
      .setValidators(
        Validators.compose(
          flag
            ? [Validators.required, Validators.pattern(VALIDATIONS.otpPattern), Validators.minLength(4), Validators.maxLength(8)]
            : [Validators.required, Validators.pattern(VALIDATIONS.passwordPattern), Validators.minLength(8), Validators.maxLength(20)]
        )
      );

    if (!flag) {
      this.loginForm.get('residencyCode').setValidators(Validators.required);
      this.loginForm.get('missionCode').setValidators(Validators.required);
    } else {
      this.loginForm.get('residencyCode').disable();
      this.loginForm.get('residencyCode').reset();
      this.loginForm.get('missionCode').disable();
      this.loginForm.get('missionCode').reset();
    }
  }

  /**
   * This method will initialize the login form
   */
  createLoginForm(): void {
    this.loginForm = this.fb.group({
      email: ['', Validators.compose([Validators.required, Validators.pattern(VALIDATIONS.email_caps_allowed)])],
      OTP: [''],
      residencyCode: [null],
      missionCode: [null]
    });
  }

  /**
   * This method will route user to sign up screen
   */
  routeToSignUp(): void {
    this.MISSION_SIGNUP_URL = window.location.origin + '/' + this.sessionService.tenent + '/' +
  this.sessionService.appLanguageCode + '/' + ROUTE_NAMES.ON_BOARDING + ((this.param) ? '?site=' + this.param : '');
    // this.commonService.routeToOnBoarding();
  }

  /**
   * This method will route user to track status screen
   */
  routeToTrackStatus(): void {
    this.commonService.routeToTrackStatus();
  }

  /**
   * getter function to check if send otp button is enabled or not
   */
  get isSendOtpDisabled(): boolean {
    if (this.otpLimitExceeds === true) {
      return true;
    }
    return this.otpSentFlag;
  }

  /**
   * This method will initialize the session storage
   */
  private initSession(): void {
    this.sessionService.updateLoginStatus(false);
    this.sessionService.clearSession();
    localStorage.removeItem(STORAGE_KEYS.primaryDestinationId);
    localStorage.removeItem(STORAGE_KEYS.primaryResidencyId);
    localStorage.removeItem(STORAGE_KEYS.residencyId);
    localStorage.removeItem(STORAGE_KEYS.destinationId);
    this.showResendBtn = false;
    this.registerNow = this.commonService.constructURLBeforeLogin(ROUTE_NAMES.ON_BOARDING);
  }

  /**
   * This method will check the change in email field
   * @param form - form
   */
  onEmailChange(form: FormGroup): void {
    this.showResendBtn = false;
    if (form.get('email')?.valid) {
      this.setOtpSentFlag(false);
    } else {
      this.setOtpSentFlag(true);
    }
  }

  /**
   * This method will activate the user account after getting locked due to multiple otp attempts
   */
  async activateAccount(): Promise<void> {
    try {
      const params = {
        token: this.token
      };
      const data = await this.httpService.doPost(Constants.api.activateAccount, params).toPromise();
      this.commonService.showAlertBar(message[200].ACCOUNT_UNLOCKED[this.sessionService.appLanguageCode], false);
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will set the primary applicant's data for pre population
   */
  async saveLoginIds(fieldSchema: any, selectedVal: any, form: FormGroup): Promise<boolean> {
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
      if (selectedValObj && selectedValObj.hasOwnProperty('residencyId')) {
        const residencyId = Number(selectedValObj.residencyId);
        this.sessionService.setStorageValue(STORAGE_KEYS.primaryResidencyId, residencyId);
        this.sessionService.setStorageValue(STORAGE_KEYS.residencyId, residencyId);
      }

      if (selectedValObj && selectedValObj.hasOwnProperty('destinationId')) {
        const destinationId = Number(selectedValObj.destinationId);
        this.sessionService.setStorageValue(STORAGE_KEYS.primaryDestinationId, destinationId);
        this.sessionService.setStorageValue(STORAGE_KEYS.destinationId, destinationId);
      }
      return true;
    } catch (error) {
      this.logger.error(error);
    }
  }
  
  /** This method handle encription method */
  encription(data:any) {
    const rsaString = environment.rsaString;
    const rsa = Forge.pki.publicKeyFromPem(rsaString);
    const encrypted =  window.btoa(rsa.encrypt(data.toString()));
    return encrypted;
  }
  /**
   * This method will call the login api
   * @param form - form data
   */
  async login(form: FormGroup, captchaResponse?: any): Promise<void> {
    try {
      const constructedParams = form.value;
      if(this.sessionService.tenent == "PreCheck"){
        if(!this.OTP){
          this.OTP = form.value['OTP'];
        }        
        let EncryptPass = this.encription(this.OTP);
        constructedParams['OTP'] = EncryptPass;
      }

      if (this.getProductConfigFlags(Constants.GET_PRODUCT_CONFIG_FLAG.internalLoginMechanism)) {
        delete form.value.missionCode;
        delete form.value.residencyCode;
        localStorage.removeItem(STORAGE_KEYS.primaryDestinationId);
        localStorage.removeItem(STORAGE_KEYS.primaryResidencyId);
        localStorage.removeItem(STORAGE_KEYS.residencyId);
        localStorage.removeItem(STORAGE_KEYS.destinationId);
      } else {
        constructedParams['residencyId'] = Number(this.sessionService.getStorageValue(STORAGE_KEYS.residencyId));
        constructedParams['destinationId'] = Number(this.sessionService.getStorageValue(STORAGE_KEYS.destinationId));
      }

      if (form.invalid) {
        this.touchAllFields(form);
        this.captchaRef.reset();
        return;
      }
      if (this.captchaValue && !captchaResponse) {
        this.captchaRef.reset();
        return;
      } else if (captchaResponse) {
        constructedParams['recaptcha'] = captchaResponse;
      }

      const data = await this.httpService.doPost(Constants.api.login, constructedParams).toPromise();
      await this.setStorageValues(data);
      await this.setSecondaryStorageValues(data);
      await this.commonService.postLoginActivity(this.coreBaseFormService, data, Constants.modules.LOGIN);
      await this.commonService.getAllowCopyStatus(Constants.GET_PRODUCT_CONFIG_FLAG.allowCopyTravel);
      await this.commonService.getAllowCopyStatus(Constants.GET_PRODUCT_CONFIG_FLAG.allowCopyAccommodation);
      await this.commonService.getAllowCopyStatus(Constants.GET_PRODUCT_CONFIG_FLAG.allowEvisaFormDownload);
      await this.commonService.getAllowCopyStatus(Constants.GET_PRODUCT_CONFIG_FLAG.allowVafFormDownload);
      await this.commonService.getAllowCopyStatus(Constants.GET_PRODUCT_CONFIG_FLAG.showDeleteButtonSubmittedApplication);

      this.commonService.routeToDashboard();
    } catch (error) {
      this.captchaRef.reset();
      this.logger.error(error);
    }
  }

  get captchaValue(): any {
    return this.getProductConfigFlags(Constants.GET_PRODUCT_CONFIG_FLAG.allowGoogleCaptcha);
  }

  /**
   * This method will set the selected values in storage while signing up
   */
  setStorageValues(data: any): void {
    // INFO: use below primary data to pre populate into the add applicant sign up page
    this.sessionService.setStorageValue(STORAGE_KEYS.primaryEmailId, data?.email);
    this.sessionService.setStorageValue(STORAGE_KEYS.primaryCountryCode, data?.countryCode);
    this.sessionService.setStorageValue(STORAGE_KEYS.primaryMobileNumber, data?.mobileNumber);
    this.sessionService.setStorageValue(STORAGE_KEYS.primaryNationalityId, data?.nationalityId);
    sessionStorage.setItem(STORAGE_KEYS.primaryEmailId, data?.email);
  }

  /**
   * This method will set the selected values in storage while adding new applicant
   */
  setSecondaryStorageValues(data: any): void {
    // INFO: use below data to send on 'submit-eligibility' api call
    this.sessionService.setStorageValue(STORAGE_KEYS.emailId, data?.email);
    this.sessionService.setStorageValue(STORAGE_KEYS.countryCode, data?.countryCode);
    this.sessionService.setStorageValue(STORAGE_KEYS.mobileNumber, data?.mobileNumber);
    // INFO: use below nationality id to pre populate into other places post login/ signup
    this.sessionService.setStorageValue(STORAGE_KEYS.nationalityId, data?.nationalityId);
    sessionStorage.setItem(STORAGE_KEYS.primaryEmailId, data?.email);
  }

  /**
   * This method will send otp to the user
   */
  async sendOTP(): Promise<void> {
    try {
      this.disableSendOtpButton(15000);
      const data = await this.httpService.doPost(Constants.api.generateOtp, { email: this.loginForm.get('email').value }).toPromise();
      this.commonService.showAlertBar(message[200].OTP_SUCCESS[this.sessionService.appLanguageCode], false);
      this.setOTPFlag();
    } catch (error) {
      this.logger.error(error);
      this.setOtpSentFlag(false);
    }
  }

  /**
   * This method will handle the otp limitations
   */
  setOTPFlag(): void {
    let otpTrack = this.sessionService.getStorageValue(Constants.OTPFLAG);
    const client = this.sessionService.getStorageValue('tenent');
    const currentTime = new Date().getTime();
    otpTrack = (otpTrack) ? JSON.parse(otpTrack) : {};
    if (!otpTrack[client]) {
      otpTrack[client] = { count: 0, lastOtpTime: '' };
    }
    if (otpTrack[client].count >= 4) {
      this.otpLimitExceeds = true;
      setTimeout(() => {
        this.otpLimitExceeds = false;
        this.resetOTPTrack();
      }, (60000 * 30)); // Reset otp flag after 30min
    }
    otpTrack[client].count++;
    otpTrack[client].lastOtpTime = currentTime;
    this.sessionService.setStorageValue(Constants.OTPFLAG, JSON.stringify(otpTrack));
  }

  /**
   * This method will reset the OTP track object on local storage
   */
  resetOTPTrack(): any {
    let otpTrack = this.sessionService.getStorageValue(Constants.OTPFLAG);
    const client = this.sessionService.getStorageValue('tenent');
    if (otpTrack) {
      otpTrack = JSON.parse(otpTrack);
      if (otpTrack[client]) {
        delete otpTrack[client];
        this.sessionService.setStorageValue(Constants.OTPFLAG, JSON.stringify(otpTrack));
      }
    }
  }

  /**
   * This method will check the otp limitation while page loads
   */
  checkOTPLimits(): any {
    let otpTrack = this.sessionService.getStorageValue(Constants.OTPFLAG);
    const client = this.router.url.split('/')[1].toLowerCase();
    otpTrack = (otpTrack) ? JSON.parse(otpTrack) : {};
    if (otpTrack[client]) {
      const now = moment(new Date());
      const then = moment(new Date(otpTrack[client].lastOtpTime));
      const diff = moment.duration(then.diff(now));
      if (Math.abs(diff.asMinutes()) < 30 && otpTrack[client].count >= 5) {
        this.otpLimitExceeds = true;
        setTimeout(() => {
          this.otpLimitExceeds = false;
          this.resetOTPTrack();
        }, (60000 * (30 + diff.asMinutes()))); // Enable otp after 30min from last otp sent time
      } else {
        this.otpLimitExceeds = false;
      }
    }
  }

  /**
   * This method will disable the send otp button for mentioned time
   * @param timeInMilliSeconds - time period
   */
  private disableSendOtpButton(timeInMilliSeconds: number): void {
    if (!this.otpLimitExceeds) {
      this.setOtpSentFlag(true);
      setTimeout(() => {
        this.setOtpSentFlag(false);
        this.showResendBtn = true;
      }, timeInMilliSeconds);
    }
  }

  /**
   * This method will set the send ot flag
   * @param flag - flag
   */
  private setOtpSentFlag(flag: boolean): void {
    this.otpSentFlag = flag;
  }
}
