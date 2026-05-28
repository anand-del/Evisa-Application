import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { VisaServiceModelComponent } from '@components/visa-service-model/visa-service-model.component';
import { BaseFormComponent } from '@components/base-form/base-form.component';
import { Constants, ROUTE_NAMES } from '@models/constants';
import { FormGroup, Validators } from '@angular/forms';
import { throwError } from 'rxjs';
import { AddOnServicesModalComponent } from '@components/add-on-services-modal/add-on-services-modal.component';
import { CommonDialogBoxComponent } from '@components/common-dialog-box/common-dialog-box.component';
import { PaymentApiService } from '@providers/services/payment-api.service';
import { HttpParams } from '@angular/common/http';
import { DOCUMENT } from '@angular/common';
import { ApplicantInfo, PaymentData, ReviewData } from '@models/common';
import { AppointmentService } from '@app/providers/services/appointment.service';

@Component({
  selector: 'app-review-and-payment',
  templateUrl: './review-and-payment.component.html'
})
export class ReviewAndPaymentComponent extends BaseFormComponent implements OnInit {
  form: FormGroup = new FormGroup({});
  isDisclaimerAccepted: boolean;
  isDisclaimerAccepted1: boolean;
  isDisclaimerAccepted2: boolean;
  isDisclaimerAccepted3: boolean;
  isDisclaimerAccepted4: boolean;

  isMedicalInsurance: boolean = false;

  isSMSOpted: boolean;
  isPriority: boolean;
  paymentSummary: any;
  expressVisaCharges: any;
  formValidation: any;
  formSubmitAttempt: boolean;
  errorMessage: boolean;
  goBack: any;
  reviewData: ReviewData;
  applicationList: any[] = [];
  masterServiceList: any;
  optionalServiceList: any;
  allowForPayment: boolean;
  routeToModule: any;
  showMasterServiceList: boolean;
  showTC: boolean;
  reviewApplicants: Array<ApplicantInfo> = [];
  isPrivacyCheckBoxVisible: boolean;
  selectedDate: any;
  selectedTime: any;
  appGroupNumId: any;
  showAppointmentError: boolean;
  CONSTANTS = Constants;


  // TODO: Check if BaseForm needs to be extended
  constructor(public dialog: MatDialog, private paymentApiService: PaymentApiService, @Inject(DOCUMENT) private document,
  private appointmentService: AppointmentService) {
    super();
    this.allowForPayment = true;
    this.isDisclaimerAccepted = false;
    this.isDisclaimerAccepted1 = false;
    this.isDisclaimerAccepted2 = false;
    this.isDisclaimerAccepted3 = false;
    this.isDisclaimerAccepted4 = false;

    this.formSubmitAttempt = false;
    this.showTC = false;
    this.initBaseForm(Constants.modules.REVIEW_PAYMENT);
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.utilityService.disableBrowswerBack();
    this.initForm();
    this.showHidePrivacyCheckBox();

    this.commonService.updateLeftPanel({ applicationAlphId: this.sessionService.applicantAplhaId });

    this.subs.sink = this.sessionService.isDeleted.subscribe((status: boolean = false) => {
      if (status) {
        this.initForm();
      }
    });

  }

