import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormGroup } from '@angular/forms';
import { PaymentApiService } from '@providers/services/payment-api.service';
import { ReviewAndPaymentComponent } from './review-and-payment.component';
import { TranslateModule } from '@ngx-translate/core';

describe('ReviewAndPaymentComponent', () => {
  let component: ReviewAndPaymentComponent;
  let fixture: ComponentFixture<ReviewAndPaymentComponent>;

  beforeEach(() => {
    const matDialogStub = () => ({
      // tslint:disable-next-line: variable-name
      open: (_ReviewAndPaymentComponent, _dialogConfig) => ({
        afterClosed: () => ({ subscribe: (f) => f({}) })
      })
    });
    const paymentApiServiceStub = () => ({
      updatePaymentData: (_response) => ({})
    });
    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [ReviewAndPaymentComponent],
      providers: [
        {
          provide: MatDialogRef,
          useValue: {}
        },
        {
          provide: MAT_DIALOG_DATA,
          useValue: {} // Add any data you wish to test if it is passed/used correctly
        },
        { provide: MatDialog, useFactory: matDialogStub },
        { provide: PaymentApiService, useFactory: paymentApiServiceStub }
      ]
    });
    fixture = TestBed.createComponent(ReviewAndPaymentComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`isDisclaimerAccepted has default value`, () => {
    expect(component.isDisclaimerAccepted).toEqual(false);
  });

  it(`formSubmitAttempt has default value`, () => {
    expect(component.formSubmitAttempt).toEqual(false);
  });

  it(`applicationList has default value`, () => {
    expect(component.applicationList).toEqual([]);
  });

  it(`allowForPayment has default value`, () => {
    expect(component.allowForPayment).toEqual(true);
  });
});
