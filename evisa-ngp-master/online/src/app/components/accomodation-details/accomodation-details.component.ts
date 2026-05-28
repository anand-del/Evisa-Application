import { Component, OnInit } from '@angular/core';
import { BaseFormComponent } from '@components/base-form/base-form.component';
import { Constants, ERRORS } from '@models/constants';
import { throwError } from 'rxjs';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { HttpParams } from '@angular/common/http';

@Component({
  selector: 'app-accomodation-details',
  templateUrl: './accomodation-details.component.html'
})
export class AccomodationDetailsComponent extends BaseFormComponent implements OnInit {
  image: any;
  fieldsWithoutImg: any = [];
  scope: any = this;

  constructor(private routerService: Router) {
    super();
    // INFO: Switching between applicants from left panel requires below code to reload the component
    // if applicants have same status(component). This snippet should be present in constructor of each
    // component. https://github.com/angular/angular/issues/17473
    this.subs.sink = this.routerService.events.pipe(filter((event: any) => event instanceof NavigationEnd)).subscribe((e: any) => {
      this.initBaseForm(Constants.modules.ACCOMODATION_DETAILS);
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
  private async extractImageField(fields: Array<any>): Promise<any> {
    try {
      const image = this.coreCommonService.extractFieldOfType(Constants.controls.Image, fields);
      const fieldsWithoutImg = this.commonService.getFieldsWithoutType(Constants.controls.Image, fields);
      const resolveFn = await Promise.all([image, fieldsWithoutImg]);
      if (this.utilityService.strictCompare(resolveFn.length, 2)) {
        this.image = resolveFn[0] ? resolveFn[0]['fields'][0] : {};
        this.fieldsWithoutImg = resolveFn[1] ? resolveFn[1] : [];
      }
    } catch (error) {
      throwError(`${ERRORS.PAGE_SCHEMA_LOAD_FAILED}: ${error}`);
    }
  }
  // ------------------------------ Helper-functions ----------------------

  /**
   * Fetch Primary applicant data and copy to additional applicant
   */
  async fetchPrimaryData(event: any): Promise<void> {
    if (event?.checked) {
      const data = await this.httpService
        .doGet(Constants.api.getAccomDetails, new HttpParams().set('applicationAlphId', this.primaryApplicantDetails?.applicationAlphId))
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
     * Call sub district API and set values to form control
     */
     async callAndSetSubDistrict(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): Promise<void> {
      const newParams = this.coreCommonService.extractAndConstructParams(params, form);
      for (const key of Object.keys(newParams)) {
        if (!newParams[key]) {
          return;
        }
      }
      const data = await this.httpService
        .doGet(Constants.cacheApi['SUB-DISTRICT'], new HttpParams({ fromObject: newParams }))
        .toPromise()
        .catch((error) => {
          this.logger.error(error);
          throw error;
        });
      if (data) {
       // form.get('visaCategoryId').setValue(data[0]?.visaCategoryId);
      }
    }

        /**
     * Call state API and set values to form control
     */
        async callAndSetState(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): Promise<void> {
          const newParams = this.coreCommonService.extractAndConstructParams(params, form);
          for (const key of Object.keys(newParams)) {
            if (!newParams[key]) {
              return;
            }
          }
          const data = await this.httpService
            .doGet(Constants.cacheApi['STATE'], new HttpParams({ fromObject: newParams }))
            .toPromise()
            .catch((error) => {
              this.logger.error(error);
              throw error;
            });
          if (data) {
           // form.get('visaCategoryId').setValue(data[0]?.visaCategoryId);
          }
        }
    

    isPostalAndResidentialAddressSameFun(fieldSchema: any, selectedVal: any, form: any): void {
      try {
        if(selectedVal === 1){
            form.get('postalAddressLineTwo').setValue(form.value.residentialAddressLineTwo);
            form.get('postalAddressLineOne').setValue(form.value.residentialAddressLineOne);
        }
        else if(selectedVal === 2){
          form.get('postalAddressLineOne').setValue(null);
          form.get('postalAddressLineTwo').setValue(null);
        }
        else if(form.value.isPostalAndResidentialAddressSame === null){
          form.value.isPostalAndResidentialAddressSame = 2
          form.controls['isPostalAndResidentialAddressSame'].value = 2
        }
      } catch (error) {
        this.logger.error(error);
      }
    }


       /**
     * Call state API and set values to form control
     */
       async callAndSetZipcode(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): Promise<void> {
        const newParams = this.coreCommonService.extractAndConstructParams(params, form);
        for (const key of Object.keys(newParams)) {
          if (!newParams[key]) {
            return;
          }
        }
        const data = await this.httpService
          .doGet(Constants.cacheApi['ZIPCODE'], new HttpParams({ fromObject: newParams }))
          .toPromise()
          .catch((error) => {
            this.logger.error(error);
            throw error;
          });
        if (data) {
         // form.get('visaCategoryId').setValue(data[0]?.visaCategoryId);
        }
      }

       /**
     * Call state API and set values to form control
     */
       async callAndSetJuridiction(fieldSchema: any, selectedVal: any, form: FormGroup, params: any): Promise<void> {
        const newParams = this.coreCommonService.extractAndConstructParams(params, form);
        for (const key of Object.keys(newParams)) {
          if (!newParams[key]) {
            return;
          }
        }
        const data = await this.httpService
          .doGet(Constants.cacheApi['JURIDICTION'], new HttpParams({ fromObject: newParams }))
          .toPromise()
          .catch((error) => {
            this.logger.error(error);
            throw error;
          });
        if (data) {
          this.sessionService.saveToSession('jurisdictionId',data[0].id)
        }
      }
}
