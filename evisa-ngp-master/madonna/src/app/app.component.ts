import { Component, HostListener, ElementRef, ChangeDetectorRef, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Router, NavigationEnd } from '@angular/router';
import { UtilityService } from '@shared-utility/services/utility.service';
import { AppConstants, Mission, ROUTE_NAMES } from '@shared-models/constants';
import { environment } from '@environments/environment';
import { EventTargetInterruptSource, Idle } from '@ng-idle/core';
import { Keepalive } from '@ng-idle/keepalive';
import { DatashareService } from '@services/datashare.service';
import { MasterService } from '@services/master.service';
import { MatDialogConfig, MatDialog } from '@angular/material/dialog';
import { SessionManagementComponent } from '@shared-component/session-management/session-management.component';
import { filter } from 'rxjs/operators';
import { Languages } from '@shared-models/common';
import { Title } from '@angular/platform-browser';
import { ApplicationLevelCommonServices } from '@services/applicationlevelcommon.service';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
import { NGXLogger } from 'ngx-logger';
import 'moment-timezone';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html'
})
export class AppComponent extends UnsubscribeOnDestroyAdapter implements OnInit {
  languageApi: string;
  currentState: string;
  count = 0;

  constructor(
    public translate: TranslateService,
    private router: Router,
    private utilityService: UtilityService,
    private idle: Idle,
    private keepAlive: Keepalive,
    private element: ElementRef,
    private changeRef: ChangeDetectorRef,
    private dataService: DatashareService,
    private masterService: MasterService,
    private dialog: MatDialog,
    private titleService: Title,
    private commonService: ApplicationLevelCommonServices,
    private logger: NGXLogger
  ) {
    super();
    if (
      this.utilityService.getStorageData(AppConstants.sessionStorageKeys.languageCode) &&
      this.utilityService.getStorageData(AppConstants.sessionStorageKeys.mission)
    ) {
      this.loadTranslation(
        this.utilityService.getStorageData(AppConstants.sessionStorageKeys.languageCode),
        this.utilityService.getStorageData(AppConstants.sessionStorageKeys.mission)
      );
    } else {
      translate.use(AppConstants.DEFAULT_LANGUAGE);
    }
    this.handleAppLoad();
    this.registerLoginEvent();
    this.languageApi = AppConstants.CACHABLE_URL.languageWithoutToken;
  }

  /**
   * Initialize the component
   */
  ngOnInit() {
    this.titleService.setTitle(environment.pageTitle);
  }

  /**
   * Initialize the app
   * subscribe and filter to route NavigationEnd
   * currentState of url is set in varibale
   * check if mission and language are valid else redirect to LOGOUT_URL
   * if valid language set translation language for app
   */
  private handleAppLoad() {
    try {
      this.subs.sink = this.router.events
        .pipe(filter((event) => event instanceof NavigationEnd))
        .subscribe(async (event: NavigationEnd) => {
          this.currentState = this.router.url;
          this.dataService.currentUrl.next(event.urlAfterRedirects);
          const mission: string = this.utilityService.extractDataFromURL(this.router.url, Mission, 1);
          if (!mission) {
            this.router.navigate(['/' + ROUTE_NAMES.ERROR]);
            return;
          }
          // INFO: Initialized language default values as fallback
          this.utilityService.setStorageData(AppConstants.sessionStorageKeys.languageCode, environment.defaultLang);
          this.loadTranslation(this.utilityService.getStorageData(AppConstants.sessionStorageKeys.languageCode), mission);

          AppConstants.CACHABLE_URL.languageWithoutToken = this.languageApi + '?client=' + mission;
          let languages: Languages;
          const requestData = { client: mission };
          await this.masterService.getMasters(AppConstants.API_URL.languageWithoutToken, requestData).then(
            (data: Languages) => {
              languages = data;
            },
            (error) => {
              throw new Error(error);
            }
          );
          const languageCode = this.utilityService.extractDataFromURL(this.router.url, null, 2);
          const languageValidity = await this.utilityService.checkValidLanguageCode(languages, languageCode);
          const langObj = JSON.stringify({
            allMissionLang: languages,
            currentLanguage: languageCode,
            currentMission: mission
          });
          this.dataService.missionLanguage.next(langObj);
          if (!mission || !languageCode || !languageValidity) {
            if (!languageValidity) {
              // if it fail language validity redirect to default language for mission
              const url = '/' + mission + '/' + AppConstants.DEFAULT_LANGUAGE + '/' + ROUTE_NAMES.LOGIN;
              this.router.navigateByUrl(url);
              return;
            }
            window.location.href = AppConstants.LOGOUT_URL;
          } else {
            this.loadTranslation(languageCode, mission);
            this.utilityService.setStorageData(AppConstants.sessionStorageKeys.mission, mission);
            this.utilityService.setStorageData(AppConstants.sessionStorageKeys.languageCode, languageCode);
          }
        });
    } catch (err) {
      this.logger.error(err);
    }
  }

