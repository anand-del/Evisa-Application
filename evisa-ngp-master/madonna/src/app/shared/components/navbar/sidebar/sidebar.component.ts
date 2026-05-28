import { Component, OnInit } from '@angular/core';
import { Permission } from '@shared-models/userToken';
import { DatashareService } from '@services/datashare.service';
import { UtilityService } from '@shared-utility/services/utility.service';
import { UserDetails } from '@shared-models/userToken';
import { MasterService } from '@services/master.service';
import { AppConstants } from '@shared-models/constants';
import moment from 'moment';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
declare const customScript: any;

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html'
})
export class SidebarComponent extends UnsubscribeOnDestroyAdapter implements OnInit {
  userDetails: UserDetails;
  currentYear: number;
  navItemData: Permission[];

  constructor(
    private dataService: DatashareService,
    private masterService: MasterService,
    public utilityService: UtilityService) {
    super();
    this.navItemData = JSON.parse(this.utilityService.getStorageData(AppConstants.localStorageKeys.permissions));
    console.log(this.navItemData,"navItemData-1")
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.currentYear = moment().year();
    this.subs.sink = this.utilityService.monitorStorage().subscribe((data: any) => {
      this.navItemData = JSON.parse(this.utilityService.getStorageData(AppConstants.localStorageKeys.permissions));
      this.userDetails = JSON.parse(this.utilityService.getStorageData(AppConstants.sessionStorageKeys.userDetails));
    });
    console.log(this.navItemData,"navItemData-2")
    this.userDetails = JSON.parse(this.utilityService.getStorageData(AppConstants.sessionStorageKeys.userDetails));
  }

  /**
   * emit event to open change password container
   */
  changePass(): void {
    this.dataService.changePassword.next(true);
  }

  /**
   * This method will logged out user from the application
   */
  logout(): void {
    this.masterService.logout();
  }

  /**
   * This method is called on mouse enter in sidebar area
   */
  sideBarOpen(): void {
    customScript.sidebarOpen();
  }

  /**
   * This method is called on mouse leave
   */
  sideBarClose(): void {
    customScript.sidebarClose();
  }

  /**
   * This method is sidebar strip sticky
   */
  sideBarSticky(): void {
    customScript.sidebarSticky();
  }

  /**
   * This method change the theme
   */
  themeChange(): void {
    customScript.themeChange();
  }
}
