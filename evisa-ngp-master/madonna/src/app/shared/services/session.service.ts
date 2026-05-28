import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { UtilityService } from '@shared-utility/services/utility.service';
import { ERRORS } from '@shared-models/constants';
import { NGXLogger } from 'ngx-logger';

@Injectable({
  providedIn: 'root'
})
// tslint:disable: completed-docs
export class SessionService {
  // TODO: Save data to localstorage as well
  private USER_DETAILS_KEY = 'appSchema';
  private LOGIN_STATUS = 'loginStatus';
  private CURR_APP_VISA_CAT = 'curr_appl_visa_cat';
  private REGISTERED_USER_TOKEN = 'user_token';
  private loggedInStatus = new BehaviorSubject<any>(false);
  private currentModuleObservable = new BehaviorSubject<any>([]);
  private currApplicantVisaTypeObservable = new BehaviorSubject<any>('');
  private APP_LANG = 'app_lang';
  private MISSION = 'mission';

  isLoggedIn = this.loggedInStatus.asObservable();
  currentModule$ = this.currentModuleObservable.asObservable();
  // currApplicantVisaType$ = this.currApplicantVisaTypeObservable.asObservable();

  constructor(private utilityService: UtilityService, private logger: NGXLogger) {
    const loginStatus: boolean = this.loggedInStatus.value || sessionStorage.getItem(this.LOGIN_STATUS);
    const currApplicantVisaType = this.currentApplicantVisaType;
    this.updateLoginStatus(loginStatus);
    // this.updateLoginStatus(currApplicantVisaType);
    this.setCurrApplicantVisaCategory(currApplicantVisaType);
  }

  async saveApplicationSchemaInBrowser(data: object): Promise<boolean> {
    // TODO: Encrypt this data before saving
    sessionStorage.setItem(this.USER_DETAILS_KEY, JSON.stringify(data));
    return true;
  }

  getApplicationSchema(): any {
    const data = sessionStorage.getItem(this.USER_DETAILS_KEY) || null;
    return data ? JSON.parse(data) : data;
  }

  updateLoginStatus(status: boolean): void {
    sessionStorage.setItem(this.LOGIN_STATUS, String(status));
    this.loggedInStatus.next(status);
  }

  updateCurrentModule(moduleObj: object): void {
    this.currentModuleObservable.next(moduleObj);
  }

  get currentModule(): object {
    return this.currentModuleObservable.value;
  }

  getLoggedInStatus(): any {
    return this.loggedInStatus.value;
  }

  clearSession(): void {
    sessionStorage.clear();
  }

  get loginStatus() {
    return this.loggedInStatus.value;
  }

  get containsAppSchema() {
    return this.getApplicationSchema() ? true : false;
  }

  setCurrApplicantVisaCategory(visaCategory: string): void {
    sessionStorage.setItem(this.CURR_APP_VISA_CAT, String(visaCategory));
    this.currApplicantVisaTypeObservable.next(visaCategory);
  }

  get currentApplicantVisaType() {
    return this.currApplicantVisaTypeObservable.value || sessionStorage.getItem(this.CURR_APP_VISA_CAT);
  }

  // TODO: Check If can we use same method for storing token after user logs in, now this is only for Registration
  updateTokenOnRegistration(token): void {
    sessionStorage.setItem(this.REGISTERED_USER_TOKEN, token);
  }

  set appLanguage(lang: string) {
    this.utilityService.setStorageData(this.APP_LANG, lang);
  }

  get appLanguage() {
    return this.utilityService.getStorageData(this.APP_LANG) || null;
  }

  set mission(mission: string) {
    this.utilityService.setStorageData(this.MISSION, mission);
  }

  get mission() {
    return this.utilityService.getStorageData(this.MISSION) || null;
  }
  getUserToken() {
    return sessionStorage.getItem('user_token');
  }
  getValue(key: string, isMandatory: boolean = true): any {
    try {
      const value: any = sessionStorage.getItem(key) || this.utilityService.getStorageData(key);
      if (value && value !== 'null') {
        if (key === 'country_code') {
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
  removeFromSession(key: string): void {
    try {
      sessionStorage.removeItem(key);
    } catch (error) {
      this.logger.error(error);
      throw error;
    }
  }
}
