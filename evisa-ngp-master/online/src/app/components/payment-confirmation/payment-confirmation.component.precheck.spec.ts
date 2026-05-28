import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { PaymentApiService } from '@providers/services/payment-api.service';
import { PaymentConfirmationComponent } from './payment-confirmation.component';
import { CommonService } from '@providers/services/common.service';

xdescribe('PaymentConfirmationComponent', () => {
  let component: PaymentConfirmationComponent;
  let fixture: ComponentFixture<PaymentConfirmationComponent>;

  beforeEach(() => {
    const paymentApiServiceStub = () => ({
      constructURLBeforeLogin: { subscribe: (f) => f({}) }
    });

    const commonServiceStub = () => ({
      authorizationCheck: { subscribe: (f) => f({}) },
      paymentConfirm: { subscribe: (f) => f({}) }
    });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [PaymentConfirmationComponent],
      providers: [
        { provide: PaymentApiService, useFactory: paymentApiServiceStub },
        { provide: CommonService, useFactory: commonServiceStub }
      ]
    });
    fixture = TestBed.createComponent(PaymentConfirmationComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`isPaymentSuccess has default value`, () => {
    expect(component.isPaymentSuccess).toEqual(false);
  });
});
