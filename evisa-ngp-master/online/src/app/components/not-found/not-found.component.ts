import { Component, OnInit } from '@angular/core';
import { ROUTE_NAMES, Constants } from '@models/constants';
import { BaseNonDynamicComponent } from '@components/base-non-dynamic/base-non-dynamic.component';
import { throwError } from 'rxjs';

@Component({
  selector: 'app-not-found',
  templateUrl: './not-found.component.html'
})
export class NotFoundComponent extends BaseNonDynamicComponent implements OnInit {
  loginComponent: any = this.commonService.constructURLBeforeLogin(ROUTE_NAMES.LOGIN);

  constructor() {
    super();
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    try {
      if (this.sessionService.getUserToken()) {
        this.httpService
          .doPost(Constants.api.logout, {})
          .toPromise()
          .catch((err) => throwError(err));
      }
      this.commonService.clearStorage();
      this.commonService.routeToNotFound();
    } catch (error) {
      this.logger.error(error);
    }
  }
}
