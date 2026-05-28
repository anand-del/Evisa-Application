import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { throwError } from 'rxjs';
import { Constants, VALIDATIONS } from '@models/constants';
import { BaseNonDynamicComponent } from '@components/base-non-dynamic/base-non-dynamic.component';
import FieldsSchema from '@components/track-status/fieldsSchema.json';

@Component({
  selector: 'app-airlines-tracking',
  templateUrl: './airlines-tracking.component.html',
  styleUrls: ['./airlines-tracking.component.css']
})

export class AirlinesTrackingComponent extends BaseNonDynamicComponent implements OnInit {
  trackstatus: FormGroup;
  trackStatus: boolean;
  applicationStatus: any;
  scope: any;
  thisScope: any = this;
  CONSTANTS: any = Constants;
  schema: any = FieldsSchema;

  constructor(private formBuilder: FormBuilder) {
    super();
    this.trackStatus = false;
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.trackstatus = this.formBuilder.group({
      visaNumber: ['', Validators.compose([Validators.required])],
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
            ? [Validators.required, Validators.pattern(VALIDATIONS.passportNoWithSpaces), Validators.minLength(5), Validators.maxLength(9)]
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

      const response = await this.httpService
        .doPost(Constants.api.trackStatusEG, form.value)
        .toPromise()
        .catch((err) => throwError(err));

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

  /**
   * This method will route user to track status screen
   */
  routeToAirlineTracking(): void {
    this.trackStatus = false;
    this.commonService.routeToAirlineTracking();
  }
}
