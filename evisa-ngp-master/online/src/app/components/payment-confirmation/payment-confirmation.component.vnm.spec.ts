import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { PaymentApiService } from '@providers/services/payment-api.service';
import { PaymentConfirmationComponent } from './payment-confirmation.component';

describe('PaymentConfirmationComponent', () => {
  let component: PaymentConfirmationComponent;
  let fixture: ComponentFixture<PaymentConfirmationComponent>;

  beforeEach(() => {
    const paymentApiServiceStub = () => ({
      authorizationCheck: { subscribe: (f) => f({}) },
      paymentConfirm: { subscribe: (f) => f({}) }
    });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [PaymentConfirmationComponent],
      providers: [{ provide: PaymentApiService, useFactory: paymentApiServiceStub }]
    });
    fixture = TestBed.createComponent(PaymentConfirmationComponent);
    component = fixture.componentInstance;
  });

  xit('can load instance', () => {
    expect(component).toBeTruthy();
  });

  xit(`isPaymentSuccess has default value`, () => {
    expect(component.isPaymentSuccess).toEqual(false);
  });
});
