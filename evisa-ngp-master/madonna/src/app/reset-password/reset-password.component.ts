import { Component, OnInit } from '@angular/core';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { UtilityService } from '@shared-utility/services/utility.service';
import { MasterService } from '@services/master.service';
import { AppConstants, ROUTE_NAMES } from '@shared-models/constants';
import { DatashareService } from '@services/datashare.service';
import { ReCaptchaV3Service } from 'ng-recaptcha';
import { NetworkAwarePreloadStrategy } from '@shared-authorization/network-aware-preload-strategy.service';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
import { NGXLogger } from 'ngx-logger';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html'
})
export class ResetPasswordComponent extends UnsubscribeOnDestroyAdapter implements OnInit {
  onRequest: boolean;
  resetPassword: FormGroup;
  passwordMisMatchError: boolean;
  currentLanguage: string;
  token: string;
  expiredToken: boolean;
  formAttempt: boolean;
  resetPasswordCompleted: boolean;
  languageData: Array<[]> = [];
  constructor(
    public router: Router,
    private formBuilder: FormBuilder,
    public utilityService: UtilityService,
    private masterService: MasterService,
    private dataShareService: DatashareService,
    private recaptchaV3Service: ReCaptchaV3Service,
    private connectionService: NetworkAwarePreloadStrategy,
    private logger: NGXLogger
  ) {
    super();
    this.expiredToken = false;
    this.formAttempt = false;
    this.onRequest = false;
    this.passwordMisMatchError = false;
    this.resetPasswordCompleted = false;
    this.initResetForm();
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.subs.sink = this.dataShareService.missionLanguage.subscribe((res: string) => {
      if (res && !this.resetPasswordCompleted && !this.expiredToken) {
        this.languageData = JSON.parse(res);
        this.verifyUser();
        const filtered = this.languageData['allMissionLang'].filter((allLang) => {
          return this.utilityService.compareValues(allLang['name'], this.languageData['currentLanguage']);
        });
        this.currentLanguage = filtered[0]['description'];
      }
    });
    this.token = this.router.url.substring(this.router.url.indexOf('=') + 1);
  }

  /**
   * This method initialize the reset password form
   */
  initResetForm(): void {
    this.resetPassword = this.formBuilder.group({
      activationToken: [this.token, Validators.required],
      password: [
        null,
        Validators.compose([
          Validators.required,
          Validators.minLength(8),
          Validators.pattern(AppConstants.PATTERN.validPassword),
          this.utilityService.patternValidator(AppConstants.PATTERN.hasNumber, { hasNumber: true }),
          this.utilityService.patternValidator(AppConstants.PATTERN.hasCapitalCase, { hasCapitalCase: true }),
          this.utilityService.patternValidator(AppConstants.PATTERN.hasSmallCase, { hasSmallCase: true }),
          this.utilityService.patternValidator(AppConstants.PATTERN.hasSpecialCharacters, { hasSpecialCharacters: true })
        ])
      ],
      confirmPassword: [null, Validators.compose([Validators.required, Validators.pattern(AppConstants.PATTERN.validPassword)])],
      captcha: [null, Validators.required],
      client: this.languageData['currentMission']
    });
  }

  /**
   * This method return error boolean
   */
  get resetPasswordError(): boolean {
    if (this.resetPassword.value.password) {
      return (
        this.utilityService.hasError(this.resetPassword, 'password', this.formAttempt, 'minlength') ||
        this.utilityService.hasError(this.resetPassword, 'password', this.formAttempt, 'required') ||
        this.utilityService.hasError(this.resetPassword, 'password', this.formAttempt, 'hasNumber') ||
        this.utilityService.hasError(this.resetPassword, 'password', this.formAttempt, 'hasCapitalCase') ||
        this.utilityService.hasError(this.resetPassword, 'password', this.formAttempt, 'hasSmallCase') ||
        this.utilityService.hasError(this.resetPassword, 'password', this.formAttempt, 'hasSpecialCharacters')
      );
    }
  }

  /**
   * this method verify user
   */
  verifyUser(): void {
    try {
      const dataToSend = {
        activationToken: this.token,
        client: this.languageData['currentMission']
      };
      const apiUrl = AppConstants.API_URL.verifyauth;
      this.subs.sink = this.masterService.getData(apiUrl, dataToSend).subscribe(
        (response: any) => {},
        (error) => {
          this.expiredToken = true;
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * this method will call reset password api
   */
  onSubmitResetPasswordForm(): void {
    try {
      this.onRequest = false;
      this.formAttempt = true;
      this.resetPassword.get('client').setValue(this.languageData['currentMission']);
      this.resetPassword.get('activationToken').setValue(this.token);
      if (this.resetPassword.valid && this.passwordMisMatchError) {
        this.onRequest = true;
        const apiUrl = AppConstants.API_URL.resetpassword;
        this.subs.sink = this.masterService.postCall(apiUrl, this.resetPassword.value).subscribe(
          (response: any) => {
            this.utilityService.onResponsesAlertBar({ status: response.status, statusCode: response.code, isError: false });
            this.resetPasswordCompleted = true;
            this.router.navigate([
              '/' + this.languageData['currentMission'] + '/' + this.languageData['currentLanguage'] + ROUTE_NAMES.LOGIN
            ]);
            this.onRequest = false;
            this.formAttempt = false;
          },
          (error) => {
            this.resetPassword.controls.captcha.setValue(null);
            this.onRequest = false;
            this.formAttempt = false;
          }
        );
      }
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * this method compares password and confirmPassword
   * @param form - form
   */
  onPasswordChange(form): void {
    const newPassword = form.controls['password'].value;
    const confirmPassword = form.controls['confirmPassword'].value;
    this.passwordMisMatchError = this.utilityService.compareValues(newPassword, confirmPassword);
  }

  /**
   * This method is called when captcha is checked in login or forgotpassword call reCapctaha api to get token
   * @param event event is passed to check whether checkbox checked or unchecked
   */
  public executeImportantAction(event): void {
    try {
      if (!event.checked) {
        this.resetPassword.controls.captcha.setValue(null);
        this.resetPassword.get('captcha').updateValueAndValidity();
        return;
      }
      if (this.connectionService.hasGoodConnection()) {
        this.subs.sink = this.recaptchaV3Service
          .execute(AppConstants.API_URL.googlecaptcha)
          .subscribe((token: string) => this.handleToken(token));
      } else {
        this.utilityService.translationService('boCommonSections.messages.errorMessages.message1', 'error');
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method handle the reCaptcha token
   * @param token reCapctha token
   */
  public handleToken(token): void {
    this.resetPassword.controls.captcha.setValue(token);
    this.resetPassword.get('captcha').updateValueAndValidity();
  }
}
