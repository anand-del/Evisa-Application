import { ComponentFixture, TestBed, fakeAsync } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { NgZone } from '@angular/core';
import { ElementRef } from '@angular/core';
import { PaymentApiService } from '@providers/services/payment-api.service';
import { MatDialog } from '@angular/material/dialog';
import { FormGroup, Validators, FormControl } from '@angular/forms';
import { FormBuilder } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Constants, VALIDATIONS } from '@models/constants';
import { PaymentGatewayComponent } from './payment-gateway.component';
import { UtilityService } from '@utilities/services/utility.service';
import { BehaviorSubject } from 'rxjs';

export class MockUtiliyServie {
  // tslint:disable-next-line: completed-docs
  strictCompare() {
    return true;
  }
}

describe('PaymentGatewayComponent', () => {
  let component: PaymentGatewayComponent;
  let fixture: ComponentFixture<PaymentGatewayComponent>;

  const addressForm = new FormGroup({
    isdCode: new FormControl(
      '',
      Validators.compose([Validators.required, Validators.pattern(VALIDATIONS.isdCode), Validators.minLength(1), Validators.maxLength(6)])
    ),
    contactNumber: new FormControl(
      '',
      Validators.compose([
        Validators.required,
        Validators.pattern(VALIDATIONS.contactNumber),
        Validators.minLength(7),
        Validators.maxLength(12)
      ])
    ),
    email: new FormControl('', Validators.compose([Validators.required, Validators.pattern(VALIDATIONS.email_caps_allowed)])),
    streetAddress: new FormControl('', Validators.compose([Validators.required, Validators.pattern(VALIDATIONS.address)])),
    countryName: new FormControl(
      '',
      Validators.compose([
        Validators.required,
        Validators.pattern(VALIDATIONS.cityPattern),
        Validators.minLength(1),
        Validators.maxLength(40)
      ])
    ),
    postalCode: new FormControl(
      '',
      Validators.compose([
        Validators.required,
        Validators.pattern(VALIDATIONS.postalCode),
        Validators.minLength(1),
        Validators.maxLength(9)
      ])
    ),
    stateName: new FormControl(
      '',
      Validators.compose([
        Validators.required,
        Validators.pattern(VALIDATIONS.cityPattern),
        Validators.minLength(1),
        Validators.maxLength(40)
      ])
    ),
    cityName: new FormControl(
      '',
      Validators.compose([
        Validators.required,
        Validators.pattern(VALIDATIONS.cityPattern),
        Validators.minLength(1),
        Validators.maxLength(40)
      ])
    )
  });

  beforeEach(() => {
    const ngZoneStub = () => ({ run: (_function0) => ({}) });
    const elementRefStub = () => ({});
    const paymentApiServiceStub = () => ({
      // () => ({ subscribe: (f) => f({}) })
      paymentData: { subscribe: (f) => f({}) },
      updateAuthorisationCheck: (_arg) => ({}),
      updatePaymentConfirmation: (_arg) => ({}),
      submitPayment: (_data) => ({})
      // paymentData: new BehaviorSubject<any>(false).asObservable()
    });
    const matDialogStub = () => ({});
    const formBuilderStub = () => ({ group: (_object) => ({}) });
    const translateServiceStub = () => ({
      get: (_string) => ({ subscribe: (f) => f({}) })
    });

    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [PaymentGatewayComponent],
      providers: [
        { provide: NgZone, useFactory: ngZoneStub },
        { provide: ElementRef, useFactory: elementRefStub },
        { provide: PaymentApiService, useFactory: paymentApiServiceStub },
        { provide: MatDialog, useFactory: matDialogStub },
        { provide: FormBuilder, useFactory: formBuilderStub },
        { provide: TranslateService, useFactory: translateServiceStub },
        { provide: UtilityService, useClass: MockUtiliyServie },
        { provide: Constants, useValue: Constants }
      ]
    });
    fixture = TestBed.createComponent(PaymentGatewayComponent);
    component = fixture.componentInstance;
  });

  xit('can load instance', () => {
    expect(component).toBeTruthy();
  });

  xit(`CONSTANTS has default value`, () => {
    expect(component.CONSTANTS).toEqual(Constants);
  });

  xdescribe('ngOnInit', () => {
    it('makes expected calls', () => {
      spyOn(component, 'createAddressForm').and.callThrough();
      spyOn(component, 'loadCheckout').and.callThrough();
      spyOn(component, 'loadAdyen').and.callThrough();
      component.ngOnInit();
      expect(component.createAddressForm).toHaveBeenCalled();
      expect(component.loadCheckout).toHaveBeenCalled();
      expect(component.loadAdyen).toHaveBeenCalled();
    });
  });

  xdescribe('createAddressForm', () => {
    it('makes expected calls', () => {
      const formBuilderStub: FormBuilder = fixture.debugElement.injector.get(FormBuilder);
      spyOn(formBuilderStub, 'group').and.callThrough();
      component.createAddressForm();
      expect(formBuilderStub.group).toHaveBeenCalled();
    });
  });

  xit('Email Check -- should check user email is invalid', fakeAsync(() => {
    const email = addressForm.controls['email'];
    expect(email.valid).toBeFalsy();
  }));
});