  /** Session Management starts here */
  sessionStarts() {
    this.idle.setIdle(environment.sessionTime);
    // sets a timeout period of 5 minutes.
    const x = 'keydown DOMMouseScroll mousewheel mousedown touchstart touchmove scroll';
    // sets the interrupts like Keydown, scroll, mouse wheel, mouse down, and etc
    this.idle.setInterrupts([new EventTargetInterruptSource(this.element.nativeElement, x)]);

    this.idle.onIdleStart.subscribe(() => {
      this.count++;
      if (this.utilityService.compareValues(this.count, 1) && this.utilityService.getStorageData(AppConstants.localStorageKeys.token)) {
        this.openProgressForm();
      }
    });

    // sets the ping interval to 15 seconds
    this.keepAlive.interval(15);
    this.reset();
  }

  /** This method will reset the session */
  reset() {
    this.idle.watch();
  }

  /**
   * Decorator that declares a DOM event to listen for, and provides a handler method to run when that event occurs.
   */
  @HostListener('window:mousemove') refreshUserState() {
    if (!this.idle.isIdling()) {
      this.reset();
    }
  }

  /**
   * logout user on close the browser window
   */
  @HostListener('window:pagehide')
  @HostListener('window:onbeforeunload')
  clearLocalStorage() {
    this.masterService.logout();
  }

  /** This method will open and close the customized popup model */
  openProgressForm() {
    const dialogConfig = new MatDialogConfig();
    const dialogRef = this.dialog.open(SessionManagementComponent, dialogConfig);
    dialogRef.afterClosed().subscribe(
      (res: boolean) => {
        if (!!res) {
          if (this.utilityService.compareValues(res, true)) {
            this.count = 0;
            this.reset();
            this.changeRef.markForCheck();
          } else {
            this.count = 0;
            this.idle.stop();
            this.idle.ngOnDestroy();
            this.changeRef.markForCheck();
            this.masterService.logout();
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
        this.masterService.logout();
      }
    );
  }

  /**
   * this method start session for ngidle
   */
  private registerLoginEvent() {
    this.subs.sink = this.dataService.isLoggedIn.subscribe((status: boolean = false) => {
      const isUserLoggedIn = typeof status !== 'boolean' ? Boolean(JSON.parse(status)) : Boolean(status);
      if (isUserLoggedIn) {
        this.sessionStarts();
      }
    });
  }
  /**
   * load language translation file
   * @param language -language
   * @param mission -mission
   */
  private async loadTranslation(language: string, mission) {
    try {
      const translation = await this.getTranslationData(`${mission}/${language}` + AppConstants.jsonFileExtension);
      this.setTranslation(language, translation);
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * Get translation data from assets
   * @param fileName -file name
   */
  private async getTranslationData(fileName): Promise<any> {
    try {
      const data = await import('src/assets/i18n/' + fileName);
      return data.default;
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * Set language translation
   * @param lang -language
   * @param data -data
   */
  private setTranslation(lang: string, data: object) {
    try {
      this.translate.setTranslation(lang, data);
      this.translate.use(lang);
      const title = this.commonService.transalte('header.pageDetails.pageTitle1');
      this.titleService.setTitle(title);
    } catch (error) {
      this.logger.error(error);
    }
  }
}
