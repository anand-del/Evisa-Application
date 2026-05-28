import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UtilityService } from '@shared-utility/services/utility.service';
import { AppConstants } from '@shared-models/constants';
import { ROUTE_NAMES } from '@shared-models/constants';
import { Router } from '@angular/router';
import { NGXLogger } from 'ngx-logger';
const apiEndPoint = environment.apiEndPoint;
@Injectable({
  providedIn: 'root'
})
export class MasterService {
  constructor(private http: HttpClient, private utilityService: UtilityService, private router: Router, private logger: NGXLogger) {}
  /**
   * This method will execute the get method api and will return response
   */
  getData(apiurl: string, filter?: object): Observable<any> {
    try {
      const param = filter ? this.utilityService.convertParam('get', filter) : '';
      return this.http.get<any>(apiEndPoint + '/' + apiurl + param);
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * This method will execute the post method api and will return response
   */
  postCall(apiurl: string, filter: object): Observable<any> {
    try {
      const param = this.utilityService.convertParam('post', filter);
      return this.http.post<any>(apiEndPoint + '/' + apiurl, param);
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * This method returns the master data as requested
   */
  getMasterData(masterName, objectVal = {}): Observable<any> {
    try {
      const param = this.utilityService.convertParam('get', objectVal);
      return this.http.get<any>(apiEndPoint + '/' + masterName + param);
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method returns the time band data as requested
   */
   getTimeBands(masterName, objectVal = {}): Observable<any> {
    try {
      const param = this.utilityService.convertParam('get', objectVal);
      return this.http.get<any>(apiEndPoint + '/' + masterName + param);
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * This method will execute the get method api and will return response
   */
  getFile(apiurl: string, filter?: object): Observable<ArrayBuffer> {
    try {
      const param = this.utilityService.convertParam('get', filter);
      return this.http.get(apiEndPoint + '/' + apiurl + param, { responseType: 'arraybuffer' });
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * This method will logged out user from the application
   */
  logout(): void {
    try {
      const mission = this.utilityService.getStorageData(AppConstants.sessionStorageKeys.mission);
      const language = this.utilityService.getStorageData(AppConstants.sessionStorageKeys.languageCode);
      const ssoTokan = this.utilityService.getStorageData(AppConstants.localStorageKeys.ssoToken);
      const ssoPermission = this.utilityService.getStorageData(AppConstants.localStorageKeys.ssoPermission);
      const apiURL = AppConstants.API_URL.logout;
      this.postCall(apiURL, {}).subscribe(
        (data: any) => {
          if (this.utilityService.compareValues(this.utilityService.getStorageData(AppConstants.localStorageKeys.isComingFrom), 'sso')) {
            this.utilityService.setStorageData(AppConstants.sessionStorageKeys.mission, 'sso');
            this.utilityService.setStorageData(AppConstants.localStorageKeys.ssoToken, ssoTokan);
            this.utilityService.setStorageData(AppConstants.localStorageKeys.token, ssoTokan);
            this.utilityService.setStorageData(AppConstants.localStorageKeys.ssoPermission, ssoPermission);
            this.utilityService.setStorageData(AppConstants.localStorageKeys.permissions, ssoPermission);
            this.utilityService.setStorageData(AppConstants.localStorageKeys.isComingFrom, '');
            this.router.navigateByUrl('sso/' + language + '/' + ROUTE_NAMES.SSODASHBOARD + '/' + ROUTE_NAMES.MISSIONLIST);
          } else {
            localStorage.clear();
            this.router.navigateByUrl(mission + '/' + language + '/' + ROUTE_NAMES.LOGIN);
          }
        },
        (error) => {
          localStorage.clear();
          this.router.navigateByUrl(mission + '/' + language + '/' + ROUTE_NAMES.LOGIN);
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * This method retrieve all languages for mission
   * @param mission mission code
   */
  async getMasters(masterVal, objectVal = {}): Promise<any> {
    try {
      return new Promise((resolve, reject) => {
        (async () => {
          const param = this.utilityService.convertParam('get', objectVal);
          const myval = await this.http.get(apiEndPoint + '/' + masterVal + param).toPromise();
          resolve(myval);
        })();
      });
    } catch (error) {
      this.logger.error(error);
    }
  }
}
