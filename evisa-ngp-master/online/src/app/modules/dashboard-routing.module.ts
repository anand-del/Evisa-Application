import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { PreviewUploadDocumentModalComponent } from '@components/preview-upload-document-modal/preview-upload-document-modal.component';
import { DocumentUploadComponent } from '@components/document-upload/document-upload.component';
import { PostLoginBaseComponent } from '@components/post-login-base/post-login-base.component';
import { PassportDetailsComponent } from '@components/passport-details/passport-details.component';
import { FlightDetailsComponent } from '@components/flight-details/flight-details.component';
import { AccomodationDetailsComponent } from '@components/accomodation-details/accomodation-details.component';
import { AdditionalDetailsComponent } from '@components/additional-details/additional-details.component';
import { ReviewAndPaymentComponent } from '@components/review-and-payment/review-and-payment.component';
import { VisaServiceModelComponent } from '@components/visa-service-model/visa-service-model.component';
import { AddOnServicesModalComponent } from '@components/add-on-services-modal/add-on-services-modal.component';
import { CommonDialogBoxComponent } from '@components/common-dialog-box/common-dialog-box.component';
import { DashboardComponent } from '@components/dashboard/dashboard.component';
import { ROUTE_NAMES } from '@models/constants';
import { OnBoardingComponent } from '@components/on-boarding/on-boarding.component';
import { EligibilityCriteriaComponent } from '@components/eligibility-criteria/eligibility-criteria.component';
import { ApplicantDetailsComponent } from '@components/applicant-details/applicant-details.component';
import { LeftPanelComponent } from '@components/left-panel/left-panel.component';
import { PaymentConfirmationComponent } from '@components/payment-confirmation/payment-confirmation.component';
import { PaymentGatewayComponent } from '@components/payment-gateway/payment-gateway.component';
import { ReviewApplicationComponent } from '@components/review-application/review-application.component';
import { BaseNonDynamicComponent } from '@components/base-non-dynamic/base-non-dynamic.component';
import { BookAppointmentComponent } from '@components/book-appointment/book-appointment.component';

export const routes: Routes = [
  {
    path: '',
    component: PostLoginBaseComponent,
    children: [
      { path: ROUTE_NAMES.ELIGIBILITY_CRITERIA, component: EligibilityCriteriaComponent },
      { path: ROUTE_NAMES.DOCUMENT_UPLOAD, component: DocumentUploadComponent },
      { path: ROUTE_NAMES.PASSPORT_DETAILS, component: PassportDetailsComponent },
      { path: ROUTE_NAMES.TRAVEL_DETAILS, component: FlightDetailsComponent },
      { path: ROUTE_NAMES.ACCOMODATION_DETAILS, component: AccomodationDetailsComponent },
      { path: ROUTE_NAMES.ADDITIONAL_DETAILS, component: AdditionalDetailsComponent },
      { path: ROUTE_NAMES.REVIEW_AND_PAY, component: ReviewAndPaymentComponent },
      { path: ROUTE_NAMES.DASHBOARD, component: DashboardComponent },
      { path: ROUTE_NAMES.ADD_APPLICANT, component: OnBoardingComponent },
      { path: ROUTE_NAMES.APPLICANT_DETAILS, component: ApplicantDetailsComponent },
      { path: ROUTE_NAMES.PAYMENT_CONFIRMATION, component: PaymentConfirmationComponent },
      { path: ROUTE_NAMES.PAYMENT_GATEWAY, component: PaymentGatewayComponent },
      { path: ROUTE_NAMES.REVIEW_APPLICATION, component: ReviewApplicationComponent },
      { path: ROUTE_NAMES.ADDITIONAL_DOCUMENT, component: DocumentUploadComponent },
      { path: ROUTE_NAMES.BOOK_APPOINTMENT, component: BookAppointmentComponent }

    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  entryComponents: [
    PreviewUploadDocumentModalComponent,
    VisaServiceModelComponent,
    PaymentGatewayComponent,
    PaymentConfirmationComponent,
    AddOnServicesModalComponent,
    CommonDialogBoxComponent,
    ReviewApplicationComponent
  ],
  exports: [RouterModule]
})
export class DashboardRoutingModule {}

export const dashboardRoutingComponents: Array<any> = [
  PostLoginBaseComponent,
  DocumentUploadComponent,
  PreviewUploadDocumentModalComponent,
  PaymentConfirmationComponent,
  PassportDetailsComponent,
  FlightDetailsComponent,
  AccomodationDetailsComponent,
  AdditionalDetailsComponent,
  ReviewAndPaymentComponent,
  VisaServiceModelComponent,
  PaymentGatewayComponent,
  AddOnServicesModalComponent,
  CommonDialogBoxComponent,
  DashboardComponent,
  EligibilityCriteriaComponent,
  LeftPanelComponent,
  ReviewApplicationComponent,
  BaseNonDynamicComponent,
  ApplicantDetailsComponent,
  BookAppointmentComponent
];
