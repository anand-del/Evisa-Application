import { Component, Input } from '@angular/core';
import { Permission } from '@shared-models/userToken';
import { Router } from '@angular/router';
import { DatashareService } from '@services/datashare.service';
import { UtilityService } from '@shared-utility/services/utility.service';
/* tslint:disable:component-selector */
@Component({
  selector: '[submenuitem]',
  templateUrl: './submenu-item.component.html'
})
export class SubenuItemComponent {
  currentUrl: string;
  appendUrl: string;
  @Input() item: Permission;
  @Input() depth: number;
  @Input() index: number;
  @Input() multipleInner: boolean;

  constructor(public dataService: DatashareService, public router: Router, private utilityService: UtilityService) {
    if (this.utilityService.compareValues(this.depth, undefined)) {
      this.depth = 0;
    }
    this.appendUrl = this.utilityService.splitSliceElement(router.url, '/', 0, 3).join('/');
  }

  /**
   * This method will be used to navigate to route
   */
  navigateRoute(item): void {
    this.dataService.selectedMenu = item.name;
    this.router.navigate([this.appendUrl + '/' + item.routeUrl]);
  }

  /**
   * This method filter child route
   * @param item itm of object
   */
  filterRoute(navItem, item): boolean {
    return navItem.filter((childObj: any) => {
      return this.utilityService.compareValues(childObj['routeUrl'], item['routeUrl'].split('/')[0]);
    });
  }

  /**
   * This method will be used to add selected Css
   */
  addSelectedCss(item): boolean {
    if (this.dataService.selectedMenu === item.name || item.child.some((e: any) => e.name === this.dataService.selectedMenu)) {
      return true;
    }
    return false;
  }
}