  /**
   * This method will fetch application status and check if the payment is allowed or not
   */
  async checkPaymentAllowed(): Promise<void> {
    try {
      this.allowForPayment = true;
      const applicants = await this.httpService
        .doGet(Constants.api.applicantList, new HttpParams().set('applicantGroupAlphId', this.sessionService.applicantGroupAplhaId))
        .toPromise()
        .catch((err) => {
          this.logger.error(err);
          throw new Error(err);
        });
      this.reviewApplicants = applicants;
      for (const applicant of applicants) {
        this.appGroupNumId = applicant.applicantGroupNumId;
        this.sessionService.setStorageValue('applicantGroupId', this.appGroupNumId);
        if (
          !(
            this.utilityService.strictCompare(applicant['statusName'], Constants.status.Disclaimer) ||
            this.utilityService.strictCompare(applicant['statusName'], Constants.status.PaymentInitiate) ||
            this.utilityService.strictCompare(applicant['statusName'], Constants.status.BookAppointment)
          )
        ) {
          this.disallowPayment(applicant);
          break;
        }
      }
    } catch (error) {
      this.logger.error(`Error Status: ${error.status}\nMessage: ${error.message}`);
    }
  }
  /**
   * this method take decision to hide or shoe Privacy check box
   */
  private async showHidePrivacyCheckBox(): Promise<void> {
    const data = await this.httpService
      .doGet(
        Constants.api.getProductConfigKeys + '/' + Constants.GET_PRODUCT_CONFIG_FLAG.showPrivacyCheckBox,
        new HttpParams().set('client', this.sessionService.tenent)
      )
      .toPromise()
      .catch((err) => {
        this.logger.error(err);
        throw err;
      })
      .then((val) => {
        this.isPrivacyCheckBoxVisible = parseInt(val.keyValue, 10) ? true : false;
      });
  }
  /**
   * This methid will disallow the payment if all data is filled
   * @param applicant - applicant data
   */
  private disallowPayment(applicant: any): void {
    try {
      this.allowForPayment = false;
      this.routeToModule = applicant;
      const foundIndex = this.reviewData['applicants'].findIndex((app: any) =>
        this.utilityService.strictCompare(app.applicationAlphId, applicant['applicationAlphId'])
      );
      this.reviewData['applicants'][foundIndex]['allowForPayment'] = false;
    } catch (error) {
      this.logger.error(error);
      throw new Error(error);
    }
  }

  /**
   * This method will navigate user to specified module
   */
  navigateToModule(): void {
    this.commonService.redirect(
      this.routeToModule['statusName'],
      this.routeToModule['applicantGroupAlphId'],
      this.routeToModule['applicationAlphId'],
      this.routeToModule['visaCategoryId'],
      this.routeToModule['visaTypeId'],
      this.routeToModule['routeId']
    );
    this.commonService.updateLeftPanel({ applicationAlphId: this.routeToModule['applicationAlphId'] });
    this.setAddApplicantFlag();
  }

  /**
   * This method handle previous route
   */
  async routePrevious(): Promise<void> {
    this.setAddApplicantFlag();
    super.routePrevious();
  }

  /**
   * This method will set the flag for show/hide of button
   */
  setAddApplicantFlag(): void {
    if (
      this.utilityService.strictCompare(
        this.sessionService.applicantAplhaId,
        this.reviewApplicants[this.reviewApplicants.length - 1]?.applicationAlphId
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
        this.reviewApplicants[0]?.applicationAlphId
      )
    ) {
      this.sessionService.updatePrimaryAppFlag(true);
    } else {
      this.sessionService.updatePrimaryAppFlag(false);
    }

    return;
  }

