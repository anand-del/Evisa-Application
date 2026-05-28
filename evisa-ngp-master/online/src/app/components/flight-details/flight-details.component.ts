import { Component, OnInit } from '@angular/core';
import { BaseFormComponent } from '@components/base-form/base-form.component';
import { Constants, ERRORS, STORAGE_KEYS } from '@models/constants';
import { throwError } from 'rxjs';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { FormGroup, FormControl } from '@angular/forms';
import { HttpParams } from '@angular/common/http';
import moment from 'moment';

@Component({
  selector: 'app-flight-details',
  templateUrl: './flight-details.component.html'
})
export class FlightDetailsComponent extends BaseFormComponent implements OnInit {
  passportImgField: any;
  fieldsWithoutImg: Array<any> = [];
  scope: any = this;

  constructor(private routerService: Router) {
    super();
    // INFO: Switching between applicants from left panel requires below code to reload the component
    // if applicants have same status(component). This snippet should be present in constructor of each
    // component. https://github.com/angular/angular/issues/17473
    this.subs.sink = this.routerService.events.pipe(filter((event: any) => event instanceof NavigationEnd)).subscribe(() => {
      this.initBaseForm(Constants.modules.TRAVEL_DETAILS);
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
   * Fetch Primary applicant data and copy to additional applicant
   */
  async fetchPrimaryData(event: any): Promise<void> {
    if (event?.checked) {
      const data = await this.httpService
        .doGet(Constants.api.getTravelDetails, new HttpParams().set('applicationAlphId', this.primaryApplicantDetails?.applicationAlphId))
        .toPromise()
        .catch((error) => {
          this.logger.error(error);
          throw error;
        });
      if (data && data.length !== 0) {
        const controlNames = Object.keys(this.currentFormGroup.controls);
        const formValues = controlNames.reduce((o, key) => ({ ...o, [key]: data[key] }), {});
        this.currentFormGroup.patchValue(formValues);
        this.currentFormGroup.updateValueAndValidity();
      }
      this.formValueChanges();
    }
  }

  /**
   * Call visa category API and set values to form control
   */
  async callAndSetPortOfEntry(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): Promise<void> {
    const newParams = this.coreCommonService.extractAndConstructParams(params, form);

    for (const key of Object.keys(newParams)) {
      if (!newParams[key]) {
        return;
      }
    }
    const data = await this.httpService
      .doGet(Constants.cacheApi['ENTRY-PORT'], new HttpParams({ fromObject: newParams }))
      .toPromise()
      .catch((error) => {
        this.logger.error(error);
        throw error;
      });
    if (data) {
     // form.get('portOfEntry').setValue(data[0]?.id);
    }
  }

    /**
   * This method will validate length of stay based on visa category selected
   */
    validateLengthOfStay(fieldSchema: any, selectedVal: any, form: FormGroup): void {
      debugger;
      try {
        if (Number(selectedVal) > this.sessionService.getValue(STORAGE_KEYS.noOfDays)) {
          form.markAsTouched({ onlySelf: true });
          form.setErrors({ invalidLengthOfStay: true });
        } else {
          this.commonService.removeError(form, 'invalidLengthOfStay');
        }
      } catch (error) {
        this.logger.error(ERRORS.ERROR_OCCURED, error);
      }
    }
}
