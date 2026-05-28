import { Component, OnInit } from '@angular/core';
import { BaseFormComponent } from '@components/base-form/base-form.component';
import { Constants } from '@models/constants';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-additional-details',
  templateUrl: './additional-details.component.html'
})
export class AdditionalDetailsComponent extends BaseFormComponent implements OnInit {
  scope: any = this;
  constructor(private routerService: Router) {
    super();
    // INFO: Switching between applicants from left panel requires below code to reload the component
    // if applicants have same status(component). This snippet should be present in constructor of each
    // component. https://github.com/angular/angular/issues/17473
    this.subs.sink = this.routerService.events.pipe(filter((event: any) => event instanceof NavigationEnd)).subscribe((e: any) => {
      this.initBaseForm(Constants.modules.ADDITIONAL_DETAILS);
    });
  }
  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.utilityService.disableBrowswerBack();
  }
}
