import { Component, OnInit } from '@angular/core';
import { Constants, VALIDATIONS, ERRORS } from '@models/constants';
import { BaseFormComponent } from '@components/base-form/base-form.component';
import { SessionService } from '@providers/services/session.service';
import { HttpParams } from '@angular/common/http';
import { FormGroup, Validators, FormBuilder, FormArray, FormControl } from '@angular/forms';
import { HttpService } from '@utilities/services/http.service';
import { UtilityService } from '@utilities/services/utility.service';
import { CoreSessionService, DFPAGEDATA } from '@vapnpm/vap-dynamic-form';
import { FieldsData, FieldsWithoutImg } from '@models/common';

@Component({
  selector: 'app-review-application',
  templateUrl: './review-application.component.html'
})
export class ReviewApplicationComponent extends BaseFormComponent implements OnInit {
  appSchemaModules: any;
  newSchema: any;
  constants: any = Constants;
  scope: any = this;
  contactForm: FormGroup;
  familyMemberForm: FormGroup;
  editable: boolean;
  orderForm: FormGroup;
  items!: FormArray;
  familyMember: FormArray;
  familyMemberData: any;
  genderList: any;
  passportTypeList: any;
  issuedByList: any;
  isMalta: boolean;
  editDropdown: boolean;

  constructor(
    private sessionServ: SessionService,
    private fb: FormBuilder,
    private httpServ: HttpService,
    private utilityServ: UtilityService,
    private coreSessionServ: CoreSessionService
  ) {
    super();

    this.familyMemberForm = new FormGroup({
      formArrayName: this.fb.array([])
    });

  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.utilityServ.disableBrowswerBack();
    this.editable = false;
    this.editDropdown = false;
    this.createContactForm();
    this.loadGender();
    this.loadPassportType();
    this.loadIssuedBy();
    this.getContactDetails();
    if (this.sessionService.tenent === 'mt') {
      this.isMalta = true;
      this.getFamilyMemberDetails();
    }
    this.getApplicationSummary();
  }

  /**
   * This method will initialize the address form
   */
  createContactForm(): void {
    this.contactForm = this.fb.group({
      nationalityISDCode: [
        { value: '', disabled: true },
        Validators.compose([Validators.required, Validators.pattern(VALIDATIONS.isdCode), Validators.minLength(1), Validators.maxLength(6)])
      ],
      mobileNumber: [
        { value: '', disabled: true },
        Validators.compose([
          Validators.required,
          Validators.pattern(VALIDATIONS.contactNumber),
          Validators.minLength(7),
          Validators.maxLength(12)
        ])
      ],
      email: [{ value: '', disabled: true }, Validators.compose([Validators.required, Validators.pattern(VALIDATIONS.email_caps_allowed)])]
    });
  }

  /**
   *  This method will enable form for editing
   */
  enableForm(): void {
    this.editable = !this.editable;
    this.setFormDisableProp();
  }

  /**
   * This method will set the disable property of the form fields
   */
  setFormDisableProp(): void {
    this.contactForm.get('nationalityISDCode')[this.editable ? 'enable' : 'disable']();
    this.contactForm.get('mobileNumber')[this.editable ? 'enable' : 'disable']();
    this.contactForm.get('email')[this.editable ? 'enable' : 'disable']();
    this.contactForm.updateValueAndValidity();
  }

  /**
   * This method will route user to specific module
   * @param routeUrl - route url
   */
  routeToPage(routeUrl: string): void {
    this.commonService.updateLeftPanel({ applicationAlphId: this.sessionServ.applicantAplhaId });
    this.commonService.routeToPostLoginModule(routeUrl);
  }

  /**
   * This method will get the contact form details and populate the same
   */
  async getContactDetails(): Promise<void> {
    await this.httpServ
      .doGet(
        Constants.api.getEligibility,
        new HttpParams()
          .set('applicationAlphId', this.sessionServ.applicantAplhaId)
          .set('applicantGroupAlphId', this.sessionServ.applicantGroupAplhaId)
      )
      .toPromise()
      .catch((err) => {
        this.logger.error(err);
        throw err;
      })
      .then((val: any) => {
       this.contactForm.patchValue(val);
      });
  }

  /**
   * This method will save the contact form details
   */
  async saveContactDetails(): Promise<void> {
    if (this.contactForm.invalid) {
      this.touchAllFields(this.contactForm);
      return;
    }
    const formDataObject = this.contactForm.getRawValue();
    formDataObject['applicationAlphId'] = this.sessionServ.applicantAplhaId;

    const response = await this.httpServ
      .doPost(Constants.api.updateApplicant, formDataObject)
      .toPromise()
      .catch((err) => {
        this.logger.error(err);
        throw err;
      });
    if (response) {
      this.editable = !this.editable;
      this.setFormDisableProp();
      this.getContactDetails();
    }
  }

