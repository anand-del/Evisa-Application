import { Injectable } from '@angular/core';
import { UtilityService } from '@shared-utility/services/utility.service';
import { AppConstants } from '@shared-models/constants';
import { NGXLogger } from 'ngx-logger';
@Injectable({
  providedIn: 'root'
})
export class PermissionFilterService {
  constructor(private utilityService: UtilityService, private logger: NGXLogger) {}

  /**
   * This method will set the nesteed permission as object
   */
  permissionObject(): void {
    try {
      const PERMISSION = JSON.parse(this.utilityService.getStorageData(AppConstants.localStorageKeys.permissions));
      const result = [];
      PERMISSION.forEach(
        (function iter(group: string) {
          return ({ name, apiUrl, routeUrl, child, filter }, i, { length }) => {
            if (!group && child && child.length) {
              result.push({ header: name });
            }
            if (group || (child && !child.length)) {
              result.push({ name, group: group || name, apiUrl, routeUrl, filter });
            }
            if (child && child.length) {
              child.forEach(iter(name));
            }
          };
        })('')
      );
      this.utilityService.setStorageData(AppConstants.localStorageKeys.permissionObj, JSON.stringify(result));
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will return the api associated with keyname
   */
  filterApi(val): any {
    try {
      const permissionobj = JSON.parse(this.utilityService.getStorageData(AppConstants.localStorageKeys.permissionObj));
      const change = permissionobj.filter((el: any) => {
        return this.utilityService.compareValues(el.routeUrl, val);
      });
      return change[0];
    } catch (error) {
      this.logger.error(error);
    }
  }
}
