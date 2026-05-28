import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Title } from '@angular/platform-browser';
import { ERRORS, STORAGE_KEYS, Constants } from '@models/constants';
import { UtilityService } from '@utilities/services/utility.service';
import { NGXLogger } from 'ngx-logger';
import { AppointmentDetails } from '@models/interfaces';

@Injectable({
  providedIn: 'root'
})
export class SessionService {
  // TODO: Save data to localstorage as well
  private APP_SCHEMA = 'appSchema';
  private FULL_APP_SCHEMA = 'fullAppSchema';
  private LOGIN_STATUS = 'loginStatus';
  private CURR_APP_VISA_CAT = 'curr_appl_visa_cat';
  private CURR_APP_VISA_TYPE = 'curr_appl_visa_type';
  private REGISTERED_USER_TOKEN = 'user_token';
  private loggedInStatus: any = new BehaviorSubject<any>(false);
  private hideAddApplicantObservable: any = new BehaviorSubject<any>(true);
  private isPrimaryApplication: any = new BehaviorSubject<any>(true);
  private isDeletedSubscriber: any = new BehaviorSubject<any>(false);
  // private currApplicantVisaTypeObservable = new BehaviorSubject<any>('');
  private APP_LANGUAGE_CODE = 'app_language_code';
  private APP_CULTURE_CODE = 'app_culture_code';
  private TENENT = 'tenent';
  private DOCUMENT_IDENTIFIER = 'document_identifier';
  private STATE_ID = 'state_Id';
  private ROUTE_ID = 'route_id';
  private APPLICANT_APLHA_ID = 'applicant_alpha_id';
  private APPLICANT_GRP_APLHA_ID = 'applicant_grp_alpha_id';
  private LOGGED_IN_USING_EMAIL = 'logged_in_using_email';
  private LOGGED_IN_FROM_MODULE = 'logged_in_from_module';
  private APPLICATION_STATUS = 'application_status';
  private CURRENCY_CODE = 'currency_code';
  private TAB_COUNT = 'active_tab_count';
  private APPLICATION_SERVICE = 'application_services';
  private APPLICATION_DETAILS = 'application_details';
  private APPOINTMENT_DETAILS = 'apt_dtls';
  private LATEST_SLOT = 'lst_slot';

  isLoggedIn = this.loggedInStatus.asObservable();
  hideaddApplicantBtn = this.hideAddApplicantObservable.asObservable();
  isPrimaryFlag = this.isPrimaryApplication.asObservable();
  // currApplicantVisaType$ = this.currApplicantVisaTypeObservable.asObservable();
  isDeleted = this.isDeletedSubscriber.asObservable();
  private loginFlagObservable = new BehaviorSubject<any>(false);
  loginFlag = this.loginFlagObservable.asObservable();

  constructor(private titleService: Title, private utilityService: UtilityService, private logger: NGXLogger) {
    const loginStatus: boolean = this.loggedInStatus.value || localStorage.getItem(this.LOGIN_STATUS);
    const currentApplicantVisaCat = this.currentApplicantVisaCat;
    this.updateLoginStatus(loginStatus);
    // this.updateLoginStatus(currApplicantVisaType);
    this.setCurrApplicantVisaCategory(currentApplicantVisaCat);
  }

  /**
   * Get value from session storage
   * @param key - key
   */
  getValue(key: string, isMandatory: boolean = true): any {
    try {
      const value: any = sessionStorage.getItem(key) || localStorage.getItem(key);
      if (value && value !== 'null') {
        if (
          this.utilityService.strictCompare(key, STORAGE_KEYS.countryCode) ||
          this.utilityService.strictCompare(key, STORAGE_KEYS.primaryGroupMFAKey)
        ) {
          return value;
        }
        return isNaN(value) ? value : Number(value);
      } else if (isMandatory) {
        throw new Error(`${ERRORS.KEY_NOT_FOUND_IN_STORAGE}: ${key}`);
      } else {
        return null;
      }
    } catch (error) {
      this.logger.error(error);
      throw error;
    }
  }

  // setValue(key: string, value: any) { sessionStorage.setItem(key, value); }

  /**
   * This method will clear the session storage
   */
  clearSession(): void {
    sessionStorage.clear();
  }

