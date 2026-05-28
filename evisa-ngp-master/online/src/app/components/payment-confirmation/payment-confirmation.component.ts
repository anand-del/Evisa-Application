import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ROUTE_NAMES, Constants, VFS_GLOBAL_CONTACT_URL } from '@models/constants';
import { PaymentApiService } from '@providers/services/payment-api.service';
import { HttpParams } from '@angular/common/http';
import { BaseNonDynamicComponent } from '@components/base-non-dynamic/base-non-dynamic.component';
import { NgxUiLoaderService } from 'ngx-ui-loader';

@Component({
  selector: 'app-payment-confirmation',
  templateUrl: './payment-confirmation.component.html'
})
export class PaymentConfirmationComponent extends BaseNonDynamicComponent implements OnInit {
  isPaymentSuccess: boolean;
  paymentSummary: any = {};
  showPaymentConfimation: boolean;
  trackStatus: string = this.commonService.constructURLBeforeLogin(ROUTE_NAMES.TRACK_STATUS);
  url: string = VFS_GLOBAL_CONTACT_URL;

  constructor(private apiService: PaymentApiService, private ngxUiLoaderService: NgxUiLoaderService, private route: ActivatedRoute) {
    super();
    this.isPaymentSuccess = false;
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.utilityService.disableBrowswerBack();
    this.subs.sink = this.apiService.authorizationCheck.subscribe((data: boolean) => {
      this.isPaymentSuccess = data;
      if (this.isPaymentSuccess) {
        this.ngxUiLoaderService.start();
        setTimeout(() => {
          this.getSummary();
          if (this.sessionService.getStorageValue('tenent') === 'thai') {
            this.confirmAppointment();
          }
        }, 30000);
      }
    });
    this.subs.sink = this.apiService.paymentConfirm.subscribe((data: boolean) => {
      this.showPaymentConfimation = data;
    });
  }

  /**
   * This function will call confirm appointment
   * @returns api return status object
   */
   async confirmAppointment(): Promise<void> {
    const paramsObj = this.route.snapshot.queryParamMap.keys;
    const httpParams = {};
    httpParams['applicantGroupNumId'] = Number(this.sessionService.getStorageValue('applicantGroupId'));
    const data = await this.httpService
        .doPost(Constants.api.confirmAppointment, httpParams)
        .toPromise()
        .catch((err) => {
          throw err;
        });

    return data;
  }

  /**
   * This function will call submit pg payment to update the status
   * @returns api return status object
   */
  async postPgPayment(): Promise<void> {
    const paramsObj = this.route.snapshot.queryParamMap.keys;
    const httpParams = {};
    httpParams['applicantGroupAlphId'] = this.sessionService.applicantGroupAplhaId;
    // Set all the values to http params
    for (const eleVal of paramsObj) {
    // for (let k = 0 ; k < paramsObj.length; k++) {
        // const eleVal = paramsObj[k];
        httpParams[eleVal] = this.route.snapshot.queryParamMap.get(eleVal);
    }
    const data = await this.httpService
        .doPost(Constants.api.submitPgPayment, httpParams)
        .toPromise()
        .catch((err) => {
          throw err;
        });

    return data;
  }

  /**
   * This method will get the summary of payment
   */
  async getSummary(): Promise<void> {
    try {
      if ( this.route.snapshot.queryParamMap.keys.includes('RequestRefNo') ) {
        const result = await this.postPgPayment();
      }

      const data = await this.httpService
        .doGet(Constants.api.postPayment, new HttpParams().set('applicantGroupAlphId', this.sessionService.applicantGroupAplhaId))
        .toPromise()
        .catch((err) => {
          throw err;
        });
      if (data) {
        if (!data.transactionId) {
          this.isPaymentSuccess = false;
        }
        this.paymentSummary = data;
        this.paymentSummary['applicationGroupId'] = this.sessionService.applicantGroupAplhaId;
      }
      this.ngxUiLoaderService.stop();
    } catch (error) {
      this.isPaymentSuccess = false;
      this.paymentSummary = {};
      this.logger.error(`Error Status: ${error.status}\nMessage: ${error.message}`);
      this.ngxUiLoaderService.stop();
    }
  }

  /**
   * This method will navigate the user to review and payment screen in case of
   * unsuccessful payment
   */
  navigate(): void {
    this.commonService.routeToPostLoginModule(ROUTE_NAMES.REVIEW_AND_PAY);
  }

  /**
   * This method will navigate user to dashboard
   */
  navigateToDashboard(): void {
    this.commonService.routeToDashboard();
  }
}
