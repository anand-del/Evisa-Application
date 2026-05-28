import { Component } from '@angular/core';
import { CommonService } from '@providers/services/common.service';
import { ERRORS, Constants } from '@models/constants';
import { throwError } from 'rxjs';
import { DependencyInjectorService } from '@utilities/services/dependency-injector.service';
import { Router } from '@angular/router';
import { DataShareService } from '@providers/services/data-share.service';
import { SessionService } from '@providers/services/session.service';
import { HttpService } from '@utilities/services/http.service';
import { UtilityService } from '@utilities/services/utility.service';
import { FormGroup, FormControl } from '@angular/forms';
import { HttpMethods } from '@models/interfaces';
import SessionParams from '@components/base-non-dynamic/sessionParams.json';
import { HttpParams } from '@angular/common/http';
import { CoreCommonService, CoreSessionService } from '@vapnpm/vap-dynamic-form';
import { UnsubscribeOnDestroyAdapter } from '@utilities/subsink/unsubscribe-adapter';
import { ApplicantInfo } from '@models/common';
import { NGXLogger } from 'ngx-logger';

@Component({
  selector: 'app-base-non-dynamic',
  templateUrl: './base-non-dynamic.component.html'
})
export class BaseNonDynamicComponent extends UnsubscribeOnDestroyAdapter {
  sessionService: SessionService;
  protected router: Router;
  commonService: CommonService;
  protected dataShareService: DataShareService;
  protected httpService: HttpService;
  utilityService: UtilityService;
  applications: Array<any> = [];
  coreCommonService: CoreCommonService;
  coreSessionService: CoreSessionService;
  public logger: NGXLogger;

  constructor() {
    super();
    this.initDependencyInjection();
  }

  /**
   * This method will initialize all the required dependency injections
   */
  private initDependencyInjection(): any {
    try {
      const injector = DependencyInjectorService.getInjector();
      this.sessionService = injector.get(SessionService);
      this.router = injector.get(Router);
      this.commonService = injector.get(CommonService);
      this.utilityService = injector.get(UtilityService);
      this.dataShareService = injector.get(DataShareService);
      this.httpService = injector.get(HttpService);
      this.coreCommonService = injector.get(CoreCommonService);
      this.coreSessionService = injector.get(CoreSessionService);
      this.logger = injector.get(NGXLogger);
      return;
    } catch (error) {
      throwError(error);
    }
  }
  /**
   * The trackBy function takes the index and the current item as arguments
   * and needs to return the unique identifier for this item
   * @param index - item index
   */
  trackByFn(index: number, item: any): number {
    if (!item) {
      return null;
    }
    return index;
  }

  /**
   * This method will fetch the root path of global images
   */
  get getGlobalImagePath(): string {
    return this.commonService.globalImagePath;
  }

  /**
   * This method will fetch the root path of mission specific images
   */
  get getImagePath(): string {
    return this.commonService.imagePath;
  }

  /**
   * This method will mark the fields of form as touched/dirty
   * @param formGroup - form
   */
  touchAllFields(formGroup: FormGroup): boolean {
    for (const controlName of Object.keys(formGroup.controls)) {
      const control = formGroup.get(controlName);
      if (control instanceof FormControl) {
        control.markAsTouched({ onlySelf: true });
      } else if (control instanceof FormGroup) {
        this.touchAllFields(control);
      }
    }
    return true;
  }

  /**
   * Get validation values
   */
  async getValidationValues(): Promise<any> {
    try {
      const appId = this.sessionService.applicantAplhaId === 'null' ? null : this.sessionService.applicantAplhaId;

      if (appId) {
        const params = {
          applicationAlphId: appId
        };
        const data = await this.httpService.doCheck(Constants.api.getValidationValues, HttpMethods.Get, params).toPromise();
        const sessionParams = SessionParams.sessionParams;
        this.saveRespToSession(sessionParams, data);
        return data;
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * Save Response data to session
   */
  saveRespToSession(params: any, responseValue: any): boolean {
    try {
      const valueOfParams = this.coreCommonService.extractAndConstructParams(params, null, responseValue);
      for (const key of Object.keys(valueOfParams)) {
        this.sessionService.saveToSession(key, valueOfParams[key]);
      }
      return true;
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will hide/show copy primary appc data checkbox based on config
   * @param moduleName - name of service
   */
  getProductConfigFlags(moduleName: string): boolean {
    try {
      return JSON.parse(this.sessionService.getStorageValue(moduleName));
    } catch (error) {
      this.logger.error(error);
      return false;
    }
  }

  /**
   * This method will fetch the total applicants list
   */
  async getApplicants(): Promise<void> {
    this.applications = await this.httpService
      .doGet(Constants.api.applicantList, new HttpParams().set('applicantGroupAlphId', this.sessionService.applicantGroupAplhaId))
      .toPromise()
      .catch((err) => this.logger.error(err));
      this.sessionService.setStorageValue('isQatarResident', this.applications[0].isQatarResident);
    // its used to pass primary applicant data to others module
    this.commonService.primaryApplicantDetails(this.applications.find((obj: ApplicantInfo) => obj.isPrimary));

    this.setAddApplicantFlag();
  }

  /**
   * This method will set the flag for show/hide of button
   * @param moduleObject - module object
   */
  setAddApplicantFlag(): any {
    if (
      this.utilityService.strictCompare(
        this.sessionService.applicantAplhaId,
        this.applications[this.applications.length - 1]?.applicationAlphId
      )
    ) {
      this.sessionService.updateAddApplicantFlag(false);
    } else {
      this.sessionService.updateAddApplicantFlag(true);
    }

    // First application will be the primary
    if (
      this.utilityService.strictCompare(
        this.sessionService.applicantAplhaId,
        this.applications[0]?.applicationAlphId
      )
    ) {
      this.sessionService.updatePrimaryAppFlag(true);
    } else {
      this.sessionService.updatePrimaryAppFlag(false);
    }

    return;
  }
}