  /**
   * This method will initialize the form
   */
  private async initForm(): Promise<void> {
    if (this.sessionService.getStorageValue('tenent') === Constants.mission.THAI) {
      this.form = this.formBuilder.group({
        isDisclaimerAccepted: [false, Validators.requiredTrue],
        isDisclaimerAccepted1: [false, Validators.requiredTrue],
        isDisclaimerAccepted2: [false, Validators.requiredTrue],
        isDisclaimerAccepted3: [false, Validators.requiredTrue],
        isDisclaimerAccepted4: [false, Validators.requiredTrue],
        isPrivacyAccepted: [false]
      });
    } else if (this.sessionService.getStorageValue('tenent') === Constants.mission.GNQ || this.sessionService.getStorageValue('tenent') === Constants.mission.NER || this.sessionService.tenent === Constants.mission.QAT) {
      this.form = this.formBuilder.group({
        isDisclaimerAccepted: [false, Validators.requiredTrue],
        isPrivacyAccepted: [false, Validators.requiredTrue]
      });
    } else {
      this.form = this.formBuilder.group({
        isDisclaimerAccepted: [false, Validators.requiredTrue],
        isPrivacyAccepted: [false]
      });
    }
    try {
      const customerTC = this.commonService.transalte('reviewAndPayment');
      this.showTC = Object.keys(customerTC).some(key => {
        return !!(key === 'customerT&C');
      });
      this.reviewData = await this.getDataList();
      this.masterServiceList = this.reviewData.mstServiceArr;
      this.reviewData['applicants'] = await this.updateApplicantsDataWithAddedServices(
        this.reviewData['applicants'],
        this.masterServiceList
      );
      this.formatMasterServiceList();
      this.checkPaymentAllowed();
      this.selectedDate = this.sessionService.getStorageValue('selectedDate');
      this.selectedTime = this.sessionService.getStorageValue('selectedTime');
    } catch (error) {
      this.logger.error(`Error Status: ${error.status}\nMessage: ${error.message}`);
    }
  }

