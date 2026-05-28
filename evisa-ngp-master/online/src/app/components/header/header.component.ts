import { Component, OnInit } from '@angular/core';
import { NavigationEnd } from '@angular/router';
import { throwError } from 'rxjs';
import { distinctUntilChanged, filter } from 'rxjs/operators';
import { ROUTE_NAMES, ERRORS, Constants } from '@models/constants';
import { BaseNonDynamicComponent } from '@components/base-non-dynamic/base-non-dynamic.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { CommonService } from '@providers/services/common.service';
import { CommonDialogBoxComponent } from '@components/common-dialog-box/common-dialog-box.component';
import { CoreDataShareService } from '@vapnpm/vap-dynamic-form';
import { Languages } from '@models/interfaces';
import { ApplnStatus, Module } from '@models/common';

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'header',
  templateUrl: './header.component.html'
})
export class HeaderComponent extends BaseNonDynamicComponent implements OnInit {
  userContext: object;
  loggedinUserId: any;
  showAlert: boolean;
  isUserLoggedIn: boolean;
  headerData: Array<Module> = [];
  activeFieldIdx: number;
  sendMessage: object = {};
  isDraftVisible: boolean;
  navToModule: Module;
  applicationStatus: ApplnStatus;
  currentModule: string;
  missionLanguages: Array<Languages> = [];
  currentLanguage: string;

  constructor(public dialog: MatDialog, public commonService: CommonService, private coreDataShareService: CoreDataShareService) {
    super();
    this.isDraftVisible = false;
    this.isUserLoggedIn = false;
    this.showAlert = false;
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.activeFieldIdx = 0;
    this.registerLoginEvent();
    this.trackCurrentModule();
    this.handleAlertBar();
    this.subscribeNavigationEnd();
    this.subscribeHeaderUpdate();
    this.setLanguageDropdown();
    this.onPageLoad();
  }

