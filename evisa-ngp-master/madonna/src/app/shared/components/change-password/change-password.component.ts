import { Component, OnInit } from '@angular/core';
import { DatashareService } from '@services/datashare.service';
import { AppConstants } from '@shared-models/constants';
import { slideInOutAnimation } from '@shared-animation/animations';
import { FormGroup, FormControl, Validators, FormBuilder } from '@angular/forms';
import { UtilityService } from '@shared-utility/services/utility.service';
import { MasterService } from '@services/master.service';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
import { NGXLogger } from 'ngx-logger';

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  animations: [slideInOutAnimation]
})
export class ChangePasswordComponent extends UnsubscribeOnDestroyAdapter implements OnInit {
  formAttempt: boolean;
  passwordBlock: boolean;
  filterLimit = AppConstants.filterLimit;
  changePasswordForm: FormGroup;
  passwordMisMatchError: boolean;
  passwordMatchError: boolean;

  constructor(
    private dataService: DatashareService,
    private formBuilder: FormBuilder,
    public utilityService: UtilityService,
    private masterService: MasterService,
    private logger: NGXLogger
  ) {
    super();
    this.passwordBlock = false;
    this.formAttempt = false;
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.subs.sink = this.dataService.changePassword.subscribe((val: boolean) => {
      this.passwordBlock = val;
    });
    this.changePasswordForm = this.formBuilder.group({
      oldPassword: new FormControl(null, Validators.compose([Validators.required, Validators.pattern(AppConstants.PATTERN.validPassword)])),
      // tslint:disable-next-line:max-line-length
      newPassword: new FormControl(
        null,
        Validators.compose([
          Validators.required,
          this.utilityService.patternValidator(AppConstants.PATTERN.hasNumber, { hasNumber: true }),
          this.utilityService.patternValidator(AppConstants.PATTERN.hasCapitalCase, { hasCapitalCase: true }),
          this.utilityService.patternValidator(AppConstants.PATTERN.hasSmallCase, { hasSmallCase: true }),
          this.utilityService.patternValidator(AppConstants.PATTERN.hasSpecialCharacters, { hasSpecialCharacters: true }),
          Validators.minLength(8),
          Validators.pattern(AppConstants.PATTERN.validPassword)
        ])
      ),
      confirmPassword: new FormControl(
        null,
        Validators.compose([Validators.required, Validators.pattern(AppConstants.PATTERN.validPassword)])
      )
    });
  }

  /**
   * This method return boolean for error
   */
  get changePasswordError(): boolean {
    return (
      this.utilityService.hasError(this.changePasswordForm, 'newPassword', this.formAttempt, 'minlength') ||
      this.utilityService.hasError(this.changePasswordForm, 'newPassword', this.formAttempt, 'hasNumber') ||
      this.utilityService.hasError(this.changePasswordForm, 'newPassword', this.formAttempt, 'hasCapitalCase') ||
      this.utilityService.hasError(this.changePasswordForm, 'newPassword', this.formAttempt, 'hasSmallCase') ||
      this.utilityService.hasError(this.changePasswordForm, 'newPassword', this.formAttempt, 'hasSpecialCharacters')
    );
  }

  /**
   * this method sends the string to compareValues function to compare
   *  newPassword with confirmPassword.
   * @param form -changePasswordForm
   */
  onPasswordChange(form): void {
    const newPassword = form.controls['newPassword'].value;
    const confirmPassword = form.controls['confirmPassword'].value;
    this.passwordMisMatchError = this.utilityService.compareValues(newPassword, confirmPassword);
  }

  /**
   * this method makes api call for change password.
   * @param form -changePasswordForm
   */
  onSubmitForm(): void {
    try {
      this.formAttempt = true;
      if (!this.changePasswordForm.valid) {
        return;
      }
      this.subs.sink = this.masterService.postCall(AppConstants.API_URL.changePassword, this.changePasswordForm.value).subscribe(
        (response: any) => {
          this.formAttempt = false;
          this.utilityService.toastDisplay('info', response);
          this.closeFilter();
          this.resetForm();
        },
        (error) => {
          this.formAttempt = false;
          this.resetForm();
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * this method reset the form
   */
  resetForm(): void {
    this.changePasswordForm.markAsPristine();
    this.changePasswordForm.reset();
  }

  /**
   * This method emits event to close change password block
   */
  closeFilter(): void {
    this.passwordBlock = false;
    this.dataService.changePassword.next(false);
  }
}
