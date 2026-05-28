import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DatashareService } from '@services/datashare.service';
import { MasterService } from '@services/master.service';
import { SessionService } from '@services/session.service';
import { Languages, Mission } from '@shared-models/common';
import { AppConstants } from '@shared-models/constants';
import { LanguageData, Login } from '@shared-models/login';
import { TokenDetails } from '@shared-models/userToken';
import { PermissionFilterService } from '@shared-utility/services/permission-filter.service';
import { UtilityService } from '@shared-utility/services/utility.service';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
import { NGXLogger } from 'ngx-logger';

@Component({
  selector: 'app-mission-list',
  templateUrl: './mission-list.component.html',
  styleUrls: ['./mission-list.component.css']
})
export class MissionListComponent extends UnsubscribeOnDestroyAdapter implements OnInit {
  missionList: Array<Mission> = [];
  loginForm: FormGroup;
  currentLanguage: string;
  languageData: Array<LanguageData> = [];
  missionLanguage: Languages;
  tokenDetails: TokenDetails;
  ssoPassword: string;
  constructor(
    private masterService: MasterService,
    private formBuilder: FormBuilder,
    public dataShareService: DatashareService,
    public utilityService: UtilityService,
    public sessionService: SessionService,
    public permissionService: PermissionFilterService,
    public router: Router,
    private logger: NGXLogger
  ) {
    super();
  }
  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.getTenentList();
    const userDetails = JSON.parse(this.utilityService.getStorageData('userDetails'));
    this.subs.sink = this.dataShareService.ssoPassword.subscribe((val: string) => {
      this.ssoPassword = val;
    });
    this.loginForm = this.formBuilder.group({
      employeeName: [userDetails['employeeName'], [Validators.required, Validators.pattern(AppConstants.PATTERN.validName)]],
      password: [this.ssoPassword, [Validators.required, Validators.pattern(AppConstants.PATTERN.validPassword)]],
      cultureCode: [null, Validators.required],
      client: [null, Validators.required],
      isComingFromSSO: [true, Validators.required]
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
        this.loginForm.updateValueAndValidity();
      }
    });
  }
  /**
   * This method get the mission list
   */
  getTenentList(): void {
    try {
      this.subs.sink = this.masterService.getData(AppConstants.API_URL.tenentList).subscribe(
        (response: Array<Mission>) => {
          this.missionList = response;
        },
        (error) => {
          this.logger.error(error);
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * This method redirects to the mission
   */
  redirectToTEnent(mission: any): void {
    this.loginForm.controls.client.setValue(mission.client);
    this.subs.sink = this.masterService.postCall(AppConstants.API_URL.login, this.loginForm.value).subscribe(
      (data: Login) => {
        this.dataShareService.updateLoginStatus(true);
        this.tokenDetails = data.userContext;
        const loggedinUser = {
          employeeName: this.tokenDetails.employeeName,
          role: this.tokenDetails.role,
          lastAccessedDateTime: this.tokenDetails.lastAccessedDateTime
        };
        this.sessionService.updateLoginStatus(true);
        this.utilityService.setStorageData(AppConstants.localStorageKeys.token, this.tokenDetails.token);
        this.utilityService.setStorageData(AppConstants.sessionStorageKeys.userDetails, JSON.stringify(loggedinUser));
        this.utilityService.setStorageData(AppConstants.localStorageKeys.permissions, JSON.stringify(this.tokenDetails.permissions));
        this.permissionService.permissionObject();
        const permissions = this.tokenDetails.permissions;
        this.dataShareService.selectedMenu = '';
        this.utilityService.setStorageData(AppConstants.localStorageKeys.isComingFrom, 'sso');
        this.utilityService.setStorageData(AppConstants.sessionStorageKeys.mission, mission.client);
        this.permissionService.permissionObject();
        this.router.navigate([
          '/' +
            this.utilityService.getStorageData(AppConstants.sessionStorageKeys.mission) +
            '/' +
            this.utilityService.getStorageData(AppConstants.sessionStorageKeys.languageCode) +
            '/' +
            this.tokenDetails['defaultRoute']
        ]);
      },
      (error) => {
        this.loginForm.controls.captcha.setValue(null);
        this.loginForm.get('captcha').updateValueAndValidity();
      }
    );
  }
}
