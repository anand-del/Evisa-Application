import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { UtilityService } from '@shared-utility/services/utility.service';
import { AppConstants } from '@shared-models/constants';
import { filter } from 'rxjs/operators';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
import { ProductConfigs } from '@shared-models/common';

@Component({
  selector: 'app-masters',
  templateUrl: './masters.component.html'
})
export class MastersComponent extends UnsubscribeOnDestroyAdapter implements OnInit {
  parentRoutes: Array<ProductConfigs> = [];
  childRoutes: Array<ProductConfigs> = [];
  activeParent: string;
  activeChild: string;

  constructor(private router: Router, public utilityService: UtilityService) {
    super();
    this.listChild(this.router.url);
  }
  /**
   * Initialize the component.
   */
  ngOnInit(): void {
    this.subs.sink = this.router.events
      .pipe(filter((event: any) => event instanceof NavigationEnd))
      .subscribe(async (event: NavigationEnd) => {
        this.listChild(event.urlAfterRedirects);
      });
  }

  /**
   * This method loads parent and child route list from permissions
   * @param currentUrl currentUrl
   */
  listChild(currentUrl: string): any {
    const parsePermission = JSON.parse(this.utilityService.getStorageData(AppConstants.localStorageKeys.permissions));
    const sectionRoute = this.utilityService.splitSliceElement(currentUrl, '/', 3, 4)[0];
    const sectionObj = parsePermission?.filter((permission: ProductConfigs) => {
      return this.utilityService.compareValues(permission.routeUrl, sectionRoute);
    });
    if (sectionObj?.length > 0) {
      const childFilter = sectionObj[0].child.filter((filterVal: ProductConfigs) => {
        // tslint:disable-next-line:max-line-length
        return this.utilityService.compareValues(
          filterVal['routeUrl'],
          this.utilityService.splitSliceElement(currentUrl, '/', 3, 2).join('/')
        );
      });
      this.activeParent = childFilter[0].routeUrl;
      this.parentRoutes = sectionObj[0].child;
      this.childRoutes = childFilter[0].child;
      const lastUrl = this.utilityService.splitSliceElement(currentUrl, '/', 5, 6)[0];
      if (lastUrl) {
        this.activeChild = this.utilityService.splitSliceWithoutEnd(this.router.url, '/', 3).join('/');
      } else {
        if (this.childRoutes[0] && this.childRoutes[0]['routeUrl']) {
          this.activeChild = this.childRoutes[0]['routeUrl'];
          this.redirectToLocation(this.childRoutes[0]['routeUrl']);
        }
      }
    }
  }
  /**
   * This method change the parent route
   * @param event event
   */
  changeParentRoute(event: string): any {
    const parsePermission = JSON.parse(this.utilityService.getStorageData(AppConstants.localStorageKeys.permissions));
    const sectionRoute = this.utilityService.splitSliceElement(event, '/', 0, 1)[0];
    const sectionObj = parsePermission.filter((permission: ProductConfigs) => {
      return this.utilityService.compareValues(permission.routeUrl, sectionRoute);
    });
    this.activeChild = null;
    const urlPart = this.utilityService.splitSliceElement(this.router.url, '/', 0, 3).join('/');
    this.router.navigate([urlPart + '/' + event]);
    if (sectionObj.length > 0) {
      const childFilter = sectionObj[0].child.filter((filterVal: ProductConfigs) => {
        return this.utilityService.compareValues(filterVal['routeUrl'], event);
      });
      this.childRoutes = childFilter[0].child;
    }
  }
  /**
   * This method redirects to the child location
   * @param location location
   */
  redirectToLocation(location: string): void {
    const urlPart = this.utilityService.splitSliceElement(this.router.url, '/', 0, 3).join('/');
    this.router.navigate([urlPart + '/' + location]);
  }
}
