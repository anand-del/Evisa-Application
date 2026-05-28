import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import * as moment from 'moment';
import { ITranslation } from '@shared-models/common';

@Injectable({
  providedIn: 'root'
})
export class DatashareService {
  public filterState = new BehaviorSubject<boolean>(undefined); // activate or deacivate rightsidebar filter
  public changePassword = new BehaviorSubject<boolean>(undefined); // activate or deacivate change password for leftsidebar
  public datefilter = new BehaviorSubject<any>({
    startDate: moment().subtract(29, 'days'),
    endDate: moment()
  }); // contain header date filter value
  public currentUrl = new BehaviorSubject<string>(undefined); // contain current url value in route for submenu active
  public languageList: Array<[]>[]; // contain language
  public worspaceList = new BehaviorSubject<boolean>(false); // manage workspace list and detail navigation
  public vafEditEnable = new BehaviorSubject<boolean>(false); // enable vaf.
  public saveVAF = new BehaviorSubject<boolean>(false); // Save VAF.
  public refreshEventHistory = new BehaviorSubject<boolean>(false); // refresh button call for event history.
  public refreshFieldHistory = new BehaviorSubject<boolean>(false); // refresh button for field history.
  public missionLanguage = new BehaviorSubject<string>(null); // has current language and all mission language
  public threeMonthBackDate = moment().subtract(3, 'months').format().split('T')[0].split('-').reverse().join('-');
  public oneMonthBackDate = moment().subtract(1, 'months').format().split('T')[0].split('-').reverse().join('-');
  public currentMonthDate = moment().format().split('T')[0].split('-').reverse().join('-');
  private loggedInStatus = new BehaviorSubject<any>(false);
  public isLoggedIn = this.loggedInStatus.asObservable();
  public selectedMenu: string;
  public ssoPassword = new BehaviorSubject<string>(undefined);
  translations$ = new BehaviorSubject<ITranslation>(null);

  constructor() {
    this.selectedMenu = '';
  }

  /**
   * This method update status
   * @param status boolean value
   */
  updateLoginStatus(status: boolean): void {
    sessionStorage.setItem('abc', String(status));
    this.loggedInStatus.next(status);
  }

  /**
   * this method get logged status
   */
  getLoggedInStatus(): any {
    return this.loggedInStatus.value;
  }
  get loginStatus(): any {
    return this.loggedInStatus.value;
  }

  /**
   * this method set translation
   */
  setTranslations(data: ITranslation): void {
    this.translations$.next(data);
  }
}
