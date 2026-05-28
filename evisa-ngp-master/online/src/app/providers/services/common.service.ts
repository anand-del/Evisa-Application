import * as jwt_decode from 'jwt-decode';
import { Injectable } from '@angular/core';
import * as countries from 'country-codes-list';
import { CoreBaseFormService } from '@vapnpm/vap-dynamic-form';
import { ROUTE_NAMES, Constants, ERRORS, STORAGE_KEYS, GEOLOCATION_API, PATHS } from '@models/constants';
import { OnChangeEvent, HttpMethods } from '@models/interfaces';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { MatDialog } from '@angular/material/dialog';
import { FormControl, AbstractControl } from '@angular/forms';
import { throwError, BehaviorSubject } from 'rxjs';
import { HttpService } from '@utilities/services/http.service';
import messages from '@providers/json/message.json';
import { SessionService } from '@providers/services/session.service';
import { UtilityService } from '@utilities/services/utility.service';
import { CoreSessionService, CoreDataShareService, CoreCommonService } from '@vapnpm/vap-dynamic-form';
import { TranslateService } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { NGXLogger } from 'ngx-logger';

@Injectable({
  providedIn: 'root'
})
export class CommonService {
  // Left Panel sync
  private updateLeftPanelSubject: any = new BehaviorSubject<any>({});
  updateLeftPanel$: any = this.updateLeftPanelSubject.asObservable();

  // Alert bar
  private showAlertBarSubject: any = new BehaviorSubject<any>({});
  showAlertBar$: any = this.showAlertBarSubject.asObservable();

  // Get current Applicants details
  private applicantSubject: any = new BehaviorSubject<any>({});
  primaryApplicantData$: any = this.applicantSubject.asObservable();

  private headerUpdateSubject: any = new BehaviorSubject<any>({});
  headerUpdate$: any = this.headerUpdateSubject.asObservable();
  isAirwaysUser: any;
  constructor(
    private http: HttpClient,
    private router: Router,
    private sessionService: SessionService,
    private httpService: HttpService,
    private translate: TranslateService,
    private ngxUiLoaderService: NgxUiLoaderService,
    private utilityService: UtilityService,
    public dialog: MatDialog,
    private coreSessionService: CoreSessionService,
    private coreDataShareService: CoreDataShareService,
    private coreCommonService: CoreCommonService,
    private logger: NGXLogger
  ) {}

  /**
   * Get fields without type
   * @param type - type
   * @param fields - fields
   */
  getFieldsWithoutType(type: string, fields: Array<object>): any {
    const newFields = fields.filter((f: any) => f['fields'][0]['fieldType'] !== type);
    return newFields;
  }

  /**
   * This method will remove error from form control
   * @param control - control details
   * @param errorName - error name
   */
  removeError(control: FormControl | AbstractControl, errorName: string): boolean {
    const err = control.errors; // get control errors
    if (err) {
      delete err[errorName];
    } // delete your own error
    if (err && !Object.keys(err).length) {
      // if no errors left
      control.setErrors(null); // set control errors to null making it VALID
    } else {
      control.setErrors(err);
    }
    return true;
  }

