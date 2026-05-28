import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogConfig, MatDialog } from '@angular/material/dialog';
import { CommonDialogBoxComponent } from '@components/common-dialog-box/common-dialog-box.component';
import { BaseNonDynamicComponent } from '@components/base-non-dynamic/base-non-dynamic.component';

@Component({
  selector: 'app-add-on-services-modal',
  templateUrl: './add-on-services-modal.component.html'
})
export class AddOnServicesModalComponent extends BaseNonDynamicComponent implements OnInit {
  applicantDetails: any;
  originalServiceArr: any;
  mstService: any;
  currency: any;
  applicantService: any[] = [];
  allService: any[] = [];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    private dialogRef: MatDialogRef<AddOnServicesModalComponent>
  ) {
    super();
    this.originalServiceArr = Object.assign([], data.applicantDetails?.serviceArr);
    this.applicantDetails = data.applicantDetails;
    this.mstService = data.mstService;
    this.currency = data.currency;
  }

  /**
   * Initialize the component
   */
  ngOnInit() {
    this.applicantService = [];
    this.allService = [];
    this.formatServiceList();
  }

  /**
   * This method will generate the services list based on received data
   */
  formatServiceList(): void {
    for (const service of this.mstService) {
      let isServiceAvailed = false;
      isServiceAvailed = this.applicantDetails['serviceArr'].some((el: any) => this.compareServiceVisaTypeAndVisaCategory(el, service));
      if (isServiceAvailed) {
        const cloneService = Object.assign({}, service);
        if ( cloneService.isPriority ) {
          cloneService.isMandatory = true; // if service is a priority then it is mandatory. Not removeable
        }
        this.applicantService.push(cloneService);
      } else {
        if (this.applicantDetails['serviceArr'].some((el: any) => this.compareVisaTypeAndVisaCategory(el, service))) {
          this.allService.push(service);
        }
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
   * This method will add the services as per user selection to the list
   * @param serviceId - selected service id
   */
  addService(serviceData: any): any {
    try {
      const selectedService = this.allService.find((service: any) => this.compareServiceVisaTypeAndVisaCategory(service, serviceData));
      if (!selectedService) {
        return;
      }
      selectedService['serviceFee'] = selectedService['adultfees'];
      selectedService.isPriority = false; // Manually added is remoavble
      selectedService.isMandatory = false;
      this.applicantDetails.serviceArr.push(selectedService);
      this.applicantService.push(selectedService);
      this.allService.splice(
        this.allService.findIndex((service: any) => this.compareServiceVisaTypeAndVisaCategory(service, serviceData)),
        1
      );
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will remove the services as per user selection to the list
   * @param serviceId - selected service id
   */
  removeService(serviceData: any): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.data = {
      dialogDisplay: 'small',
      closeButton: true,
      header: 'commonSections.headerLabel.label2',
      translateHeader: true,
      body: 'commonSections.pageDetails.para2',
      translateBody: true,
      rightButton: 'reviewAndPayment.buttons.button4',
      translateRightButton: true,
      leftButton: 'commonSections.buttons.button3',
      translateLeftButton: true
    };
    const dialogRef = this.dialog.open(CommonDialogBoxComponent, dialogConfig);
    dialogRef.afterClosed().subscribe((result) => {
      if (!!result) {
        const selectedService = this.applicantService.find((service) => this.compareServiceVisaTypeAndVisaCategory(service, serviceData));
        this.applicantDetails.serviceArr.splice(
          this.applicantDetails.serviceArr.findIndex((item) => this.compareServiceVisaTypeAndVisaCategory(item, serviceData)),
          1
        );
        this.applicantService.splice(
          this.applicantService.findIndex((item) => this.compareServiceVisaTypeAndVisaCategory(item, serviceData)),
          1
        );
        this.allService.push(selectedService);
      }
    });
  }

  /**
   * This method will set the final selection by the user after adding/removing services on the popup
   */
  confirmUserVASselection(): void {
    this.dialogRef.close(this.applicantDetails);
  }

  /**
   * This method will cancel the user selection done on popup
   */
  removeUserVASselection(): void {
    this.applicantDetails.serviceArr = this.originalServiceArr;
    this.formatServiceList();
    this.dialogRef.close(false);
  }
}
