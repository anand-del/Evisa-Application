import { Component, Input, OnChanges, SimpleChanges, OnInit } from '@angular/core';
import { VisaDetails } from '@shared-models/workspace';
import { DatashareService } from '@services/datashare.service';
import { UtilityService } from '@shared-utility/services/utility.service';
import { AppConstants } from '@shared-models/constants';
import { MasterService } from '@services/master.service';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
import { ProductConfigs } from '@shared-models/common';
import { ApplicationStatus, LoggedInUser, LoggedInUserRole } from '@shared-models/common';
import { NGXLogger } from 'ngx-logger';

@Component({
  selector: 'app-workspace-detail-layout',
  templateUrl: './detail-layout.component.html'
})
export class WorkspaceDetailLayoutComponent extends UnsubscribeOnDestroyAdapter implements OnChanges, OnInit {
  activeTab: number;
  @Input() application: VisaDetails;
  @Input() applicationTabPermission: Array<ProductConfigs> = [];
  loggedInUser: LoggedInUser;
  loggedInUserRoleDetails: LoggedInUserRole;
  editable: boolean;
  constant = AppConstants;
  appraiserId: string;
  applicationAlphId: string;
  applicationStatus: ApplicationStatus;

  constructor(
    private dataService: DatashareService,
    public utilityService: UtilityService,
    private masterService: MasterService,
    private logger: NGXLogger
  ) {
    super();
    this.activeTab = 0;
    this.editable = false;
  }
  /**
   * Initialize component.
   */
  ngOnInit(): void {
    this.subs.sink = this.dataService.vafEditEnable.subscribe((val: boolean) => {
      if (this.utilityService.compareValues(val, false)) {
        this.editable = val;
      }
    });
  }
  /**
   * this method is invoked if any data-bound properties change
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes && changes.application && changes.application.currentValue) {
      this.appraiserId = changes.application.currentValue.empId;
      this.applicationAlphId = changes.application.currentValue.applicationAlphId;
      this.getStatus();
    }
    this.loggedInUser = this.utilityService.getDecodedToken(this.utilityService.getStorageData(AppConstants.localStorageKeys.token));
    this.loggedInUserRoleDetails = JSON.parse(this.utilityService.getStorageData(AppConstants.sessionStorageKeys.userDetails));
  }
  /**
   * this method fetch Status from api
   */
  getStatus(): void {
    try {
      const apiURL = AppConstants.API_URL.applications + this.applicationAlphId + AppConstants.API_URL.status;
      this.subs.sink = this.masterService.getData(apiURL).subscribe(
        (data: ApplicationStatus) => {
          this.applicationStatus = data;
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
   * This method navigates to application lists on workspace
   */
  back(): any {
    this.dataService.worspaceList.next(true);
  }

  /**
   * This method fire on change tab click
   * @param Detail - the tab param
   */
  changeTab(tabparam: number): void {
    if (!this.utilityService.compareValues(tabparam, 0)) {
      this.editable = false;
    }
    this.activeTab = tabparam;
    this.getStatus();
  }
  /**
   * this method enables the VAF
   */
  vafEditEnable(): any {
    this.editable = true;
    this.dataService.vafEditEnable.next(true);
  }
  /**
   * this method save the VAF.
   */
  saveVafDetails(): any {
    this.dataService.saveVAF.next(true);
  }
  /**
   * this method decides visiblility of edit button
   */
  showHideEditButton(): boolean {
    if (this.applicationTabPermission && this.applicationTabPermission[0]) {
      return (
        ((this.applicationTabPermission[0].others?.MasterAccess && this.applicationTabPermission[0].others?.updateVaf) ||
          (this.utilityService.compareValues(this.appraiserId, this.loggedInUser?.employee?.employeeId) &&
            this.applicationTabPermission[0].others?.updateVaf)) &&
        this.utilityService.compareValues(this.activeTab, 0) &&
        !this.applicationStatus?.backOfficeProcessCompleted
      );
    } else {
      return false;
    }
  }
  /**
   * this method refresh the event history
   */
  refreshButton(): any {
    this.dataService.refreshEventHistory.next(true);
  }
  /**
   * this method refresh field history
   */
  refreshButtonClickForFieldHistory(): any {
    this.dataService.refreshFieldHistory.next(true);
  }
}