  /**
   * This function returns Observable<string> which yields ISD Code based on IP Address
   */
  async getISDCode(param): Promise<string> {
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

  // --------------------------------- Routes -------------------------------

  /**
   * This method will route user to dashboard
   */
  routeToDashboard(): void {
    this.router.navigate([this.sessionService.tenent, this.sessionService.appLanguageCode, ROUTE_NAMES.BASE_ROUTE, ROUTE_NAMES.DASHBOARD]);
  }

  /**
   * This method will route user to Payment confirmation
   */
  routeToPaymentConfirmation(): void {
    this.router.navigate([
      this.sessionService.tenent,
      this.sessionService.appLanguageCode,
      ROUTE_NAMES.BASE_ROUTE,
      ROUTE_NAMES.PAYMENT_CONFIRMATION
    ]);
  }

  // TODO: Change thgis. Get tenent and language from url or session.
  /**
   * This method will route user to login
   */
  routeToLogin(): void {
    try {
      if (this.sessionService.tenent) {
        if (sessionStorage.getItem('isAirwaysUser') === Constants.missionCustomer[this.sessionService.tenent]) {
          this.isAirwaysUser = sessionStorage.getItem('isAirwaysUser');
          this.router.navigate([this.sessionService.tenent, this.sessionService.appLanguageCode, ROUTE_NAMES.LOGIN], {
            queryParams: {
              site: this.isAirwaysUser
            }
          });
        } else {
          this.router.navigate([this.sessionService.tenent, this.sessionService.appLanguageCode, ROUTE_NAMES.LOGIN]);
        }
      } else {
        this.router.navigate(['/']);
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  // TODO: Change thgis. Get tenent and language from url or session.
  /**
   * This method will route user to not-found
   */
  routeToNotFound(): void {
    try {
      if (this.sessionService.tenent) {
        this.router.navigate([this.sessionService.tenent, this.sessionService.appLanguageCode, ROUTE_NAMES.NOT_FOUND]);
      } else {
        this.router.navigate(['/']);
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  // TODO: Change thgis. Get tenent and language from url or session.
  /**
   * This method will route user to on boarding
   */
  routeToOnBoarding(): void {
    try {
      if (this.sessionService.tenent) {
        this.router.navigate([this.sessionService.tenent, this.sessionService.appLanguageCode, ROUTE_NAMES.ON_BOARDING]);
      } else {
        this.router.navigate(['/']);
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will route user to track status
   */
  routeToTrackStatus(): void {
    try {
      this.router.navigate([this.sessionService.tenent, this.sessionService.appLanguageCode, ROUTE_NAMES.TRACK_STATUS]);
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will route user to module post logged in to the system using name
   * @param routeName - route name
   */
  routeToPostLoginModule(routeName: string): void {
    this.router.navigate([this.sessionService.tenent, this.sessionService.appLanguageCode, ROUTE_NAMES.BASE_ROUTE, routeName]);
  }

  /**
   * This method will route user to module post logged in to the system using index
   * @param index - route index
   */
  routeToPostLoginModuleByIndex(index: number): void {
    try {
      const modules: Array<any> = this.coreSessionService.getAllModulesSchema() || [];
      const requiredModule = index < modules.length ? modules[index] : null;
      if (requiredModule) {
        this.routeToPostLoginModule(requiredModule.routeUrl);
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * Clears the User Data
   */
  clearStorage(): void {
    this.sessionService.updateLoginStatus(false);
    this.sessionService.clearSession();
    this.sessionService.clearLocalStorage();
  }

  /**
   * This method will logout the user and route to login
   */
  async logoutAndRouteToLogin(): Promise<any> {
    try {
      if (!this.sessionService.loginStatus) {
        if (sessionStorage.getItem('isAirwaysUser') === Constants.missionCustomer[this.sessionService.tenent]) {
          this.isAirwaysUser = sessionStorage.getItem('isAirwaysUser');
        }
        this.clearStorage();
        sessionStorage.setItem('isAirwaysUser', this.isAirwaysUser);
        this.ngxUiLoaderService.stopAllLoader('loader');
        return this.routeToLogin();
      }
      await this.httpService
        .doPost(Constants.api.logout, {})
        .toPromise()
        .catch((err) => throwError(err));
      if (sessionStorage.getItem('isAirwaysUser') === Constants.missionCustomer[this.sessionService.tenent]) {
        this.isAirwaysUser = sessionStorage.getItem('isAirwaysUser');
      }
      this.clearStorage();
      this.ngxUiLoaderService.stopAllLoader('loader');
      sessionStorage.setItem('isAirwaysUser', this.isAirwaysUser);
      this.routeToLogin();
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will logout the user and route to not-found
   */
  async logoutAndRouteToNotFound(): Promise<any> {
    try {
      if (!this.sessionService.loginStatus) {
        this.clearStorage();
        this.ngxUiLoaderService.stopAllLoader('loader');
        return this.routeToNotFound();
      }
      await this.httpService
        .doPost(Constants.api.logout, {})
        .toPromise()
        .catch((err) => throwError(err));
      this.clearStorage();
      this.ngxUiLoaderService.stopAllLoader('loader');
      this.routeToNotFound();
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will redirect the user to specific screen
   * @param status - application status
   * @param applicantGroupAlphId - app group id
   * @param applicationAlphId - app id
   * @param visaCategoryId - visa category id
   * @param visaTypeId - visa type id
   * @param routeId - route id
   */
  redirect(status, applicantGroupAlphId, applicationAlphId, visaCategoryId, visaTypeId, routeId): void {
    const modulesData: Array<any> = this.coreSessionService.getAllModulesSchema() || [];
    for (const module of modulesData) {
      if (module.logicalName.toLowerCase() === status.toLowerCase()) {
        this.setSessionValues(applicantGroupAlphId, applicationAlphId, visaCategoryId, visaTypeId, routeId);
        this.routeToPostLoginModule(module.routeUrl);
        break;
      } else if (['summary', 'paymentinitiate'].indexOf(status.toLowerCase()) > -1) {
        this.setSessionValues(applicantGroupAlphId, applicationAlphId, visaCategoryId, visaTypeId, routeId);
        this.routeToPostLoginModule('review-and-payment');
        break;
      }
    }
  }

  /**
   * This method will set values to session storage
   * @param applicantGroupAlphId - app group id
   * @param applicationAlphId - app id
   * @param visaCategoryId - visa category id
   * @param visaTypeId - visa type id
   * @param routeId - route id
   */
  setSessionValues(applicantGroupAlphId, applicationAlphId, visaCategoryId, visaTypeId, routeId): void {
    this.sessionService.setApplicantAplhaId(applicationAlphId);
    this.sessionService.setApplicantGroupAplhaId(applicantGroupAlphId);
    this.sessionService.setCurrApplicantVisaCategory(visaCategoryId);
    this.sessionService.setCurrApplicantVisaType(visaTypeId);
    this.sessionService.setRouteId(routeId);
    this.sessionService.setStorageValue('temp_route_id', routeId);
  }

  /**
   * Activities related to post login
   * @param coreBaseFormService - core base service
   * @param response - response
   * @param loggedInFromModule - details
   */
  async postLoginActivity(coreBaseFormService: CoreBaseFormService, response: object, loggedInFromModule: any): Promise<boolean> {
    try {
      this.sessionService.updateTokenOnRegistration(response['userContext']?.token);
      const appSchema = await this.loadApplicationSchema(coreBaseFormService);

      const domainFiltered = await this.coreCommonService.moduleAccessibilityFilter(appSchema);
      this.sessionService.saveFullApplicationSchemaInBrowser(domainFiltered);
      // const visaTypeFiltered = await this.visaTypeAccessibilityFilter(domainFiltered);

      this.coreSessionService.saveApplicationSchemaInBrowser(domainFiltered);
      this.sessionService.updateLoginStatus(true);
      this.sessionService.increaseTabCount();
      this.sessionService.loggedInUsingEmail = false;
      this.sessionService.loggedInFromModule = loggedInFromModule;
      return true;
    } catch (error) {
      this.logger.error(error);
      throw new Error(error);
    }
  }

  /**
   * Load application schema
   * @param coreBaseFormService - base service
   */
  async loadApplicationSchema(coreBaseFormService: CoreBaseFormService): Promise<any> {
    // INFO: Commented below code for future reference: it fetches schema for BLR-LTU route
    // which is not required as of now, added module filtering if VAF form is being uploaded
    // if (
    //   localStorage.getItem(STORAGE_KEYS.residencyId) &&
    //   localStorage.getItem(STORAGE_KEYS.destinationId) &&
    //   this.utilityService.strictCompare(localStorage.getItem(STORAGE_KEYS.residencyId), Constants.BLR_RESIDENCY_ID) &&
    //   this.utilityService.strictCompare(localStorage.getItem(STORAGE_KEYS.destinationId), Constants.LTU_DESTINATION_ID)
    // ) {
    //   return this.getApplicationSchema();
    // } else {
    const appModulesSchema = await coreBaseFormService.getApplicationSchema().toPromise();
    if (!appModulesSchema || appModulesSchema.length === 0) {
      throw new Error(ERRORS.INVALID_RESPONSE);
    }
    return appModulesSchema;
    // }
  }

  /**
   * Get application schema for specific route
   */
  async getApplicationSchema(): Promise<Observable<any>> {
    const appModulesSchema = await this.httpService
      .doGet(
        Constants.api.postLoginSchema,
        new HttpParams()
          .set(Constants.residencyId, localStorage.getItem(STORAGE_KEYS.residencyId))
          .set(Constants.destinationId, localStorage.getItem(STORAGE_KEYS.destinationId))
      )
      .toPromise()
      .catch((err) => {
        this.logger.error(err);
        throw err;
      });
    return appModulesSchema;
    // return this.httpServiceHandler.doGet(Constants.schema.postLogin);
  }

  /**
   * Filters schema based on the filter name passed on the 'filter' key on schema base level
   * @param params - params containing mapping of selected value to bucket id
   * @param selectedValue - value selected by user
   */
  filterModulesOnSelectedValue(modules: Array<any>, applicationSchema: object, selectedValue: any): any {
    try {
      const filter = applicationSchema.hasOwnProperty('filter') ? applicationSchema['filter'] : undefined;
      const eligibilityCriteriaModule = modules.find((mod: any) => mod.logicalName === Constants.modules.ELIGIBILITY_CRITERIA);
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
      const onChangeEvent: Array<OnChangeEvent> = fieldSchema?.fields[0].onChangeEvent;
      const eventSchema = onChangeEvent.find((param: any) => param.functionName === 'filterModulesOnValue');
      const moduleBucketId = this.coreCommonService.getBucketIdFromValue(eventSchema.params, selectedValue);
      return moduleBucketId;
    } catch (error) {
      this.logger.error(error);
      throw error;
    }
  }

  /**
   * This method will show alert msgs
   * @param message - msg
   * @param isError - flag to check if msg is error msg or not
   */
  showAlertBar(message, isError): void {
    this.showAlertBarSubject.next({ message, isError });
  }

  /**
   * This method will call show alert msgs
   * @param response contain statusCode, status, isError
   */
  onResponsesAlertBar({ statusCode, status, isError, errors = null }): void {
    let errorMessage = '';
    if (errors && errors.length > 0 && errors[0]?.message?.displayError) {
      errorMessage = errors[0]?.message?.value;
    } else {
      errorMessage = this.transalte('commonSections.messages.apiErrorMessages.message1');
    }
    if (
      messages &&
      messages[statusCode] &&
      messages[statusCode][status] &&
      messages[statusCode][status][this.sessionService.appLanguageCode]
    ) {
      errorMessage = messages[statusCode][status][this.sessionService.appLanguageCode];
      const linkPath = `${[this.sessionService.tenent]}/${[this.sessionService.appLanguageCode]}/${messages[statusCode][status]?.link}`;
      const replaceChr = messages[statusCode][status].replaceChr;
      this.showAlertBarSubject.next({ message: errorMessage, isError, linkPath, replaceChr });
    } else {
      if (messages && messages[statusCode] && messages[statusCode][status]) {
        errorMessage = messages[statusCode][status]['en'];
        this.showAlertBarSubject.next({ message: errorMessage, isError });
      } else {
        this.showAlertBarSubject.next({ message: errorMessage, isError });
      }
    }
  }

  /**
   * This method will update the data to left panel
   * @param leftPanel - data
   */
  updateLeftPanel(leftPanel): void {
    this.updateLeftPanelSubject.next(leftPanel);
  }

  /**
   * This method will give the primary applicant details from leftpanel api call
   * @param applicant - applicant data
   */
  primaryApplicantDetails(applicant): void {
    this.applicantSubject.next(applicant);
  }

  /**
   * getter function to fetch image based on mission
   */
  get imagePath(): string {
    const path = String(PATHS.assets.images).replace('$TENENT', this.sessionService.tenent);
    return `/${path}/`;
  }

  /**
   * getter function to fetch global images
   */
  get globalImagePath(): any {
    return Constants.ASSETS_PATH.globalImages;
  }

  /**
   * This method will decode the token details
   * @param token - token
   */
  getDecodedAccessToken(token: string): any {
    let tokenData;
    try {
      tokenData = jwt_decode(token);
      return tokenData;
    } catch (error) {
      this.logger.error(error);
      return null;
    }
  }

  /**
   * This method will handle error related to loader
   * @param error - error
   */
  handleErrorCloseLoader(error): void {
    throw error;
  }

  /**
   * This method is used to construct the URL before login
   * @param route - The route to be appended
   */
  constructURLBeforeLogin(route): string {
    return `${this.sessionService.tenent}/${this.sessionService.appLanguageCode}/${route}`;
  }

  /**
   * This method is used to construct the URL before login
   * @param route - The route to be appended
   */
  constructURLPostLogin(route): string {
    return `${this.sessionService.tenent}/${this.sessionService.appLanguageCode}/${ROUTE_NAMES.BASE_ROUTE}/${route}`;
  }

  /**
   * This method is used for translation
   * @param msg - The msg to be translated
   */
  transalte(msg): string {
    let val = '';
    this.translate.get(msg).subscribe((text: string) => {
      val = text;
    });
    return val;
  }

  /**
   * Get the static URL
   */
  getStaticUrl(): string {
    return this.sessionService.getStorageValue(STORAGE_KEYS.staticBaseUrl);
  }

  /**
   * This method will give the allow copy flag status for particular module
   * @param moduleName - params
   */
  async getAllowCopyStatus(moduleName: string): Promise<void> {
    const data = await this.httpService
      .doGet(`${Constants.api.getAllowCopyFlag}/${moduleName}`)
      .toPromise()
      .catch((err) => this.logger.error(err));

    let flag = null;
    if (Object.keys(data).length) {
      flag = parseInt(data.keyValue, 10) ? true : false;
    }

    if (this.utilityService.strictCompare(moduleName, Constants.GET_PRODUCT_CONFIG_FLAG.allowCopyTravel)) {
      this.sessionService.setStorageValue(Constants.GET_PRODUCT_CONFIG_FLAG.allowCopyTravel, flag);
    }

    if (this.utilityService.strictCompare(moduleName, Constants.GET_PRODUCT_CONFIG_FLAG.allowCopyAccommodation)) {
      this.sessionService.setStorageValue(Constants.GET_PRODUCT_CONFIG_FLAG.allowCopyAccommodation, flag);
    }

    if (this.utilityService.strictCompare(moduleName, Constants.GET_PRODUCT_CONFIG_FLAG.allowEvisaFormDownload)) {
      this.sessionService.setStorageValue(Constants.GET_PRODUCT_CONFIG_FLAG.allowEvisaFormDownload, flag);
    }

    if (this.utilityService.strictCompare(moduleName, Constants.GET_PRODUCT_CONFIG_FLAG.allowVafFormDownload)) {
      this.sessionService.setStorageValue(Constants.GET_PRODUCT_CONFIG_FLAG.allowVafFormDownload, flag);
    }

    if (this.utilityService.strictCompare(moduleName, Constants.GET_PRODUCT_CONFIG_FLAG.showDeleteButtonSubmittedApplication)) {
      this.sessionService.setStorageValue(Constants.GET_PRODUCT_CONFIG_FLAG.showDeleteButtonSubmittedApplication, flag);
    }
  }

  /**
   * filters schema based on criteria selected in Eligibility-Criteria module
   * @param appSchema - app schema
   * @param moduleBucketId - bucklet id
   * @param selectedValue - value selected by user
   */
  visaTypeAccessibilityFilter(appSchema: object, moduleBucketId: string, selectedValue?: number): Promise<any> {
    try {
      const schemaCopy = JSON.parse(JSON.stringify(appSchema));
      const modules: Array<any> = schemaCopy.modules;
      let bucket = [];
      if (Constants.MODULE_BUCKET.hasOwnProperty(moduleBucketId)) {
        bucket = Constants.MODULE_BUCKET[moduleBucketId];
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
   * This method will save the current modules data as draft in the system
   */
  async autoSave(): Promise<void> {
    try {
      if (Constants.SAVE_DRAFT_EXCLUDE_ROUTE.some((r: any) => this.router.url.indexOf(r) > -1)) {
        return;
      }
      const formData = this.coreDataShareService.formDataWithModuleName;
      const applicationStatus = await this.getApplicationStatus();
      let keys = null;
      if (formData) {
        keys = Object.keys(formData);
      } else {
        return;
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
      const draftData = {
        [keys]: formData[keys].getRawValue()
      };
      if (
        formData &&
        keys &&
        formData.hasOwnProperty(keys[0]) &&
        this.utilityService.strictCompare(applicationStatus?.statusName, keys[0]) &&
        validFlag
      ) {
        const data = await this.httpService
          .doPost(Constants.api.saveAsDraft, draftData)
          .toPromise()
          .catch((err) => {
            this.logger.error(err);
            throw err;
          });
        const alphId = this.sessionService.applicantAplhaId === 'null' ? null : this.sessionService.applicantAplhaId;
        this.updateLeftPanel({ applicationAlphId: alphId });
      }
    } catch (error) {
      this.logger.error(`Error Status: ${error.status}\nMessage: ${error.message}`);
    }
  }
  /**
   * This method will get the application status
   */
  async getApplicationStatus(): Promise<any> {
    const appGrpId = this.sessionService.applicantGroupAplhaId === 'null' ? null : this.sessionService.applicantGroupAplhaId;
    const appId = this.sessionService.applicantAplhaId === 'null' ? null : this.sessionService.applicantAplhaId;
    if (appGrpId && appId) {
      const params = {
        applicantGroupAlphId: appGrpId,
        applicationAlphId: appId
      };
      const data = await this.httpService.doCheck(Constants.api.applicantStatus, HttpMethods.Get, params).toPromise();
      return data;
    }
  }

  /**
   * This method will get the header update data
   * @param url -
   */
  updateHeaderOnDocUpdate(url: string): void {
    this.headerUpdateSubject.next(url);
  }

  /**
   * this method will check the current module with status
   * @param currentModule - current module name
   */
  checkCurrentModuleWithStatus(currentModule): boolean {
    if (this.sessionService.applicationStatus && currentModule) {
      return !this.utilityService.strictCompare(this.sessionService.applicationStatus.toLowerCase(), currentModule.toLowerCase());
    } else {
      return false;
    }
  }

  /**
   * This method will route user to airline tracking
   */
  routeToAirlineTracking(): void {
    try {
      this.router.navigate([this.sessionService.tenent, this.sessionService.appLanguageCode, ROUTE_NAMES.AIRLINES_TRACKING]);
    } catch (error) {
      this.logger.error(error);
    }
  }

    /**
   * Get the Language Code
   */
    getLanguageCode(): string {
      return this.getStaticUrl() ;
    }

    getLanguageCodesym(): string {
      return this.sessionService.appLanguageCode;;
    }
  
}