  /**
   * This method will verify and then navigate user to specific module
   * @param indexOfModule - module index
   */
  async checkAndNavigateToModule(indexOfModule: number): Promise<void> {
    try {
      const appId = this.utilityService.strictCompare(this.sessionService.applicantAplhaId, 'null')
        ? null
        : this.sessionService.applicantAplhaId;
      if (!appId) {
        return;
      }

      this.applicationStatus = await this.commonService.getApplicationStatus();
      if (indexOfModule <= Number(this.applicationStatus.flowSequence)) {
        this.activeFieldIdx = indexOfModule;
        this.navToModule = this.headerData.find((mod: Module) =>
          this.utilityService.strictCompare(Number(mod.displayPosition), indexOfModule)
        );
        await this.commonService.autoSave();
        this.commonService.routeToPostLoginModule(this.navToModule.routeUrl);
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will check if the login is successful or not
   * If yes,it will fetch the module shema and set user logged in status
   * @param status - login status
   */
  private async onSuccessfulLogin(status: boolean = false): Promise<void> {
    try {
      this.loadNavbar();
      this.registerSchemaChange();
      this.isUserLoggedIn = typeof status !== 'boolean' ? Boolean(JSON.parse(status)) : Boolean(status);
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will load navbar data
   */
  private loadNavbar(): void {
    try {
      const headerList = this.extractHeaderData(this.coreSessionService.getAllModulesSchema());
      if (!headerList) {
        this.sessionService.updateLoginStatus(false);
      }
      this.headerData = headerList;
    } catch (error) {
      this.logger.error(error);
      throw error;
    }
  }

  /**
   * This method will register schema-changes
   */
  private registerSchemaChange(): void {
    this.subs.sink = this.coreSessionService.appSchema$.subscribe(() => {
      this.loadNavbar();
    });
  }

  /**
   * This method will extract the schema and manage header labels
   * @param schema - schema data
   */
  private extractHeaderData(schema: Array<any> = []): any {
    const headers = schema
      .map((val: any) =>
        Object({
          displayName: val.displayName,
          routeUrl: val.routeUrl,
          logicalName: val.logicalName,
          displayPosition: val.displayPosition
        })
      )
      .sort((p1, p2) => (p1.displayPosition < p2.displayPosition ? p1 : p2));
    return headers;
  }

  /**
   * This method will logout the user from application
   */
  logout(): void {
    this.commonService.logoutAndRouteToLogin();
  }

  /**
   * This method will check if the user is logged in or not
   */
  private registerLoginEvent(): void {
    this.subs.sink = this.sessionService.isLoggedIn.subscribe((val: boolean) => {
      const finalVal = typeof val !== 'boolean' ? Boolean(JSON.parse(val)) : Boolean(val);
      finalVal ? this.onSuccessfulLogin(finalVal) : (this.isUserLoggedIn = false);
    });
  }

  /**
   * getter function to show/hide 'Save as Draft' button
   */
  get viewButton(): boolean {
    try {
      return (
        this.isDraftVisible &&
        !this.isDashboard &&
        this.utilityService.strictCompare(this.router.url.indexOf(ROUTE_NAMES.REVIEW_AND_PAY), -1) &&
        this.utilityService.strictCompare(this.router.url.indexOf(ROUTE_NAMES.DOCUMENT_UPLOAD), -1) &&
        this.utilityService.strictCompare(this.router.url.indexOf(ROUTE_NAMES.PAYMENT_GATEWAY), -1) &&
        this.utilityService.strictCompare(this.router.url.indexOf(ROUTE_NAMES.PAYMENT_CONFIRMATION), -1)
      );
    } catch (error) {
      this.logger.error(error);
      return false;
    }
  }

  /**
   * This method will track the current module
   */
  private trackCurrentModule(): void {
    this.subs.sink = this.coreSessionService.currentModule$.pipe(distinctUntilChanged()).subscribe((value: any) => {
      this.isDraftVisible = false;
      this.activeFieldIdx = 0;
      if (!value || !value.hasOwnProperty('displayPosition')) {
        return;
      }
      this.currentModule = value?.logicalName;
      const exceptionList = Constants.SAVE_AS_DRAFT_EXCEPTION_LIST;
      this.isDraftVisible = this.utilityService.strictCompare(exceptionList.indexOf(value.logicalName), -1);
    });
  }
  /**
   * This method will show alert bar if any message need to be displayed
   */
  private handleAlertBar(): void {
    this.sendMessage = null;
    this.subs.sink = this.commonService.showAlertBar$.subscribe((alertInfo: object) => {
      this.sendMessage = alertInfo;
    });
  }

  /**
   * This method will set the active fields
   * @param idx -id
   */
  private setActiveFieldIdx(idx: number): void {
    this.activeFieldIdx = idx;
  }

  /**
   * This method will route the user to dashboard
   */
  async routeToDashboard(): Promise<void> {
    if (!this.isUserLoggedIn) {
      this.sessionService.clearSession();
      this.commonService.routeToLogin();
    } else {
      await this.commonService.autoSave();
      this.commonService.setSessionValues(null, null, null, null, null);
      this.sessionService.applicationStatus = null;
      this.setActiveFieldIdx(0);
      this.commonService.routeToDashboard();
    }
  }

  /**
   * getter function to show/hide the header navigation bar
   */
  get viewHeader(): boolean {
    try {
      return this.isUserLoggedIn &&
        this.headerData &&
        !this.isDashboard &&
        this.headerData.length > 0 &&
        this.utilityService.strictCompare(Constants.NAVBAR_EXCEPTION_LIST.indexOf(this.router.url), -1)
        ? true
        : false;
    } catch (error) {
      this.logger.error(error);
      return false;
    }
  }

  /**
   * getter function to check if the current page is matching with any one the below mentioned screens
   */
  get isDashboard(): boolean {
    try {
      return (
        this.router.url.indexOf(ROUTE_NAMES.DASHBOARD) > -1 ||
        this.router.url.indexOf(ROUTE_NAMES.ADDITIONAL_DOCUMENT) > -1 ||
        this.router.url.indexOf(ROUTE_NAMES.PAYMENT_CONFIRMATION) > -1 ||
        this.router.url.indexOf(ROUTE_NAMES.REVIEW_APPLICATION) > -1 ||
        this.router.url.indexOf(ROUTE_NAMES.ADD_APPLICANT) > -1 ||
        this.router.url.indexOf(ROUTE_NAMES.TRACK_STATUS) > -1 ||
        this.router.url.indexOf(ROUTE_NAMES.PAYMENT_GATEWAY) > -1 ||
        this.router.url.indexOf(ROUTE_NAMES.LOGIN) > -1 ||
        this.router.url.indexOf(ROUTE_NAMES.ON_BOARDING) > -1
      );
    } catch (error) {
      this.logger.error(ERRORS.INVALID_URL, error);
    }
  }

  // -------------------------------- Supporting functions ------------------

  /**
   * This method will subscribe the route navigation end
   */
  private subscribeNavigationEnd(): void {
    try {
      this.subs.sink = this.router.events
        .pipe(
          filter((e: any) => e instanceof NavigationEnd),
          distinctUntilChanged()
        )
        .subscribe((e: NavigationEnd) => this.handleTitleHighlight(e.url));
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will subscribe the route navigation end
   */
  private subscribeHeaderUpdate(): void {
    try {
      this.subs.sink = this.commonService.headerUpdate$.subscribe((url: string) => {
        this.handleTitleHighlight(url);
      });
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will highlight the title of header navigation in case of current header
   * @param url - url of module
   */
  private async handleTitleHighlight(url: string): Promise<any> {
    try {
      const exceptionList = Constants.NAVBAR_EXCEPTION_LIST;
      const isNavBarVisible =
        this.utilityService.strictCompare(exceptionList.indexOf(url.split('/').pop()), -1) && !!this.sessionService.loginStatus;
      if (!isNavBarVisible) {
        return;
      }
      this.applicationStatus = await this.commonService.getApplicationStatus();
      if (this.applicationStatus.hasOwnProperty('flowSequence')) {
        this.sessionService.applicationStatus = this.applicationStatus.statusName;
        this.setActiveFieldIdx(this.applicationStatus.flowSequence);
      }
      return;
    } catch (error) {
      throwError(error);
    }
  }

  /**
   * This method will save the current modules data as draft in the system
   */
  async saveApplicationAsDraft(): Promise<void> {
    try {
      const formData = this.coreDataShareService.formDataWithModuleName;
      let keys = null;
      if (formData) {
        keys = Object.keys(formData);
      }
      let validFlag = true;
      Object.keys(formData[keys].controls).forEach((ctrl: any) => {
        if (formData[keys].controls[ctrl].errors && formData[keys].controls[ctrl].errors.hasOwnProperty('required')) {
          formData[keys].controls[ctrl].setErrors(null);
        }

        if (
          (this.utilityService.strictCompare(formData[keys].controls[ctrl].valid, false) &&
            !this.utilityService.strictCompare(formData[keys].controls[ctrl].status, 'DISABLED')) ||
          formData[keys].controls[ctrl].value === ''
        ) {
          validFlag = false;
        }
      });
      if (formData[keys].pristine) {
        validFlag = false;
      }

      const draftData = {
        [keys]: formData[keys].getRawValue()
      };

      if (
        formData &&
        keys &&
        formData.hasOwnProperty(keys[0]) &&
        this.utilityService.strictCompare(this.applicationStatus?.statusName, keys[0]) &&
        validFlag
      ) {
        const data = await this.httpService
          .doPost(Constants.api.saveAsDraft, draftData)
          .toPromise()
          .catch((err) => {
            this.logger.error(err);
            throw err;
          });
        const alphId = this.utilityService.strictCompare(this.sessionService.applicantAplhaId, 'null')
          ? null
          : this.sessionService.applicantAplhaId;
        this.commonService.updateLeftPanel({ applicationAlphId: alphId });
        this.sendMessage = {
          message: data?.message,
          isError: false
        };
      } else {
        const dialogConfig = new MatDialogConfig();
        dialogConfig.data = {
          dialogDisplay: 'small',
          closeButton: true,
          body: 'commonSections.messages.infoMessages.message2',
          translateBody: true,
          rightButton: 'commonSections.buttons.button24',
          translateRightButton: true
        };
        this.dialog.open(CommonDialogBoxComponent, dialogConfig);
      }
    } catch (error) {
      this.logger.error(`Error Status: ${error.status}\nMessage: ${error.message}`);
    }
  }

  /**
   * getter function to shoe/hide the header navigation bar
   */
  get showDropDown(): boolean {
    try {
      return this.sessionService.loginStatus && !Constants.DROP_DOWN_EXCLUDE_ROUTE.some((r: any) => this.router.url.indexOf(r) >= 0);
    } catch (error) {
      this.logger.error(error);
      return false;
    }
  }

  /**
   * This function is sued to route to the static web page
   */
  routeToStaticWebsite(): void {
    if (!this.sessionService.loginStatus) {
      let url;
      if(this.sessionService.tenent == Constants.mission.QAT){
        url = "https://www.jusour.qa/";
      }else{
        url = this.commonService.getStaticUrl();
      }
      if (url) {
        window.open(url, '_self');
      }
    }
  }

  /**
   * getter function to generate the logo link
   */
  get getLogoLink(): any {
    try {
      if (this.router.url !== '/') {
        return this.getImagePath + 'header-logo.png';
      } else {
        return this.getGlobalImagePath + '/qatar_logo.jpg';
      }
    } catch (error) {
      this.logger.error(error);
      return false;
    }
  }

  /**
   * this method will set the dropdown values for language on header section
   */
  setLanguageDropdown(): void {
    this.subs.sink = this.dataShareService.missionLanguages.subscribe((data: any) => {
      if (data) {
        const languageData = JSON.parse(data);
        this.missionLanguages = languageData?.allLanguageData;
        const filtered = languageData?.allLanguageData.filter((allLang: Languages) => {
          return this.utilityService.strictCompare(allLang?.languageCode, languageData?.currentLanguage);
        });
        this.currentLanguage = filtered[0]['description'];
      }
    });
  }

  /**
   * This method will navigate to respective language site url with selected language
   * @param languageCode languagecode is in ISO format
   */
  languageSelection(languageCode: string): void {
    if(languageCode == 'ae'){
      const element = document.querySelector("body");
      element.classList.remove("changeAlignmentLeft");
      element.classList.add("changeAlignmentRight");
    }else {
      const element = document.querySelector("body");
      element.classList.remove("changeAlignmentRight");
      element.classList.add("changeAlignmentLeft");
    }
    const url = '/' + this.sessionService.tenent + '/' + languageCode + '/' + this.router.url.split('/')[3].toLowerCase();
    this.router.navigateByUrl(url);
  }

  onPageLoad(): void{
    let languageCode = localStorage.getItem('app_language_code')
    if(languageCode == 'ae'){
      const element = document.querySelector("body");
      element.classList.remove("changeAlignmentLeft");
      element.classList.add("changeAlignmentRight");
    }else {
      const element = document.querySelector("body");
      element.classList.remove("changeAlignmentRight");
      element.classList.add("changeAlignmentLeft");
    }
  }
}