  /**
   * This method will clear some of the keys from localstorage
   */
  clearLocalStorage(): void {
    localStorage.removeItem(STORAGE_KEYS.primaryEmailId);
    localStorage.removeItem(STORAGE_KEYS.primaryCountryCode);
    localStorage.removeItem(STORAGE_KEYS.primaryMobileNumber);
    localStorage.removeItem(STORAGE_KEYS.primaryNationalityId);
    localStorage.removeItem(STORAGE_KEYS.emailId);
    localStorage.removeItem(STORAGE_KEYS.countryCode);
    localStorage.removeItem(STORAGE_KEYS.mobileNumber);
    localStorage.removeItem(STORAGE_KEYS.nationalityId);
    localStorage.removeItem(STORAGE_KEYS.primaryVisaCatg);
    localStorage.removeItem(STORAGE_KEYS.primaryVisaType);
    localStorage.removeItem(this.REGISTERED_USER_TOKEN);
    localStorage.removeItem(this.APP_SCHEMA);
    localStorage.removeItem(STORAGE_KEYS.primaryGroupMFAKey);
    localStorage.removeItem(STORAGE_KEYS.residencyCode);
    localStorage.removeItem(STORAGE_KEYS.destinationCode);
    localStorage.removeItem(STORAGE_KEYS.routeName);
    // localStorage.removeItem(Constants.GET_PRODUCT_CONFIG_FLAG.internalLoginMechanism);
    localStorage.removeItem(Constants.GET_PRODUCT_CONFIG_FLAG.allowCopyTravel);
    localStorage.removeItem(Constants.GET_PRODUCT_CONFIG_FLAG.allowCopyAccommodation);
    localStorage.removeItem(Constants.GET_PRODUCT_CONFIG_FLAG.allowEvisaFormDownload);
    localStorage.removeItem(Constants.GET_PRODUCT_CONFIG_FLAG.allowVafFormDownload);
    localStorage.removeItem(Constants.GET_PRODUCT_CONFIG_FLAG.showDeleteButtonSubmittedApplication);
    localStorage.removeItem(Constants.OTPFLAG);
    localStorage.removeItem(this.TAB_COUNT);
  }

  /**
   * This method will set title
   * @param newTitle - new value
   */
  public setTitle(newTitle: string): void {
    this.titleService.setTitle(newTitle);
  }

  /**
   * Save full application schema to session
   */
  async saveFullApplicationSchemaInBrowser(data: object): Promise<boolean> {
    // TODO: Encrypt this data before saving
    sessionStorage.setItem(this.FULL_APP_SCHEMA, JSON.stringify(data));
    return true;
  }

  /**
   * Get unfiltered application schema
   */
  getFullApplicationSchema(): any {
    const data = sessionStorage.getItem(this.FULL_APP_SCHEMA) || null;
    return data ? JSON.parse(data) : data;
  }

  /**
   * This method will update login status of the user in session storgae
   * @param status - status
   */
  updateLoginStatus(status: boolean): void {
    localStorage.setItem(this.LOGIN_STATUS, String(status));
    this.loggedInStatus.next(status);
  }

  /**
   * Observable to update login flag
   */
  updateLoginFlag(flag: boolean): void {
    this.loginFlagObservable.next(flag);
  }

  /**
   * Observable to update add applicant show/hide
   */
  updateAddApplicantFlag(val): void {
    this.hideAddApplicantObservable.next(val);
  }

  /**
   * Update the flag for primary application
   * @param val value to set flag
   */
  updatePrimaryAppFlag(val): void {
    this.isPrimaryApplication.next(val);
  }

  get getIsPrimaryApplication(): any {
    return this.isPrimaryApplication.value;
  }

  /**
   * Getter function to get flag for add applicant button
   */
  get addApplicantFlag(): any {
    return this.hideAddApplicantObservable.value;
  }

  /**
   * Observable to update delete applicant flag
   */
  updateDeletedFlag(val): void {
    this.isDeletedSubscriber.next(val);
  }

  /**
   * Getter function to get login status
   */
  get loginStatus(): boolean {
    return typeof this.loggedInStatus.value !== 'boolean'
      ? Boolean(JSON.parse(this.loggedInStatus.value))
      : Boolean(this.loggedInStatus.value);
  }

  /**
   * This method will set visa category of current app
   * @param visaCategory - visa category
   */
  setCurrApplicantVisaCategory(visaCategory: string): void {
    sessionStorage.setItem(this.CURR_APP_VISA_CAT, String(visaCategory));
  }

  /**
   * This method will set visa type of current app
   * @param visaType - visa type
   */
  setCurrApplicantVisaType(visaType: string): void {
    sessionStorage.setItem(this.CURR_APP_VISA_TYPE, String(visaType));
  }

  get currentApplicantVisaCat(): any {
    return sessionStorage.getItem(this.CURR_APP_VISA_CAT);
  }

  get currentApplicantVisaType(): any {
    return sessionStorage.getItem(this.CURR_APP_VISA_TYPE);
  }

  // TODO: Check If can we use same method for storing token after user logs in, now this is only for Registration
  /**
   * This method will update token in session storgae
   * @param token - token
   */
  updateTokenOnRegistration(token): void {
    localStorage.setItem(this.REGISTERED_USER_TOKEN, token);
  }

  set appLanguageCode(lang: string) {
    localStorage.setItem(this.APP_LANGUAGE_CODE, lang);
  }

  get appLanguageCode(): string {
    return localStorage.getItem(this.APP_LANGUAGE_CODE) || null;
  }

  set appCultureCode(cultureCode: string) {
    localStorage.setItem(this.APP_CULTURE_CODE, cultureCode);
  }

  get appCultureCode() {
    return localStorage.getItem(this.APP_CULTURE_CODE) || null;
  }

  set tenent(mission: string) {
    localStorage.setItem(this.TENENT, mission);
  }

  get tenent(): string {
    return localStorage.getItem(this.TENENT) || null;
  }

