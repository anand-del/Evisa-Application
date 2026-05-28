import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { throwError } from 'rxjs';
import { Constants, VALIDATIONS } from '@models/constants';
import { BaseNonDynamicComponent } from '@components/base-non-dynamic/base-non-dynamic.component';
import FieldsSchema from '@components/track-status/fieldsSchema.json';

@Component({
  selector: 'app-track-status',
  templateUrl: 'track-status.component.html'
})
export class TrackStatusComponent extends BaseNonDynamicComponent implements OnInit {
  trackstatus: FormGroup;
  trackStatus: boolean;
  gnqMission: boolean;
  seMission: boolean;
  nerMission: boolean;
  qatMission: boolean;
  applicationStatus: any;
  scope: any;
  thisScope: any = this;
  CONSTANTS: any = Constants;
  schema: any = FieldsSchema;

  constructor(private formBuilder: FormBuilder) {
    super();
    this.trackStatus = false;
    this.gnqMission = false;
    this.seMission = false;
    this.qatMission = false;
    if (localStorage.getItem('tenent') === 'ner') {
      this.nerMission = true;
    }
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.trackstatus = this.formBuilder.group({
      webRefNo: ['', Validators.compose([Validators.required, Validators.pattern(VALIDATIONS.webrefno)])],
      passportNo: [''],
      dateOfBirth: [null]
    });

    this.addValidations();
  }

  /**
   * Conditional Validations for passport number
   */
  addValidations(): void {
    this.trackstatus
      .get('passportNo')
      .setValidators(
        Validators.compose(
          this.getProductConfigFlags(Constants.GET_PRODUCT_CONFIG_FLAG.internalLoginMechanism)
            ? [Validators.required, Validators.pattern(VALIDATIONS.passportNoWithSpaces), Validators.minLength(5), Validators.maxLength(10)]
            : [Validators.required, Validators.pattern(VALIDATIONS.liftPassportNo), Validators.minLength(1), Validators.maxLength(30)]
        )
      );
  }

  /**
   * This method will track the application status
   * @param form - app details
   */
  async onTrackApplicationSubmit(form: FormGroup): Promise<void> {
    try {
      if (!form || !form.valid) {
        await this.touchAllFields(form);
        return;
      }

      let response;
      if (!this.sessionService.loginStatus) {
        response = await this.httpService
          .doPost(Constants.api.preTrackStatus, form.value)
          .toPromise()
          .catch((err) => throwError(err));
      } else {
        response = await this.httpService
          .doPost(Constants.api.trackStatus, form.value)
          .toPromise()
          .catch((err) => throwError(err));
      }

      if (!!response.applicationAlphId) {
        this.applicationStatus = response;
        this.trackStatus = true;
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will route user to login page
   */
  routeToLogin(): void {
    this.commonService.routeToLogin();
  }
}