  /**
   * This method will update the applicants data along with added value ad services
   * @param applicantsData - applicant data
   * @param masterServiceList - master data
   */
  private updateApplicantsDataWithAddedServices(applicantsData: Array<any>, masterServiceList: Array<any>): any {
    try {
      const applicantDataCopy = JSON.parse(JSON.stringify(applicantsData));
      const storedServiceList = this.getStoredServiceList();
      for (const applicant of applicantDataCopy) {
        applicant['allowForPayment'] = true;
        const existingServices: Array<any> = applicant.serviceArr;
        for (const service of storedServiceList) {
          if (existingServices.findIndex((serv: any) => this.utilityService.strictCompare(serv.serviceId, service.serviceId)) === -1) {
            const newlyAddedService = masterServiceList.find((el: any) => this.compareServiceVisaTypeAndVisaCategory(el, service));
            if (newlyAddedService) {
              // existingServices.push(newlyAddedService); // this is adding service to which is not coming from response. So commented.
            }
          }
        }
      }
      return applicantDataCopy;
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method reform the master service list
   */
  private async formatMasterServiceList(): Promise<any> {
    try {
      const applicationList = this.reviewData['applicants'];
      const serviceList = [];
      await this.checkIfAnyOptionalService();
      for (const mstService of this.masterServiceList) {
        let isMstServiceAvailed = false;
        for (const applicant of applicationList) {
          let isServiceAvailed = false;
          isServiceAvailed = applicant['serviceArr'].some((el: any) => {
            if (this.compareServiceVisaTypeAndVisaCategory(el, mstService)) {
              serviceList.push(mstService);
              el.serviceFee = mstService.adultfees;
              return el;
            }
          });
          if ( !isMstServiceAvailed &&  isServiceAvailed ) {
            isMstServiceAvailed = true;
          }
          // if (!mstService.isPriority || !isServiceAvailed &&
          //     applicant['serviceArr'].some((el: any) => this.compareVisaTypeAndVisaCategory(el, mstService))) {
          //      isPriority = false;
          // }
        }
        mstService['isServiceAvailed'] = isMstServiceAvailed;
        // mstService['isPriority'] = isPriority;
      }
      this.storeServiceList(serviceList);
      this.calculateTotal();
    } catch (error) {
      this.logger.error(error);
      throw new Error(error);
    }
  }

  /**
   * This method will decide if "All Available Services" section need to be shown or not
   */
  private async checkIfAnyOptionalService(): Promise<void> {
    this.showMasterServiceList = false;
    this.optionalServiceList = [];
    for (const mstService of this.masterServiceList) {
      if (!mstService.isMandatory) {
        this.showMasterServiceList = true;
        this.optionalServiceList.push(mstService);
      }
    }
  }

  /**
   * compares Service id, visa type id and visa category id
   * @param serviceData - applicant's service array
   * @param masterData - master service array
   */
  compareServiceVisaTypeAndVisaCategory(serviceData: any, masterData: any): boolean {
    return (
      this.utilityService.strictCompare(serviceData.serviceId, masterData.serviceId) &&
      this.utilityService.strictCompare(serviceData.visaTypeId, masterData.visaTypeId) &&
      this.utilityService.strictCompare(serviceData.visaCategoryId, masterData.visaCategoryId)
    );
  }

  /**
   * compares visa type id and visa category id
   * @param serviceData - applicant's service array
   * @param masterData - master service array
   */
  compareVisaTypeAndVisaCategory(serviceData: any, masterData: any): boolean {
    return (
      this.utilityService.strictCompare(serviceData.visaTypeId, masterData.visaTypeId) &&
      this.utilityService.strictCompare(serviceData.visaCategoryId, masterData.visaCategoryId)
    );
  }

  /**
   * This method will fetch the pre payment data
   */
  private async getDataList(): Promise<any> {
    const data = await this.httpService
      .doGet(Constants.api.prepayment, new HttpParams().set('applicantGroupAlphId', this.sessionService.applicantGroupAplhaId))
      .toPromise()
      .catch((err) => {
        this.logger.error(err);
        throw err;
      });
    return data;
  }

  /**
   * This method will open popup containing service details
   * @param service - service
   */
  openServiceModal(service: any): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.data = {
      service,
      currency: this.reviewData['currencyCode']
    };
    const dialogRef = this.dialog.open(VisaServiceModelComponent, dialogConfig);
    dialogRef.afterClosed().subscribe((serviceData: any) => {
      this.addService(serviceData);
    });
  }

  /**
   * This method will open window for terms and conditions
   */
  async openTermsAndConditions(): Promise<void> {
    try {
      const fetchData = await this.httpService
        .doGet(Constants.api.termsAndConditions)
        .toPromise()
        .catch((err) => {
          this.logger.error(err);
          throw new Error(err);
        });
      if (this.sessionService.tenent === Constants.mission.GNQ || this.sessionService.tenent === Constants.mission.QAT || this.sessionService.tenent === Constants.mission.BRA) {
        const url = this.commonService.getStaticUrl();
        window.open(url +  '/terms-and-conditions?language=' + this.sessionService.appLanguageCode , '_blank');
      } else {
        window.open(fetchData[0]?.displayName, '_blank');
      }
    } catch (error) {
      this.logger.error(`Error Status: ${error.status}\nMessage: ${error.message}`);
    }
  }

  /**
   * This method will open window for Privacy policy
   */
  async openPrivacyPolicy(): Promise<void> {
    try {
      const fetchData = await this.httpService
        .doGet(Constants.api.termsAndConditions)
        .toPromise()
        .catch((err) => {
          this.logger.error(err);
          throw new Error(err);
        });
      if (this.sessionService.tenent === Constants.mission.QAT) {
        const url = this.commonService.getStaticUrl();
        window.open(url +  '/privacy-policy?language=' + this.sessionService.appLanguageCode , '_blank');
      } else {
        window.open(fetchData[0]?.displayName, '_blank');
      }
    } catch (error) {
      this.logger.error(`Error Status: ${error.status}\nMessage: ${error.message}`);
    }
  }

  /**
   * This method will open add disclaimer popup
   */
  async openAddDisclaimerModal(): Promise<void> {
    if (this.sessionService.tenent === Constants.mission.THAI) {
      if ( this.form.get('isDisclaimerAccepted1').value && this.form.get('isDisclaimerAccepted2').value &&
        this.form.get('isDisclaimerAccepted3').value && this.form.get('isDisclaimerAccepted4').value) {
          if ( this.selectedDate && this.selectedTime ) {
            this.showAppointmentError = false;
          } else {
            this.showAppointmentError = true;
            return;
          }
          this.openAddDisclaimer();
      } else {
        this.formSubmitAttempt = true;
        this.errorMessage = false;
        const ifSuccess = await this.checkPaymentValidations();
        if (!ifSuccess) {
          const nativeElement = document.getElementById('paymentValidationError');
          nativeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
      }
    } else {
      this.openAddDisclaimer();
    }
  }


/**
 *  This method will open add disclaimer popup
 */

    async openAddDisclaimer(): Promise<void> {
      if (!this.connectionService.hasGoodConnection()) {
        this.commonService.showAlertBar(this.commonService.transalte('login.messages.errorMessages.message1'), true);
        return;
      }
      this.formSubmitAttempt = true;
      this.errorMessage = false;

      const ifSuccess = await this.checkPaymentValidations();
      if (!ifSuccess) {
        const nativeElement = document.getElementById('paymentValidationError');
        nativeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      if (this.form.valid) {
        const dialogConfig = new MatDialogConfig();
        dialogConfig.data = {
          dialogDisplay: 'small',
          body: 'reviewAndPayment.pageDetails.para18',
          translateBody: true,
          rightButton: 'reviewAndPayment.buttons.button4',
          translateRightButton: true,
          leftButton: 'commonSections.buttons.button3',
          translateLeftButton: true
        };
        const dialogRef = this.dialog.open(CommonDialogBoxComponent, dialogConfig);
        dialogRef.afterClosed().subscribe((result: any) => {
          if (result) {
            if (this.sessionService.getStorageValue('tenent') === Constants.mission.THAI) {
              this.scheduleAppointment();
            }
            this.navToPaymentGateway();
          }
        });
      } else {
        this.form.controls['isDisclaimerAccepted'].setErrors({ required: true });
        const nativeElement = document.getElementById('isDisclaimerAccepted');
        nativeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        this.touchAllFields(this.form);
      }
    }

/**
 *  This method is for schedule a Appointment
 */
  async scheduleAppointment(): Promise<void> {
    console.log("remainingSeats====>",this.sessionService.getStorageValue('selectedremainingSeats'));
    const data = {
      applicantGroupId: Number(this.sessionService.getStorageValue('applicantGroupId')),
      allocationId: this.sessionService.getStorageValue('selectedAllocationId'),
      appointmentDate: this.sessionService.getStorageValue('selectedDate'),
      startTime: this.sessionService.getStorageValue('selectedTime')
    };
    const response: any = await this.appointmentService.scheduleAppointment(data);
    if (response && response.length > 0) {
    }
  }

  /**
   * This method will check if payment is allowed to user or not
   */
  async checkPaymentValidations(): Promise<boolean> {
    try {
      let counter = 0;
      const data = await this.httpService
        .doGet(Constants.api.getPaymentValidations, new HttpParams().set('applicantGroupAlphId', this.sessionService.applicantGroupAplhaId))
        .toPromise()
        .catch((err) => throwError(err));
      if (data?.isError) {
        for (const applicant of data?.applicants) {
          for (const orgApplicant of this.reviewData['applicants']) {
            if (this.utilityService.strictCompare(applicant?.applicationAlphId, orgApplicant?.applicationAlphId)) {
              orgApplicant['apiResponse'] = applicant;
              counter++;
              break;
            } else {
              continue;
            }
          }
        }
      } else {
        return true;
      }
      return counter > 0 ? false : true;
    } catch (error) {
      this.logger.error(`Error Status: ${error.status}\nMessage: ${error.message}`);
    }
  }

  /**
   * This method will decide the form field css
   * @param form - form data
   */
  displayFieldCss(form: FormGroup): any {
    const validData = this.touchAllFields(form);
    return {
      'form-error': validData,
      'has-feedback': validData
    };
  }

  /**
   * This method will redirect user to review application
   * @param applicantDetails - application details
   */
  redirectToReview(applicantDetails: any): void {
    this.sessionService.setApplicantAplhaId(applicantDetails?.applicationAlphId);
    const reviewRoute = this.reviewApplicants.find((obj: any) =>
      this.utilityService.strictCompare(obj.applicationAlphId, this.sessionService.applicantAplhaId)
    );
    this.sessionService.setStorageValue('temp_route_id', reviewRoute.routeId);
    this.commonService.routeToPostLoginModule(ROUTE_NAMES.REVIEW_APPLICATION);
  }

  /**
   * This method will navigate to the payment gateway
   */
  async navToPaymentGateway(): Promise<void> {
    try {
      this.storeServiceList([]);
      const paymentData = this.constructPaymentData();
      console.log("paymentData==>",paymentData);
      const response = await this.httpService
        .doPost(Constants.api.payment, paymentData)
        .toPromise()
        .catch((err) => throwError(err));
      this.paymentApiService.updatePaymentData(response);
      this.sessionService.setCurrencyCode(this.reviewData.currencyCode);
      if (!response?.pgProvider) {
        this.commonService.routeToPostLoginModule(ROUTE_NAMES.PAYMENT_CONFIRMATION);
        return;
      }
      if (response?.enableHPP) {
        this.formatPaymentRequest(response);
      } else if (response?.pgProvider === Constants.PGGATEWAY) {
        window.location.href = response.url;
      } else {
        this.commonService.routeToPostLoginModule(ROUTE_NAMES.PAYMENT_GATEWAY);
      }
    } catch (error) {
      this.logger.error(`Error Status: ${error.status}\nMessage: ${error.message}`);
    }
  }

  /**
   * This method will redirect user to external PG after successful submit
   * @param data - pg related data
   */
  formatPaymentRequest(data: any): void {
    const myForm = this.document.createElement('form');
    myForm.name = 'myForm';
    myForm.method = 'POST';
    myForm.action = data.url;
    document.body.appendChild(myForm);
    myForm.submit();
  }

  /**
   * This method will open add disclaimer popup
   */
   getServiceDescription(serviceKey: any): any {
      const servicesList = this.commonService.transalte('reviewAndPayment.serviceDetails');
      const showDes = Object.keys(servicesList).some(key => {
        return !!(key === serviceKey);
      });
      const details = (showDes) ? this.commonService.transalte('reviewAndPayment.serviceDetails.' + serviceKey) : null;
      return (details) ? ' - ' + details : '';
  }

  /**
   * This method will construct the payment data
   */
  private constructPaymentData(): PaymentData {
    try {
      console.log("this.isMedicalInsurance=>",this.isMedicalInsurance);
      const paymentData = {
        total: this.reviewData['totalAmount'].toString(),
        applicantGroupAlphId: this.sessionService.applicantGroupAplhaId,
        isPrivacyAccepted: this.form.get('isPrivacyAccepted').value
      };
      if(this.isMedicalInsurance == true){
        paymentData['includeFee'] = "1";
      }
      const applicantList = [];
      for (const application of this.reviewData['applicants']) {
        const applicantObj = {};
        const serviceArr = [];
        for (const service of application['serviceArr']) {
          serviceArr.push(service.serviceId);
        }

        applicantObj['applicationId'] = application['applicationAlphId'];
        applicantObj['serviceArr'] = serviceArr;
        applicantList.push(applicantObj);
      }
      paymentData['applicants'] = applicantList;
      paymentData['languageCode'] = this.sessionService.appLanguageCode;
      return paymentData;
    } catch (error) {
      this.logger.error(error);
      throw error;
    }
  }

  /**
   * This method will edit the services selection as per user
   * @param applicantID - id
   */
  editServices(applicantID: any): void {
    const applicantDetails = this.reviewData['applicants'].find((app: any) =>
      this.utilityService.strictCompare(app.applicationAlphId, applicantID)
    );
    const dialogConfig = new MatDialogConfig();
    dialogConfig.data = {
      applicantDetails,
      mstService: this.reviewData['mstServiceArr'],
      currency: this.reviewData['currencyCode']
    };
    const dialogRef = this.dialog.open(AddOnServicesModalComponent, dialogConfig);
    dialogRef.afterClosed().subscribe((res: any) => {
      if (res) {
        const updatedApplicant = [];
        updatedApplicant.push(res);
        this.reviewData['applicants'].map(
          (obj: any) => updatedApplicant.find(
              (o: any) => this.utilityService.strictCompare(o.applicationAlphId, obj.applicationAlphId)
          ) || obj
        );
        this.formatMasterServiceList();
      }
    });
  }

  /**
   * This method will add service as per user selection
   * @param serviceId - id
   */
  addService(serviceData: any): void {
    if (!!serviceData) {
      const selectedService = this.reviewData['mstServiceArr'].find((service: any) =>
        this.compareServiceVisaTypeAndVisaCategory(service, serviceData)
      );
      // Manually added service is removeable
      selectedService.isMandatory = false;
      selectedService.isPriority = false;
      selectedService['serviceFee'] = selectedService['adultfees'];

      const serviesList = [];
      for (const applicant of this.reviewData['applicants']) {
        if (!applicant.serviceArr.some((ser: any) => this.compareServiceVisaTypeAndVisaCategory(ser, selectedService))) {
          applicant.serviceArr.push(selectedService);
          serviesList.push(selectedService.serviceId);
        }
      }
      this.formatMasterServiceList();
    }
  }

  /**
   * This method will store service selected temporarily
   * @param serviceList - service list
   */
  private storeServiceList(serviceList: Array<any>): void {
    this.dataShareService.setAppliedServices(serviceList);
  }

  /**
   * This method will get the stored service list
   */
  private getStoredServiceList(): Array<any> {
    const storedServiceList = this.dataShareService.getAppliedServices();
    return storedServiceList;
  }

  /**
   * This method will calculate total amount payable by the user
   */
  calculateTotal(): void {
    let totalAmount = 0.0;
    for (const applicant of this.reviewData['applicants']) {
      let taxAmtCalc = 0.0;
      let serviceTotal = 0.0;
      for (const service of applicant['serviceArr']) {
        serviceTotal = +serviceTotal + +service.serviceFee;
        for (const tax of service.taxArr) {
          taxAmtCalc = tax.taxPercent && tax.taxPercent > 0 ? ((service.serviceFee / 100) * tax.taxPercent) + taxAmtCalc
                        : taxAmtCalc + tax.taxAmount;
        }
      }
      applicant.taxAmtCalc = taxAmtCalc;
      applicant.serviceTotal = serviceTotal;
      totalAmount = +totalAmount + +taxAmtCalc + +serviceTotal;
    }
    this.reviewData.totalAmount = totalAmount.toFixed(2);
  }

  async enableMedicalInsurance(): Promise<void> {
    let includeFee: any = "1";
    if(this.isMedicalInsurance == true){
      const data = await this.httpService
      .doGet(Constants.api.prepayment, new HttpParams().set('applicantGroupAlphId', this.sessionService.applicantGroupAplhaId).set('includeFee', includeFee))
      .toPromise()
      .catch((err) => {
        this.logger.error(err);
        throw err;
      });
      this.reviewData = data
      this.masterServiceList = this.reviewData.mstServiceArr;
      this.reviewData['applicants'] = await this.updateApplicantsDataWithAddedServices(
        this.reviewData['applicants'],
        this.masterServiceList
      );
    }else {
      const data = await this.httpService
      .doGet(Constants.api.prepayment, new HttpParams().set('applicantGroupAlphId', this.sessionService.applicantGroupAplhaId))
      .toPromise()
      .catch((err) => {
        this.logger.error(err);
        throw err;
      });
      this.reviewData = data
      this.masterServiceList = this.reviewData.mstServiceArr;
      this.reviewData['applicants'] = await this.updateApplicantsDataWithAddedServices(
        this.reviewData['applicants'],
        this.masterServiceList
      );
    }
  }
}