  /**
   * This method will fetch the application summary from the server
   */
  async getApplicationSummary(): Promise<any> {
    try {
      this.newSchema = [];
      this.appSchemaModules = this.coreSessionServ.getAllModulesSchema();
      for (let module of this.appSchemaModules) {
        if (this.utilityServ.strictCompare(Constants.REVIEW_APP_EXCEPTION_LIST.indexOf(module?.logicalName), -1)) {
          await this.initBaseForm(module?.logicalName);
          module = Object.assign({}, this.currentModule);
          module.formLayoutType.online = 'type-5';
          if (Object.keys(Constants.reviewPage.layout).includes(this.sessionService.tenent)) {
            module.formLayoutType.online = Constants.reviewPage.layout[this.sessionService.tenent];
          }
          module.controls.map((element: FieldsWithoutImg) => {
            element.fields.map((field: FieldsData) => {
              field.readOnly = true;
              field.placeholder = '';
              return field;
            });
            return element;
          });

          module.controls = module.controls.filter(
            (v: FieldsWithoutImg) => !this.utilityServ.strictCompare(v.fields[0].fieldType, Constants.controls.Image)
          );

          this.newSchema.push(module);
        }
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will handle the post form creation activities
   * @param form - current form
   * @param checkForSavedData - flag to check if save is initiated or not
   * @param currentModule - current section
   */
  async postPageLoadActivities(formData: DFPAGEDATA, checkForSavedData?: boolean, currentModule?: any): Promise<void> {
    const resp = await this.getDataFromApiName(currentModule, Constants.GET_MODULE_DATA.getModuleData);
    formData.form.patchValue(resp);
    formData.form.updateValueAndValidity();
  }

  /**
   * This method will validate all zeros in number
   */
  checkAllZeros(event: any, form: FormGroup): void {
    try {
      if (Number(event.target.value) < 1) {
        form.get('mobileNumber').markAsTouched({ onlySelf: true });
        form.get('mobileNumber').setErrors({ min: true });
      } else {
        this.commonService.removeError(form.get('mobileNumber'), 'min');
      }
    } catch (error) {
      this.logger.error(ERRORS.ERROR_OCCURED, error);
    }
  }

  /**
   * This method will create family member form
   */
  createFamilyMemberForm() {
    const controlArray = this.familyMemberForm.get('formArrayName') as FormArray;

    Object.keys(this.familyMemberData).forEach((i) => {
      controlArray.push(
        this.fb.group({
          surName: new FormControl({ value: this.familyMemberData[i].surName, disabled: true }),
          givenName: new FormControl({ value: this.familyMemberData[i].givenName, disabled: true }),
          dateOfBirth: new FormControl({ value: new Date(this.familyMemberData[i].dateOfBirth), disabled: true }),
          genderId: new FormControl({ value: this.familyMemberData[i].Gender, disabled: true }),
          passportTypeId: new FormControl({ value: this.familyMemberData[i].passportName, disabled: true }),
          otherDocument: new FormControl({ value: this.familyMemberData[i].others, disabled: true }),
          passportNumber: new FormControl({ value: this.familyMemberData[i].passportNumber, disabled: true }),
          issueDate: new FormControl({ value: new Date(this.familyMemberData[i].issueDate), disabled: true }),
          expiryDate: new FormControl({ value: new Date(this.familyMemberData[i].expiryDate), disabled: true }),
          issuedBy: new FormControl({ value: this.familyMemberData[i].issuedByName, disabled: true })

        })
      );
    });
    this.loadGender();
  }

  /**
   * This method is used for edit
   */
  toggleEdit(i) {
    this.editable = !this.editable;
    this.editDropdown = true;
    const controlArray = this.familyMemberForm.get('formArrayName') as FormArray;
    if (controlArray.controls[i].status === 'DISABLED') {
      controlArray.controls[i].enable();
    } else {
      controlArray.controls[i].disable();
    }
  }

  /**
   * This method will get the form control state
   */
  formControlState(i) {
     const controlArray = this.familyMemberForm.get('formArrayName') as FormArray;
     return controlArray.controls[i].disabled;
  }

  /**
   * This method will call on submit
   */
  onSubmit() {
    // Here I would like to be able to access the values of the 'forms'
    console.log(this.familyMemberForm.value);
  }

  /**
   * This method will get the contact form details and populate the same
   */
  async getFamilyMemberDetails(): Promise<void> {
    await this.httpServ
      .doGet(
        Constants.api.getFamilyMemberDetails
        ,
        new HttpParams()
          .set('applicantGroupAlphId', this.sessionServ.applicantGroupAplhaId)
      )
      .toPromise()
      .catch((err) => {
        this.logger.error(err);
        throw err;
      })
      .then(async (val: any) => {
        this.familyMemberData = val;
        await this.createFamilyMemberForm();
      });
  }

  /**
   * This method will save the contact form details
   */
  async saveFamilyMemberDetails(): Promise<void> {
    if (this.familyMemberForm.invalid) {
      this.touchAllFields(this.familyMemberForm);
      return;
    }

    const formDataObject = this.familyMemberForm.getRawValue().formArrayName[0];
    formDataObject['applicantGroupAlphId'] = this.sessionServ.applicantGroupAplhaId;
    formDataObject['applicantAlphaId'] = this.sessionServ.applicantAplhaId;

    const response = await this.httpServ
      .doPost(Constants.api.updateFamilyMemberDetails, formDataObject)
      .toPromise()
      .catch((err) => {
        this.logger.error(err);
        throw err;
      });
    if (response) {
      this.editable = !this.editable;
      this.setFormDisableProp();
      this.getFamilyMemberDetails();
    }
  }

  /**
   * This methods load gender from api
   */
  loadGender(): void {
    try {
      this.httpServ.doGet(Constants.cacheApi.GENDER)
      .subscribe(response => {
      this.genderList = response;
    });
    } catch (error) {
    this.logger.error(error);
  }
}

  /**
   * This methods load passportType from api
   */
  loadPassportType(): void {
    try {
      this.httpServ.doGet(Constants.cacheApi.PASSPORTTYPE)
      .subscribe(data => {
        this.passportTypeList = data;
      });
    } catch (error) {
      this.logger.error(error);
    }
  }


  /**
   * This methods load passportType from api
   */
  loadIssuedBy(): void {
    try {
      this.httpServ.doGet(Constants.cacheApi.NATIONALITY)
      .subscribe(data => {
        this.issuedByList = data;
      });
    } catch (error) {
      this.logger.error(error);
    }
  }
}