  set documentIdentifierId(documentIdentifierId: string) {
    sessionStorage.setItem(this.DOCUMENT_IDENTIFIER, documentIdentifierId);
  }

  get documentIdentifierId() {
    return sessionStorage.getItem(this.DOCUMENT_IDENTIFIER) || null;
  }
  set setStateId(sateId: string) {
    sessionStorage.setItem(this.STATE_ID, sateId);
  }

  get getStateId(): any {
    return sessionStorage.getItem(this.STATE_ID);
  }
  /**
   * get user token from session storage
   */
  getUserToken(): string {
    return localStorage.getItem('user_token');
  }

  /**
   * set route id to session storage
   * @param routeId - route id
   */
  setRouteId(routeId: number): void {
    sessionStorage.setItem(this.ROUTE_ID, String(routeId));
  }

  get routeId(): number {
    const routeId = sessionStorage.getItem(this.ROUTE_ID) || null;
    return routeId ? Number(routeId) : null;
  }

  /**
   * set app id to session storage
   * @param id - id
   */
  setApplicantAplhaId(id: string): void {
    sessionStorage.setItem(this.APPLICANT_APLHA_ID, id);
  }

  get applicantAplhaId(): any {
    return sessionStorage.getItem(this.APPLICANT_APLHA_ID) || null;
  }

  /**
   * set app group id to session storage
   * @param id - id
   */
  setApplicantGroupAplhaId(id: string): void {
    sessionStorage.setItem(this.APPLICANT_GRP_APLHA_ID, id);
  }

  get applicantGroupAplhaId(): any {
    return sessionStorage.getItem(this.APPLICANT_GRP_APLHA_ID) || null;
  }

  /**
   * set currency code to session storgae
   * @param value - value
   */
  setCurrencyCode(value: string): void {
    sessionStorage.setItem(this.CURRENCY_CODE, value);
  }

  get currencyCode(): string {
    return sessionStorage.getItem(this.CURRENCY_CODE);
  }

  set loggedInUsingEmail(loggedInUsingEmail: boolean) {
    sessionStorage.setItem(this.LOGGED_IN_USING_EMAIL, String(loggedInUsingEmail));
  }

  get loggedInUsingEmail() {
    return JSON.parse(sessionStorage.getItem('logged_in_using_email')) || false;
  }

  set loggedInFromModule(loggedInFromModule: string) {
    sessionStorage.setItem(this.LOGGED_IN_FROM_MODULE, loggedInFromModule);
  }

  get loggedInFromModule() {
    return sessionStorage.getItem(this.LOGGED_IN_FROM_MODULE) || '';
  }

  get applicationStatus(): string {
    return sessionStorage.getItem(this.APPLICATION_STATUS || '');
  }

  set applicationStatus(value: string) {
    sessionStorage.setItem(this.APPLICATION_STATUS, value);
  }

  /**
   * This method will set the key with value in local storage
   * @param key - localStorage key
   * @param value - localStorage key
   */
  setStorageValue(key: string, value: any): void {
    localStorage.setItem(key, value);
  }

  /**
   * This method will get the value for specified key from local storage
   * @param key - localStorage key
   */
  getStorageValue(key: string): any {
    return localStorage.getItem(key) || null;
  }

  /**
   * Set value to session
   * @param key - key to the value to be stored
   * @param value - value to be stored
   */
  saveToSession(key: string, value: any): void {
    try {
      sessionStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      this.logger.error(error);
      throw error;
    }
  }

  /**
   * Function to get the active browser's tab count
   */
  get getTabCount(): number {
    return parseInt(localStorage.getItem(this.TAB_COUNT), 10) || 0;
  }

  /**
   * This method will increase the tab count
   */
  increaseTabCount(): void {
    if (this.loginStatus) {
      const tabCount = this.getTabCount + 1;
      localStorage.setItem(this.TAB_COUNT, String(tabCount));
    }
  }

  /**
   * This method will reduce the tab count
   */
  decreaseTabCount(): void {
    if (this.getTabCount && this.loginStatus) {
      const tabCount = this.getTabCount - 1;
      localStorage.setItem(this.TAB_COUNT, String(tabCount));
    }
  }

  get applicantService(): any {
    try {
      const sessionData = sessionStorage.getItem(this.APPLICATION_SERVICE);
      if (sessionData) {
        return JSON.parse(sessionData);
      } else {
        return [];
      }
    } catch (error) {
      throw new Error(error);
    }
  }

  /**
   * Saves appointment details to session
   * @param value - Value to be saved
   */
   saveAppointmentDetails(value: AppointmentDetails): any {
    sessionStorage.setItem(this.APPOINTMENT_DETAILS, JSON.stringify(value));
  }

  /**
   * Returns appointment details from session.
   */
   getAppointmentDetails(): any {
    const data = sessionStorage.getItem(this.APPOINTMENT_DETAILS);
    return data ? JSON.parse(data) : undefined;
  }
  set latestSlotAvailiable(data: string) {
    sessionStorage.setItem(this.LATEST_SLOT, data);
  }

  get latestSlotAvailiable(): string {
    return sessionStorage.getItem(this.LATEST_SLOT) || '';
  }
}
