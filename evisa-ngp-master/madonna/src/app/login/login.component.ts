import { Component, OnInit } from '@angular/core';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { MasterService } from '@services/master.service';
import { TokenDetails } from '@shared-models/userToken';
import { UtilityService } from '@shared-utility/services/utility.service';
import { PermissionFilterService } from '@shared-utility/services/permission-filter.service';
import { DatashareService } from '@services/datashare.service';
import { ReCaptchaV3Service } from 'ng-recaptcha';
import { AppConstants } from '@shared-models/constants';
import { ROUTE_NAMES } from '@shared-models/constants';
import { NetworkAwarePreloadStrategy } from '@shared-authorization/network-aware-preload-strategy.service';
import { LanguageData, Login } from '@shared-models/login';
import { Languages } from '@shared-models/common';
import { SessionService } from '@services/session.service';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
import { CommonStatus } from '@shared-models/status';
import { NGXLogger } from 'ngx-logger';
declare const customScript: any;

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html'
})
export class LoginComponent extends UnsubscribeOnDestroyAdapter implements OnInit {
  passwordToogle: boolean;
  loginForm: FormGroup;
  forgotForm: FormGroup;
  tokenDetails: TokenDetails;
  languageData: LanguageData;
  missionLanguage: Array<Languages> = [];
  currentLanguage: string;
  onRequest: boolean;
  loginFormAttempt: boolean;
  forgotFormAttempt: boolean;
  isNetworkEnable: boolean;

  constructor(
    private router: Router,
    private masterService: MasterService,
    private formBuilder: FormBuilder,
    private permissionService: PermissionFilterService,
    private dataShareService: DatashareService,
    private sessionService: SessionService,
    private recaptchaV3Service: ReCaptchaV3Service,
    private connectionService: NetworkAwarePreloadStrategy,
    public utilityService: UtilityService,
    private logger: NGXLogger
  ) {
    super();
    this.onRequest = false;
    this.loginFormAttempt = false;
    this.forgotFormAttempt = false;
    this.passwordToogle = false;
    this.isNetworkEnable = true;
    this.sessionService.clearSession();
  }

  /**
   * Initialize the component
   * redirect to url if it has loggedIn token
   * create formgroup for login and forgotpassword
   * get mission specific language data from service and update currentLanguage name, set value of language code
   */
  ngOnInit(): any {
    if (this.utilityService.getStorageData(AppConstants.localStorageKeys.token)) {
      this.router.navigate([this.getNextRoute]);
      return;
    }
    this.forgotForm = this.formBuilder.group({
      employeeName: ['', [Validators.required, Validators.pattern(AppConstants.PATTERN.validName)]],
      email: ['', [Validators.required, Validators.pattern(AppConstants.PATTERN.validEmail)]],
      cultureCode: [null, Validators.required],
      captcha: [null, Validators.required],
      client: [null, Validators.required]
    });

    this.loginForm = this.formBuilder.group({
      employeeName: ['', [Validators.required, Validators.pattern(AppConstants.PATTERN.validName)]],
      password: ['', [Validators.required, Validators.pattern(AppConstants.PATTERN.validPassword)]],
      cultureCode: [null, Validators.required],
      captcha: [null, Validators.required],
      client: [null, Validators.required],
      isComingFromSSO: [false, Validators.required]
    });

    this.subs.sink = this.dataShareService.missionLanguage.subscribe((res: string) => {
      if (res) {
        this.languageData = JSON.parse(res);
        this.missionLanguage = this.languageData['allMissionLang'];
        const filtered = this.languageData['allMissionLang'].filter((allLang: Languages) => {
          return this.utilityService.compareValues(allLang['name'], this.languageData['currentLanguage']);
        });
        this.currentLanguage = filtered[0]['description'];
        this.loginForm.controls.cultureCode.setValue(filtered[0]['masterCode']);
        this.forgotForm.controls.cultureCode.setValue(filtered[0]['masterCode']);
        this.loginForm.controls.client.setValue(this.languageData['currentMission']);
        this.forgotForm.controls.client.setValue(this.languageData['currentMission']);
        this.loginForm.updateValueAndValidity();
        this.forgotForm.updateValueAndValidity();
      }
    });
  }

