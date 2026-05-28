import { Component, OnDestroy, OnInit, HostListener, ElementRef, ChangeDetectorRef } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { environment } from '@environments/environment';
import { throwError } from 'rxjs';
import { distinctUntilChanged, filter } from 'rxjs/operators';
import { Router, NavigationEnd } from '@angular/router';
import { ERRORS, Constants, STORAGE_KEYS, ROUTE_NAMES } from '@models/constants';
import { SessionService } from '@providers/services/session.service';
import { CommonService } from '@providers/services/common.service';
import { Languages, Mission } from '@models/interfaces';
import { EventTargetInterruptSource, Idle } from '@ng-idle/core';
import { Keepalive } from '@ng-idle/keepalive';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { SessionManagementComponent } from '@components/session-management/session-management.component';
import { HttpService } from '@utilities/services/http.service';
import { HttpParams } from '@angular/common/http';
import { UtilityService } from '@utilities/services/utility.service';
import { UnsubscribeOnDestroyAdapter } from '@utilities/subsink/unsubscribe-adapter';
import { DataShareService } from '@providers/services/data-share.service';
import { NGXLogger } from 'ngx-logger';

const sessionTime = environment.sessionTime;

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html'
})
export class AppComponent extends UnsubscribeOnDestroyAdapter implements OnDestroy, OnInit {
  validLangs: Array<Languages> = [];

  count = 0;
  isUserLoggedIn = false;
  applicationClose: boolean;

  constructor(
    private translate: TranslateService,
    private sessionService: SessionService,
    public router: Router,
    private commonService: CommonService,
    private idle: Idle,
    private keepAlive: Keepalive,
    private element: ElementRef,
    private changeRef: ChangeDetectorRef,
    public dialog: MatDialog,
    private httpService: HttpService,
    private utilityService: UtilityService,
    private dataShareService: DataShareService,
    private logger: NGXLogger
  ) {
    super();
    this.applicationClose = false;
    this.initAppFundamentals();
    window.addEventListener('storage', this.storageEventListener.bind(this));
  }

  /**
   * Initialize the component
   */
  ngOnInit() {
    this.sessionService.setTitle(environment.pageTitle);
    this.sessionService.increaseTabCount();
    this.setDefaultTrans()
    
  }

  private async setDefaultTrans(){
    let translation = null
    if(window.location.href.split('/').indexOf('ae') == -1)
    {
      translation = await this.getTranslationData('qat/en-US.json');
      this.setTranslation('en', translation);
      const element = document.querySelector("body");
      element.classList.remove("changeAlignmentRight");
      element.classList.add("changeAlignmentLeft");
    }
    else
    {
      translation = await this.getTranslationData('qat/ae-AE.json');
      this.setTranslation('ae', translation);
      const element = document.querySelector("body");
      element.classList.remove("changeAlignmentLeft");
      element.classList.add("changeAlignmentRight");
    }

  }
  /**
   * Initialize app
   */
  private initAppFundamentals() {
    if (!this.sessionService.loginStatus) {
      this.sessionService.clearSession();
    }
    this.subscribeNavigationEnd();
    this.registerLoginEvent();
  }

