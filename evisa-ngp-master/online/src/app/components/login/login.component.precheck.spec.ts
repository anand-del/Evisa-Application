import { ComponentFixture, TestBed, inject, tick, fakeAsync } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Constants, VALIDATIONS } from '@models/constants';
import FieldsSchema from '@components/login/loginSchema.json';
import { LoginComponent } from './login.component';
import { TranslateModule } from '@ngx-translate/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { RecaptchaComponent, RecaptchaModule } from 'ng-recaptcha';

describe('Component: Login', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  const loginForm = new FormGroup({
    email: new FormControl('', Validators.compose([Validators.required, Validators.pattern(VALIDATIONS.email_caps_allowed)])),
    OTP: new FormControl(''),
    residencyCode: new FormControl(null),
    missionCode: new FormControl(null)
  });

  beforeEach(() => {
    const formBuilderStub = () => ({ group: (_object) => ({}) });
    const formGroupStub = () => ({ get: (_string) => ({}), invalid: (_string) => ({}) });
    const activatedRouteStub = () => ({
      queryParams: { subscribe: (f) => f({}) }
    });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      imports: [ReactiveFormsModule, FormsModule, TranslateModule.forRoot(), HttpClientTestingModule, RouterTestingModule, RecaptchaModule],
      declarations: [LoginComponent, RecaptchaComponent],
      providers: [
        { provide: FormBuilder, useFactory: formBuilderStub },
        { provide: ActivatedRoute, useFactory: activatedRouteStub },
        { provide: FormGroup, useFactory: formGroupStub }
      ]
    });
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
  });

  xit('form invalid when empty', () => {
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    expect(component.loginForm.valid).toBeFalsy();
  });

  // it('Service injected via inject(...) and TestBed.get(...) should be the same instance', inject(
  //   [SessionService],
  //   (injectService: SessionService) => {
  //     expect(injectService).toBe(sessionTestBedService);
  //   }
  // ));

  // it('Service injected via component should be and instance of MockSessionService', () => {
  //   expect(componentSessionService instanceof MockSessionService).toBeTruthy();
  // });

  it('can load instance', () => {
    localStorage.setItem('INTERNAL_LOGIN_MECHANISM', 'false');
    expect(component).toBeTruthy();
  });

  it(`constants has default value`, () => {
    expect(component.constants).toEqual(Constants);
  });

  it(`schema has default value`, () => {
    expect(component.schema).toEqual(FieldsSchema);
  });

  describe('onEmailChange', () => {
    it('makes expected calls', () => {
      const formGroupStub: FormGroup = fixture.debugElement.injector.get(FormGroup);
      spyOn(formGroupStub, 'get').and.callThrough();
      component.onEmailChange(formGroupStub);
      expect(formGroupStub.get).toHaveBeenCalled();
    });
  });

  describe('Email', () => {
    it('Email Check - should check user email is invalid', fakeAsync(() => {
      const email = loginForm.controls['email'];
      expect(email.valid).toBeFalsy();
      loginForm.reset();
    }));

    it('Email Check - should check user email is valid', async () => {
      const email = loginForm.controls['email'];
      email.setValue('abcd@gmail.com');
      expect(email.errors).toBeNull();
      loginForm.reset();
    });

    it('Email Check - should check user email is invalid format', fakeAsync(() => {
      const email = loginForm.controls['email'];
      email.setValue('abcd@gmail.c');
      expect(email.valid).toBeFalsy();
      loginForm.reset();
    }));

    it('Email Check - should check user email has a valid format', fakeAsync(() => {
      const email = loginForm.controls['email'];
      email.setValue('abcd@gmail.com');
      expect(email.valid).toBeTruthy();
      loginForm.reset();
    }));
  });

  describe('residencyCode', () => {
    it('residencyCode Check - should check user residencyCode is invalid', fakeAsync(() => {
      const residencyCode = loginForm.controls['residencyCode'];
      expect(residencyCode.invalid).toBeFalsy();
      loginForm.reset();
    }));

    it('residencyCode Check - should check user residencyCode is valid', fakeAsync(() => {
      const residencyCode = loginForm.controls['residencyCode'];
      residencyCode.setValue('PHL');
      expect(residencyCode.valid).toBeTruthy();
      loginForm.reset();
    }));

    it('residencyCode Check - should check user residencyCode form filed errors to be a null', async () => {
      const residencyCode = loginForm.controls['residencyCode'];
      residencyCode.setValue('PHL');
      expect(residencyCode.errors).toBeNull();
      loginForm.reset();
    });
  });

  describe('missionCode', () => {
    it('missionCode Check - should check user missionCode is invalid', fakeAsync(() => {
      const missionCode = loginForm.controls['missionCode'];
      expect(missionCode.invalid).toBeFalsy();
      loginForm.reset();
    }));

    it('missionCode Check - should check user missionCode is valid', fakeAsync(() => {
      const missionCode = loginForm.controls['missionCode'];
      missionCode.setValue('CZE');
      expect(missionCode.valid).toBeTruthy();
      loginForm.reset();
    }));
  });

  describe('Password', () => {
    it('Password Check - should check user password is valid based on flag', fakeAsync(() => {
      const otp = loginForm.controls['OTP'];
      localStorage.setItem('INTERNAL_LOGIN_MECHANISM', 'false');
      const flag = JSON.parse(localStorage.getItem('INTERNAL_LOGIN_MECHANISM'));
      loginForm
        .get('OTP')
        .setValidators(
          Validators.compose(
            flag
              ? [Validators.required, Validators.pattern(VALIDATIONS.otpPattern), Validators.minLength(4), Validators.maxLength(8)]
              : [Validators.required, Validators.pattern(VALIDATIONS.passwordPattern), Validators.minLength(8), Validators.maxLength(20)]
          )
        );
      otp.setValue('qwerty@123');
      expect(otp.valid).toBeTruthy();
      loginForm.reset();
    }));

    it('Password Check - should check user password is invalid(passwordPattern does not match)', fakeAsync(() => {
      const otp = loginForm.controls['OTP'];
      const flag = JSON.parse(localStorage.getItem('INTERNAL_LOGIN_MECHANISM'));
      loginForm
        .get('OTP')
        .setValidators(
          Validators.compose(
            flag
              ? [Validators.required, Validators.pattern(VALIDATIONS.otpPattern), Validators.minLength(4), Validators.maxLength(8)]
              : [Validators.required, Validators.pattern(VALIDATIONS.passwordPattern), Validators.minLength(8), Validators.maxLength(20)]
          )
        );
      otp.setValue('qwerty');
      expect(otp.valid).toBeFalsy();
      loginForm.reset();
    }));

    it('Password Check - should check user password is invalid(password is required)', fakeAsync(() => {
      const otp = loginForm.controls['OTP'];
      const flag = JSON.parse(localStorage.getItem('INTERNAL_LOGIN_MECHANISM'));
      loginForm
        .get('OTP')
        .setValidators(
          Validators.compose(
            flag
              ? [Validators.required, Validators.pattern(VALIDATIONS.otpPattern), Validators.minLength(4), Validators.maxLength(8)]
              : [Validators.required, Validators.pattern(VALIDATIONS.passwordPattern), Validators.minLength(8), Validators.maxLength(20)]
          )
        );
      otp.setValue('');
      expect(otp.valid).toBeFalsy();
      loginForm.reset();
    }));
  });

  describe('login', () => {
    it('makes expected calls', () => {
      const formGroupStub: FormGroup = {} as any;
      spyOn(component, 'setStorageValues').and.callThrough();
      spyOn(component, 'setSecondaryStorageValues').and.callThrough();
      component.login(formGroupStub);
      expect(component.setStorageValues).not.toHaveBeenCalled();
      expect(component.setSecondaryStorageValues).not.toHaveBeenCalled();
    });
  });

  xdescribe('ngOnInit', () => {
    it('makes expected calls', () => {
      spyOn(component, 'formInit').and.callThrough();
      component.ngOnInit();
      // expect(componentSessionService.loginStatus).toBeTruthy();
      expect(component.formInit).toHaveBeenCalled();
    });
  });

  xdescribe('formInit', () => {
    it('makes expected calls', () => {
      // spyOn(componentUtilityService, 'disableBrowswerBack').and.callThrough();
      spyOn(component, 'createLoginForm').and.callThrough();
      spyOn(component, 'addValidations').and.callThrough();
      // componentSessionService.loginFlag.subscribe((value) => );

      component.formInit();
      expect(component.createLoginForm).toHaveBeenCalled();
      expect(component.addValidations).toHaveBeenCalled();
    });
  });

  describe('createLoginForm', () => {
    it('makes expected calls', () => {
      const formBuilderStub: FormBuilder = fixture.debugElement.injector.get(FormBuilder);
      spyOn(formBuilderStub, 'group').and.callThrough();
      component.createLoginForm();
      expect(formBuilderStub.group).toHaveBeenCalled();
    });
  });
});
