import { Component } from '@angular/core';
import { BaseFormComponent } from '@components/base-form/base-form.component';
import { Constants, ROUTE_NAMES } from '@models/constants';
import { ActivatedRoute } from '@angular/router';
import { PaymentApiService } from '@providers/services/payment-api.service';

@Component({
  selector: 'app-post-login-base',
  templateUrl: './post-login-base.component.html'
})
export class PostLoginBaseComponent extends BaseFormComponent {
  constructor(private activatedRoute: ActivatedRoute, private apiService: PaymentApiService) {
    super();
    this.initBaseForm(Constants.modules.IGNORE);
    this.handleAppModulesInit();
  }

  /**
   * This method will initialize the first module
   */
  private async handleAppModulesInit(): Promise<any> {
    this.navigateToLandingModule();
  }

  /**
   * This method will construct the form group
   * @param modules - modules details
   */
  private async constructFormGroup(modules: Array<any>): Promise<any> {
    const formGroup = {};
    modules.map((mod: any) => (formGroup[mod.logicalName] = this.formBuilder.group({})));
    return formGroup;
  }

  /**
   * This method will navigate user to landing module
   */
  private async navigateToLandingModule(): Promise<void> {
    const allModuleSchemas = this.coreSessionService.getAllModulesSchema();
    if (!this.sessionService.loggedInUsingEmail) {
      if (!allModuleSchemas || allModuleSchemas.length === 0 || !allModuleSchemas[0] || !allModuleSchemas[0].hasOwnProperty('routeUrl')) {
        this.sessionService.clearSession();
        this.router.navigate(['/']);
      } else {
        if (this.router.url.indexOf(ROUTE_NAMES.PAYMENT_CONFIRMATION) > -1) {
          this.activatedRoute.queryParams.subscribe((params: any) => {
            if (
              params['cko-session-id'] ||
              this.utilityService.strictCompare(params['authResult'], Constants.PAYMENT_GATEWAY.adyenPaymentStatus)
            ) {
              this.apiService.updateAuthorisationCheck(true);
              // TODO: use 'cko-session-id' from url when other pgs methods are available
              this.commonService.routeToPaymentConfirmation();
            }
          });
        } else if (this.sessionService.loggedInFromModule === Constants.modules.ON_BOARDING) {
          this.sessionService.loggedInFromModule = Constants.modules.LOGIN;
          this.commonService.routeToPostLoginModule(ROUTE_NAMES.ELIGIBILITY_CRITERIA);
        } else if (this.router.url.indexOf(ROUTE_NAMES.ADDITIONAL_DOCUMENT) > -1) {
          this.commonService.routeToPostLoginModule(ROUTE_NAMES.ADDITIONAL_DOCUMENT);
        } else {
          await this.commonService.autoSave();
          this.commonService.routeToDashboard();
        }
      }
    }
  }
}
