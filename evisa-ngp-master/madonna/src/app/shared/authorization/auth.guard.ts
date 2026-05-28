import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, Router, CanDeactivate } from '@angular/router';
import { Observable } from 'rxjs';
import { MasterService } from '@services/master.service';
import { DatashareService } from '@services/datashare.service';
import { UtilityService } from '@shared-utility/services/utility.service';
import { AppConstants, ROUTE_NAMES } from '@shared-models/constants';
import { NGXLogger } from 'ngx-logger';
@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate, CanDeactivate<CanComponentDeactivate> {
  constructor(
    private router: Router,
    private masterService: MasterService,
    private dataShare: DatashareService,
    private utilityService: UtilityService,
    private logger: NGXLogger
  ) {}
  /**
   * this method will decide if a specified route can be activated or not
   * @param next - Contains the information about a route associated with a component loaded in an outlet at a particular moment in time
   * @param state - Represents the state of the router at a moment in time
   */
  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    if (
      this.utilityService.getStorageData(AppConstants.localStorageKeys.token) &&
      this.utilityService.getStorageData('mission') &&
      this.utilityService.getStorageData('languageCode') &&
      this.utilityService.compareValues(this.utilityService.getStorageData('mission'), state.url.split('/')[1]) &&
      this.utilityService.compareValues(this.utilityService.getStorageData('languageCode'), state.url.split('/')[2])
    ) {
      this.dataShare.updateLoginStatus(true);
      return true;
    }
    if (this.utilityService.getStorageData(AppConstants.localStorageKeys.token)) {
      const apiURL = AppConstants.API_URL.logout;
      this.masterService.postCall(apiURL, {}).subscribe(
        (data: any) => {
          this.dataShare.updateLoginStatus(false);
          this.clearAll(state);
        },
        (error) => {
          this.logger.error(error);
        }
      );
    } else {
      this.dataShare.updateLoginStatus(false);
      this.clearAll(state);
    }
    return false;
  }
  /**
   * reset the values
   * @param state - Represents the state of the router at a moment in time
   */
  clearAll(state): void {
    localStorage.clear();
    const APPEND = this.utilityService.splitSliceElement(state.url, '/', 0, 3).join('/');
    this.router.navigateByUrl(APPEND + '/' + ROUTE_NAMES.LOGIN);
  }
  /**
   * this method will ask the permission to discard the changes
   * @param component - component from which we are routing to another route
   */
  canDeactivate(component: CanComponentDeactivate): boolean {
    if (component.canDeactivate) {
      return confirm('There are some unsaved data on this page, Do you want to continue?');
    }
    return true;
  }
}
export interface CanComponentDeactivate {
  canDeactivate: () => Observable<boolean> | Promise<boolean> | boolean;
}
