import { Component, OnInit } from '@angular/core';
import { BaseFormComponent } from '@components/base-form/base-form.component';
import { Constants, ERRORS, STORAGE_KEYS } from '@models/constants';
import { throwError } from 'rxjs';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { HttpParams } from '@angular/common/http';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-passport-details',
  templateUrl: './passport-details.component.html'
})
export class PassportDetailsComponent extends BaseFormComponent implements OnInit {
  passportImgField: any;
  fieldsWithoutImg: Array<any> = [];
  scope: any = this;

  constructor(private routerService: Router) {
    super();
    this.subs.sink = this.routerService.events.pipe(filter((event: any) => event instanceof NavigationEnd)).subscribe(() => {
      this.initBaseForm(Constants.modules.PASSPORT_DETAILS);
    });
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.utilityService.disableBrowswerBack();
    try {
      this.extractImageField(this.fields);
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will extract the image fields
   * @param fields - fields passed
   */
  private async extractImageField(fields: Array<any>): Promise<void> {
    try {
      const passportImgField = this.coreCommonService.extractFieldOfType(Constants.controls.Image, fields);
      const fieldsWithoutImg = this.commonService.getFieldsWithoutType(Constants.controls.Image, fields);
      const resolveFn = await Promise.all([passportImgField, fieldsWithoutImg]);
      if (this.utilityService.strictCompare(resolveFn.length, 2)) {
        this.passportImgField = resolveFn[0] ? resolveFn[0]['fields'][0] : {};
        this.fieldsWithoutImg = resolveFn[1] ? resolveFn[1] : [];
      }
    } catch (error) {
      throwError(`${ERRORS.PAGE_SCHEMA_LOAD_FAILED}: ${error}`);
    }
  }

  /**
   * Saves route id to data-share service. Called from schema
   */
  async addFamilyMember(fieldSchema: any, selectedVal: any, form: FormGroup): Promise<number> {
    try {
      const apiObj = this.coreCommonService.extractApiAsPerDomain(fieldSchema['optionsListApi']);
      let data: Array<any>;
      if (apiObj['params'] && Array.isArray(apiObj['params']) && apiObj['params'].length > 0) {
        const params = new HttpParams({ fromObject: this.coreCommonService.extractAndConstructParams(apiObj['params'], form) });
        data = await this.httpService
          .doGet(apiObj['url'], params)
          .toPromise()
          .catch((error) => {
            this.logger.error(error);
            throw error;
          });
      } else {
        data = await this.httpService
          .doGet(apiObj['url'])
          .toPromise()
          .catch((error) => {
            this.logger.error(error);
            throw error;
          });
      }
      const selectedValObj = data.find((val: any) => String(val[apiObj?.valueKey]) === String(selectedVal));
      if (selectedValObj && selectedValObj.hasOwnProperty('routeId')) {
        this.dataShareService.tempRouteId = Number(selectedValObj.routeId);
        this.sessionService.setStorageValue('temp_route_id', this.dataShareService.tempRouteId);
      } else {
        throw new Error(ERRORS.ROUTE_ID_FETCH_FAILED);
      }
      if (selectedValObj && selectedValObj.hasOwnProperty('route')) {
        this.sessionService.setStorageValue(STORAGE_KEYS.routeName, selectedValObj.route);
      }
      return selectedValObj?.routeId;
    } catch (error) {
      this.logger.error(error);
    }
  }
}