  /**
   * This method is called when captcha is checked in login or forgotpassword
   * call reCapctaha api to get token
   * @param event event is passed to check whether checkbox checked or unchecked
   * @param form login | forgot to make change in respective form
   */
  public captchaTokenGenerate(event, form): any {
    try {
      if (!event.checked) {
        this.utilityService.compareValues(form, 'login')
          ? this.loginForm.controls.captcha.setValue(null)
          : this.forgotForm.controls.captcha.setValue(null);
        return;
      }
      if (this.connectionService.hasGoodConnection()) {
        this.subs.sink = this.recaptchaV3Service.execute(AppConstants.API_URL.googlecaptcha).subscribe(
          (token: string) => {
            this.utilityService.compareValues(form, 'login')
              ? this.loginForm.controls.captcha.setValue(token)
              : this.forgotForm.controls.captcha.setValue(token);
          },
          (error) => {
            if (this.utilityService.compareValues(form, 'login')) {
              this.loginForm.controls.captcha.setValue(null);
              this.loginForm.get('captcha').updateValueAndValidity();
            } else {
              this.forgotForm.controls.captcha.setValue(null);
              this.forgotForm.get('captcha').updateValueAndValidity();
            }
          }
        );
      } else {
        this.utilityService.translationService('boCommonSections.messages.errorMessages.message1', 'error');
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method flip the login and forgotpassword screen
   */
  flipCard(): void {
    this.loginFormAttempt = false;
    this.forgotFormAttempt = false;
    customScript.cardToggle();
  }

  /**
   * This method will check if user is valid or not
   */
  login(): any {
    try {
      this.loginFormAttempt = true;
      if (this.loginForm.invalid) {
        return;
      }
      this.onRequest = true;
      this.subs.sink = this.masterService.postCall(AppConstants.API_URL.login, this.loginForm.value).subscribe(
        (data: Login) => {
          this.loginFormAttempt = false;
          this.dataShareService.updateLoginStatus(true);
          this.onRequest = false;
          this.tokenDetails = data.userContext;
          const loggedinUser = {
            employeeName: this.tokenDetails.employeeName,
            role: this.tokenDetails.role,
            lastAccessedDateTime: this.tokenDetails.lastAccessedDateTime
          };
          if (this.languageData['currentMission'] === 'sso') {
            this.utilityService.setStorageData(AppConstants.localStorageKeys.ssoToken, this.tokenDetails.token);
            this.utilityService.setStorageData(AppConstants.localStorageKeys.ssoPermission, JSON.stringify(this.tokenDetails.permissions));
            this.utilityService.setStorageData(AppConstants.localStorageKeys.ssoMission, this.languageData['currentMission']);
            this.dataShareService.ssoPassword.next(this.loginForm.controls.password.value);
          }
          this.sessionService.updateLoginStatus(true);
          this.utilityService.setStorageData(AppConstants.localStorageKeys.token, this.tokenDetails.token);
          this.utilityService.setStorageData(AppConstants.sessionStorageKeys.userDetails, JSON.stringify(loggedinUser));
          this.utilityService.setStorageData(AppConstants.localStorageKeys.permissions, JSON.stringify(this.tokenDetails.permissions));
          this.permissionService.permissionObject();
          this.dataShareService.selectedMenu = '';
          this.router.navigate([this.getNextRoute + '/' + this.tokenDetails['defaultRoute']]);
        },
        (error) => {
          this.onRequest = false;
          this.loginFormAttempt = false;
          this.loginForm.controls.captcha.setValue(null);
          this.loginForm.get('captcha').updateValueAndValidity();
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }

  get getNextRoute(): string {
    return (
      '/' +
      this.utilityService.getStorageData(AppConstants.sessionStorageKeys.mission) +
      '/' +
      this.utilityService.getStorageData(AppConstants.sessionStorageKeys.languageCode)
    );
  }

  /** This method will request for new password link */
  forgot(): any {
    try {
      this.forgotFormAttempt = true;
      if (!this.forgotForm.valid) {
        return false;
      }
      this.onRequest = true;
      this.subs.sink = this.masterService.postCall(AppConstants.API_URL.forgotpassword, this.forgotForm.value).subscribe(
        (response: CommonStatus) => {
          this.utilityService.onResponsesAlertBar({ status: response.status, statusCode: response.code, isError: false });
          this.forgotForm.controls.captcha.setValue(null);
          this.forgotFormAttempt = false;
          this.onRequest = false;
        },
        (error) => {
          this.onRequest = false;
          this.forgotFormAttempt = false;
          this.forgotForm.controls.captcha.setValue(null);
          this.forgotForm.get('captcha').updateValueAndValidity();
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will navigate to respective language
   * @param languagecode languagecode is in ISO format
   * update the language code in login and forgotpassword form
   * reset the captcha value in login and forgotpassword form
   * navigate to respective language code url
   */
  languageSelection(languagecode): void {
    console.log("languagecode",languagecode);
    if(languagecode == 'ae'){
      const element = document.querySelector("body");
      element.classList.remove("changeAlignmentLeft");
      element.classList.add("changeAlignmentRight");
    }else {
      const element = document.querySelector("body");
      element.classList.remove("changeAlignmentRight");
      element.classList.add("changeAlignmentLeft");
    }
    const url =
      '/' + this.utilityService.getStorageData(AppConstants.sessionStorageKeys.mission) + '/' + languagecode + '/' + ROUTE_NAMES.LOGIN;
    this.router.navigateByUrl(url);
  }
}