  /**
   * subscribe route navigation end
   */
  private subscribeNavigationEnd() {
    try {
      this.subs.sink = this.router.events
        .pipe(
          filter((e: any) => e instanceof NavigationEnd),
          distinctUntilChanged()
        )
        .subscribe((e: NavigationEnd) => {
          this.handleAppLoad();
        });
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * register login event
   */
  private registerLoginEvent() {
    this.subs.sink = this.sessionService.isLoggedIn.subscribe((status: boolean = false) => {
      this.isUserLoggedIn = typeof status !== 'boolean' ? Boolean(JSON.parse(status)) : Boolean(status);
      if (this.isUserLoggedIn) {
        this.sessionStarts();
      }
    });
  }

  /**
   * Unsubscribe Observables and detach event handlers to avoid memory leaks
   */
  ngOnDestroy() {
    window.removeEventListener('storage', this.storageEventListener.bind(this));
  }

  // ------------------------------------ Load Translation ------------------------------------

  /**
   * load language translation file
   * @param language - language
   */
  private async loadTranslation(language: string) {
    try {
      const fileName = this.getFileNameAsPerTenet(language);
      const translation = await this.getTranslationData(fileName);
      this.setTranslation(language, translation);
      return translation;
    } catch (error) {
      throwError(error);
    }
  }

  /**
   * Get language file name as per mission
   * @param languageCode - lang code
   */
  private getFileNameAsPerTenet(languageCode: string): string {
    try {
      const fileName = this.sessionService.appCultureCode + Constants.JSON_FILE_FORMAT;
      const tenent = this.sessionService.tenent;
      return `${tenent}/${fileName}`;
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * Set language translation
   * @param lang - language
   * @param data - data
   */
  private setTranslation(lang: string, data: object): boolean {
    try {
      this.translate.setTranslation(lang, data);
      this.translate.use(lang);

      const title = this.commonService.transalte('header.pageDetails.pageTitle1');
      this.sessionService.setTitle(title);
      return true;
    } catch (error) {
      this.logger.error(ERRORS.TRANSLATION_INIT_FAILED, error);
    }
  }

  // https://medium.com/angular-in-depth/dynamic-import-of-locales-in-angular-b994d3c07197
  /**
   * Get translation data from assets
   * @param fileName - file name
   */
  private async getTranslationData(fileName: string): Promise<any> {
    try {
      // INFO: Using direct value for base url since variables does not work.
      const data = await import('src/assets/i18n/' + fileName);
      return data.default;
    } catch (error) {
      this.logger.error(error);
    }
  }

  // ------------------------------------ supporting functions ------------------------------------
  /**
   * handle child route activation end
   */
  private async handleAppLoad(): Promise<void> {
    try {
      if (!this.utilityService.strictCompare(this.router.url, '/')) {
        const mission: string = this.utilityService.extractDataFromURL(this.router.url, Mission, 1);
        const languageCode = this.utilityService.extractDataFromURL(this.router.url, null, 2);
        if (!mission) {
          this.router.navigate(['/']);
          return;
        }
        if (!this.sessionService.loginStatus) {
          await this.setMission(mission);
          this.getProductConfigKeys(Constants.api.getProductConfigKeys, Constants.GET_PRODUCT_CONFIG_FLAG.staticBaseURL);
          this.getProductConfigKeys(Constants.api.getProductConfigKeys, Constants.GET_PRODUCT_CONFIG_FLAG.internalLoginMechanism);
          this.getProductConfigKeys(Constants.api.getProductConfigKeys, Constants.GET_PRODUCT_CONFIG_FLAG.allowGoogleCaptcha);
          this.getProductConfigKeys(Constants.api.getProductConfigKeys, Constants.GET_PRODUCT_CONFIG_FLAG.showOtpSignup);

          // INFO: Initialized language default values as fallback
          // this.sessionService.appLanguageCode = languageCode ? languageCode : environment.defaultLang;
          // this.sessionService.appCultureCode = environment.defaultCultureCode;
          // this.loadTranslation(this.sessionService.appLanguageCode);

          this.validLangs = await this.getLanguages(mission);
          await this.setAppLanguage(languageCode);
          const languageObj = JSON.stringify({
            allLanguageData: this.validLangs,
            currentLanguage: this.sessionService.appLanguageCode
          });
          this.loadTranslation(this.sessionService.appLanguageCode);
          try {
            this.dataShareService.missionLanguages.next(languageObj);
          } catch (error) {
            throwError(`${ERRORS.CHILD_ACTIVATION_FAILED}: ${error}`);
          }
        } else {
          this.loadTranslation(this.sessionService.appLanguageCode);
        }
      }
    } catch (error) {
      throwError(`${ERRORS.CHILD_ACTIVATION_FAILED}: ${error}`);
      // TODO: Add app initialization fail error or routing here
    }
  }

  /**
   * This function is used to call the image link API
   */
  async getProductConfigKeys(api: any, keyName: any): Promise<void> {
    await this.httpService
      .doGet(`${api}/${keyName}`, new HttpParams().set('client', this.sessionService.tenent))
      .toPromise()
      .catch((err) => {
        throw err;
      })
      .then((val: any) => {
        if (this.utilityService.strictCompare(keyName, Constants.GET_PRODUCT_CONFIG_FLAG.staticBaseURL)) {
          localStorage.removeItem(STORAGE_KEYS.staticBaseUrl);
        }
        if (this.utilityService.strictCompare(keyName, Constants.GET_PRODUCT_CONFIG_FLAG.internalLoginMechanism)) {
          localStorage.removeItem(Constants.GET_PRODUCT_CONFIG_FLAG.internalLoginMechanism);
        }
        if (this.utilityService.strictCompare(keyName, Constants.GET_PRODUCT_CONFIG_FLAG.allowGoogleCaptcha)) {
          localStorage.removeItem(Constants.GET_PRODUCT_CONFIG_FLAG.allowGoogleCaptcha);
        }
        if (this.utilityService.strictCompare(keyName, Constants.GET_PRODUCT_CONFIG_FLAG.showOtpSignup)) {
          localStorage.removeItem(Constants.GET_PRODUCT_CONFIG_FLAG.showOtpSignup);
        }

        if (Object.keys(val).length && val.keyValue) {
          if (this.utilityService.strictCompare(keyName, Constants.GET_PRODUCT_CONFIG_FLAG.staticBaseURL)) {
            this.sessionService.setStorageValue(STORAGE_KEYS.staticBaseUrl, val.keyValue);
          }
          if (this.utilityService.strictCompare(keyName, Constants.GET_PRODUCT_CONFIG_FLAG.internalLoginMechanism)) {
            const flag = parseInt(val.keyValue, 10) ? true : false;
            this.sessionService.setStorageValue(Constants.GET_PRODUCT_CONFIG_FLAG.internalLoginMechanism, flag);
            this.sessionService.updateLoginFlag(flag);
          }
          if (this.utilityService.strictCompare(keyName, Constants.GET_PRODUCT_CONFIG_FLAG.allowGoogleCaptcha)) {
            this.sessionService.setStorageValue(
              Constants.GET_PRODUCT_CONFIG_FLAG.allowGoogleCaptcha,
              parseInt(val.keyValue, 10) ? true : false
            );
          }
          if (this.utilityService.strictCompare(keyName, Constants.GET_PRODUCT_CONFIG_FLAG.showOtpSignup)) {
            this.sessionService.setStorageValue(
              Constants.GET_PRODUCT_CONFIG_FLAG.showOtpSignup,
              this.utilityService.strictCompare(parseInt(val.keyValue, 10), 1) ? true : false
            );
          }
        }
      });
  }

  /**
   * This method will fetch langauges from DB
   * @param mission - client name
   */
  private async getLanguages(mission: string): Promise<any> {
    try {
      return await this.httpService
        .doGet(Constants.api.getLanguages, new HttpParams().set('client', mission))
        .toPromise()
        .catch((err) => this.logger.error(err));
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * set language in session storage
   */
  private setAppLanguage(lang: any): void {
    try {
      const filtered = this.validLangs.filter((language: Languages) => {
        if (lang && this.utilityService.strictCompare(language.languageCode, lang)) {
          this.sessionService.appLanguageCode = lang;
          this.sessionService.appCultureCode = language.cultureCode;
        }
        return this.utilityService.strictCompare(language.languageCode, lang);
      });
      if (!filtered.length) {
        this.sessionService.appLanguageCode = filtered[0].languageCode  ? filtered[0].languageCode : environment.defaultLang;
        this.sessionService.appCultureCode = filtered[0].cultureCode ? filtered[0].cultureCode :  environment.defaultCultureCode;
        const url =
          '/' + this.sessionService.tenent + '/' + this.sessionService.appLanguageCode + '/' + this.router.url.split('/')[3].toLowerCase();
        this.router.navigateByUrl(url);
      }
      this.loadTranslation(this.sessionService.appLanguageCode);
    } catch (error) {
      throwError(error);
    }
  }

  /**
   * Set mission in session storgae
   * @param mission - mission
   */
  private setMission(mission: string): boolean {
    try {
      this.sessionService.tenent = mission;
      return true;
    } catch (error) {
      throwError(error);
    }
  }

  /**
   * getter function to set navbar class conditinally
   */
  get setNavBarClassStatus(): boolean {
    try {
      return (
        this.utilityService.strictCompare(Constants.NAVBAR_EXCEPTION_LIST.indexOf(this.router.url.split('/').pop()), -1) &&
        !!this.sessionService.loginStatus
      );
    } catch (error) {
      this.logger.error(error);
      return false;
    }
  }

  /** Session Management starts here */
  sessionStarts(): void {
    this.idle.setIdle(sessionTime);
    const x = 'keydown DOMMouseScroll mousewheel mousedown touchstart touchmove scroll';
    this.idle.setInterrupts([new EventTargetInterruptSource(this.element.nativeElement, x)]);

    this.idle.onIdleStart.subscribe(() => {
      this.count++;
      if (this.utilityService.strictCompare(this.count, 1) && this.sessionService.getUserToken()) {
        this.openProgressForm();
      }
    });

    this.keepAlive.interval(15);
    this.reset();
  }

  /** This method will reset the session */
  reset(): void {
    this.idle.watch();
  }

  /**
   * Decorator that declares a DOM event to listen for, and provides a handler method to run when that event occurs.
   */
  @HostListener('window:mousemove') refreshUserState(): void {
    if (!this.idle.isIdling()) {
      this.reset();
    }
  }

  /**
   * this method will listen to storage changes
   */
  storageEventListener(event: StorageEvent): void {
    if (this.utilityService.strictCompare(event.storageArea, localStorage)) {
      const token = localStorage.getItem('user_token');
      if (!token) {
        this.commonService.clearStorage();
        this.commonService.routeToLogin();
      }
    }
  }

  /** This method will open and close the customized popup model */
  openProgressForm(): void {
    const dialogConfig = new MatDialogConfig();
    const dialogRef = this.dialog.open(SessionManagementComponent, dialogConfig);
    dialogRef.afterClosed().subscribe(
      (res: boolean) => {
        if (res) {
          if (this.utilityService.strictCompare(res, true)) {
            this.count = 0;
            this.reset();
            this.changeRef.markForCheck();
          } else {
            this.count = 0;
            this.idle.stop();
            this.idle.ngOnDestroy();
            this.changeRef.markForCheck();
            this.commonService.logoutAndRouteToLogin();
          }
        } else {
          this.count = 0;
          this.reset();
          this.changeRef.markForCheck();
        }
      },
      (error) => {
        this.count = 0;
        this.idle.stop();
        this.idle.ngOnDestroy();
        this.changeRef.markForCheck();
        this.commonService.logoutAndRouteToLogin();
      }
    );
  }

  /**
   * getter function to shoe/hide the header navigation bar
   */
  get showHeader(): boolean {
    try {
      return !Constants.HEADER_EXCLUDE_ROUTE.some((r: string) => this.router.url.indexOf(r) >= 0);
    } catch (error) {
      return false;
    }
  }

  /**
   * getter function to shoe/hide the header navigation bar
   */
  get showFooter(): boolean {
    try {
      return !Constants.FOOTER_EXCLUDE_ROUTE.some((r: string) => this.router.url.indexOf(r) >= 0);
    } catch (error) {
      return false;
    }
  }

  /**
   * getter function to apply client CSS conditionally
   */
  get showClientCss(): boolean {
    try {
      return (
        !this.utilityService.strictCompare(this.router.url, '/') &&
        this.utilityService.strictCompare(Constants.CLIENT_CSS_EXCLUDE_ROUTE.indexOf(this.router.url.split('/')[1].toLowerCase()), -1) &&
        !this.utilityService.strictCompare('idn', this.sessionService.tenent)
      );
    } catch (error) {
      this.logger.error(error);
      return false;
    }
  }

  /**
   * The unload event is fired when the document or a child resource is being unloaded.
   * and confirms if user wants to unload the page
   */
  confirmCloseEvent(event: any): void {
    const pageUrl = window.location.pathname;
    if (
      environment.allowSessionTermination &&
      this.sessionService.loginStatus &&
      this.utilityService.strictCompare(pageUrl.indexOf(ROUTE_NAMES.PAYMENT_GATEWAY), -1) &&
      this.utilityService.strictCompare(pageUrl.indexOf(ROUTE_NAMES.PAYMENT_CONFIRMATION), -1) &&
      this.utilityService.strictCompare(pageUrl.indexOf(ROUTE_NAMES.REVIEW_AND_PAY), -1)
    ) {
      event.preventDefault();
      event.returnValue = '';
      this.applicationClose = true;
    }
  }

  /**
   * The unload event is fired when the document or a child resource is being unloaded.
   * and logs out the user and invalidate the session
   */
  handleOnClose(): void {
    this.sessionService.decreaseTabCount();
    if (this.applicationClose && this.utilityService.strictCompare(this.sessionService.getTabCount, 0)) {
      this.commonService.clearStorage();
    }
  }
}
