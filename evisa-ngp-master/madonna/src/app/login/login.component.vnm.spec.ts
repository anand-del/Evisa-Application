import { ComponentFixture, TestBed, fakeAsync } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { MasterService } from '@services/master.service';
import { UtilityService } from '@shared-utility/services/utility.service';
import { PermissionFilterService } from '@shared-utility/services/permission-filter.service';
import { DatashareService } from '@services/datashare.service';
import { SessionService } from '@services/session.service';
import { ReCaptchaV3Service } from 'ng-recaptcha';
import { NetworkAwarePreloadStrategy } from '@shared-authorization/network-aware-preload-strategy.service';
import { LoginComponent } from './login.component';
import { TranslateModule } from '@ngx-translate/core';
import { AppConstants } from '@shared-models/constants';

export class MockDatashareService extends DatashareService {}

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  const forgotForm = new FormGroup({
    employeeName: new FormControl('', [Validators.required, Validators.pattern(AppConstants.PATTERN.validName)]),
    email: new FormControl('', [Validators.required, Validators.pattern(AppConstants.PATTERN.validEmail)]),
    cultureCode: new FormControl(null, Validators.required),
    captcha: new FormControl(null, Validators.required),
    client: new FormControl(null, Validators.required)
  });

  const loginForm = new FormGroup({
    employeeName: new FormControl('', [Validators.required, Validators.pattern(AppConstants.PATTERN.validName)]),
    password: new FormControl('', [Validators.required, Validators.pattern(AppConstants.PATTERN.validPassword)]),
    cultureCode: new FormControl(null, Validators.required),
    captcha: new FormControl(null, Validators.required),
    client: new FormControl(null, Validators.required)
  });

  beforeEach(() => {
    const formBuilderStub = () => ({ group: (object) => ({}) });
    const routerStub = () => ({
      navigate: (array) => ({}),
      navigateByUrl: (url) => ({})
    });
    const masterServiceStub = () => ({
      postCall: (login, value) => ({ subscribe: (f) => f({}) })
    });
    const utilityServiceStub = () => ({
      compareValues: (arg, arg1) => ({}),
      getStorageData: (token) => ({}),
      translationService: (string1, string2) => ({}),
      setStorageData: (token, token1) => ({}),
      onResponsesAlertBar: (object) => ({})
    });
    const permissionFilterServiceStub = () => ({
      permissionObject: () => ({})
    });
    const datashareServiceStub = () => ({
      missionLanguage: String,
      updateLoginStatus: (arg) => ({}),
      selectedMenu: {}
    });
    const sessionServiceStub = () => ({
      clearSession: () => ({}),
      updateLoginStatus: (arg) => ({})
    });
    const reCaptchaV3ServiceStub = () => ({
      execute: (googlecaptcha) => ({ subscribe: (f) => f({}) })
    });
    const networkAwarePreloadStrategyStub = () => ({
      hasGoodConnection: () => ({})
    });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [LoginComponent],
      imports: [TranslateModule.forRoot()],
      providers: [
        { provide: FormBuilder, useFactory: formBuilderStub },
        { provide: Router, useFactory: routerStub },
        { provide: MasterService, useFactory: masterServiceStub },
        { provide: UtilityService, useFactory: utilityServiceStub },
        {
          provide: PermissionFilterService,
          useFactory: permissionFilterServiceStub
        },
        { provide: DatashareService, useFactory: datashareServiceStub },
        { provide: SessionService, useFactory: sessionServiceStub },
        { provide: ReCaptchaV3Service, useFactory: reCaptchaV3ServiceStub },
        {
          provide: NetworkAwarePreloadStrategy,
          useFactory: networkAwarePreloadStrategyStub
        }
      ]
    });
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`languageData has default value`, () => {
    expect(component.languageData).toEqual([]);
  });

  it(`isNetworkEnable has default value`, () => {
    expect(component.isNetworkEnable).toEqual(true);
  });

  xdescribe('ngOnInit', () => {
    it('makes expected calls', () => {
      const formBuilderStub: FormBuilder = fixture.debugElement.injector.get(FormBuilder);
      const routerStub: Router = fixture.debugElement.injector.get(Router);
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(UtilityService);
      spyOn(formBuilderStub, 'group').and.callThrough();
      spyOn(routerStub, 'navigate').and.callThrough();
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      spyOn(utilityServiceStub, 'getStorageData').and.callThrough();
      component.ngOnInit();
      expect(formBuilderStub.group).toHaveBeenCalled();
      expect(routerStub.navigate).toHaveBeenCalled();
      expect(utilityServiceStub.compareValues).toHaveBeenCalled();
      expect(utilityServiceStub.getStorageData).toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('makes expected calls', () => {
      const routerStub: Router = fixture.debugElement.injector.get(Router);
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(MasterService);
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(UtilityService);
      const permissionFilterServiceStub: PermissionFilterService = fixture.debugElement.injector.get(PermissionFilterService);
      const datashareServiceStub: DatashareService = fixture.debugElement.injector.get(DatashareService);
      const sessionServiceStub: SessionService = fixture.debugElement.injector.get(SessionService);
      spyOn(routerStub, 'navigate').and.callThrough();
      spyOn(masterServiceStub, 'postCall').and.callThrough();
      spyOn(utilityServiceStub, 'setStorageData').and.callThrough();
      spyOn(permissionFilterServiceStub, 'permissionObject').and.callThrough();
      spyOn(datashareServiceStub, 'updateLoginStatus').and.callThrough();
      spyOn(sessionServiceStub, 'updateLoginStatus').and.callThrough();
      component.login();
      expect(routerStub.navigate).not.toHaveBeenCalled();
      expect(masterServiceStub.postCall).not.toHaveBeenCalled();
      expect(utilityServiceStub.setStorageData).not.toHaveBeenCalled();
      expect(permissionFilterServiceStub.permissionObject).not.toHaveBeenCalled();
      expect(datashareServiceStub.updateLoginStatus).not.toHaveBeenCalled();
      expect(sessionServiceStub.updateLoginStatus).not.toHaveBeenCalled();
    });
  });

  describe('forgot', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(MasterService);
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(UtilityService);
      spyOn(masterServiceStub, 'postCall').and.callThrough();
      spyOn(utilityServiceStub, 'onResponsesAlertBar').and.callThrough();
      component.forgot();
      expect(masterServiceStub.postCall).not.toHaveBeenCalled();
      expect(utilityServiceStub.onResponsesAlertBar).not.toHaveBeenCalled();
    });
  });

  describe('Email', () => {
    it('Email Check - should check user email is invalid', fakeAsync(() => {
      const email = forgotForm.controls['email'];
      expect(email.valid).toBeFalsy();
      forgotForm.reset();
    }));

    it('Email Check - should check user email is invalid format', fakeAsync(() => {
      const email = forgotForm.controls['email'];
      email.setValue('abcd@gmail.c');
      expect(email.valid).toBeFalsy();
      forgotForm.reset();
    }));

    it('Email Check - should check user email is valid', async () => {
      const email = forgotForm.controls['email'];
      email.setValue('abcd@gmail.com');
      expect(email.errors).toBeNull();
      forgotForm.reset();
    });

    it('Email Check - should check user email has a valid format', fakeAsync(() => {
      const email = forgotForm.controls['email'];
      email.setValue('abcd@gmail.com');
      expect(email.valid).toBeTruthy();
      forgotForm.reset();
    }));
  });

  describe('employeeName', () => {
    it('employeeName Check - should check employeeName is invalid', fakeAsync(() => {
      const employeeName = forgotForm.controls['employeeName'];
      expect(employeeName.valid).toBeFalsy();
      forgotForm.reset();
    }));

    it('employeeName Check - should check employeeName is invalid format', fakeAsync(() => {
      const employeeName = forgotForm.controls['employeeName'];
      employeeName.setValue('13213123');
      expect(employeeName.valid).toBeFalsy();
      forgotForm.reset();
    }));

    it('employeeName Check - should check employeeName is valid', async () => {
      const employeeName = forgotForm.controls['employeeName'];
      employeeName.setValue('sushant');
      expect(employeeName.errors).toBeNull();
      forgotForm.reset();
    });

    it('employeeName Check - should check employeeName has a valid format', fakeAsync(() => {
      const employeeName = forgotForm.controls['employeeName'];
      employeeName.setValue('sushant');
      expect(employeeName.valid).toBeTruthy();
      forgotForm.reset();
    }));
  });

  describe('cultureCode', () => {
    it('cultureCode Check - should check cultureCode is invalid', fakeAsync(() => {
      const cultureCode = forgotForm.controls['cultureCode'];
      expect(cultureCode.valid).toBeFalsy();
      forgotForm.reset();
    }));

    it('cultureCode Check - should check cultureCode is valid', async () => {
      const cultureCode = forgotForm.controls['cultureCode'];
      cultureCode.setValue('code123');
      expect(cultureCode.errors).toBeNull();
      forgotForm.reset();
    });

    it('cultureCode Check - should check cultureCode has a valid format', fakeAsync(() => {
      const cultureCode = forgotForm.controls['cultureCode'];
      cultureCode.setValue('code123');
      expect(cultureCode.valid).toBeTruthy();
      forgotForm.reset();
    }));
  });

  describe('captcha', () => {
    it('captcha Check - should check captcha is invalid', fakeAsync(() => {
      const captcha = forgotForm.controls['captcha'];
      expect(captcha.valid).toBeFalsy();
      forgotForm.reset();
    }));
    it('captcha Check - should check captcha is not to be null', async () => {
      const captcha = forgotForm.controls['captcha'];
      captcha.setValue('captcha');
      expect(captcha.errors).toBeNull();
      forgotForm.reset();
    });

    it('captcha Check - should check captcha has a valid', fakeAsync(() => {
      const captcha = forgotForm.controls['captcha'];
      captcha.setValue('captcha');
      expect(captcha.valid).toBeTruthy();
      forgotForm.reset();
    }));
  });

  describe('client', () => {
    it('client Check - should check client is invalid', fakeAsync(() => {
      const client = forgotForm.controls['client'];
      expect(client.valid).toBeFalsy();
      forgotForm.reset();
    }));
    it('client Check - should check client is not to be null', async () => {
      const client = forgotForm.controls['client'];
      client.setValue('client');
      expect(client.errors).toBeNull();
      forgotForm.reset();
    });

    it('capclienttcha Check - should check client has a valid', fakeAsync(() => {
      const client = forgotForm.controls['client'];
      client.setValue('captcha');
      expect(client.valid).toBeTruthy();
      forgotForm.reset();
    }));
  });

  describe('password', () => {
    it('password Check - should check user password is invalid', fakeAsync(() => {
      const password = loginForm.controls['password'];
      expect(password.valid).toBeFalsy();
      loginForm.reset();
    }));

    it('password Check - should check user password is invalid format', fakeAsync(() => {
      const password = loginForm.controls['password'];
      password.setValue('123');
      expect(password.valid).toBeFalsy();
      loginForm.reset();
    }));

    it('password Check - should check user password is valid', async () => {
      const password = loginForm.controls['password'];
      password.setValue('Password@12345');
      expect(password.errors).toBeNull();
      loginForm.reset();
    });

    it('password Check - should check user password has a valid format', fakeAsync(() => {
      const password = loginForm.controls['password'];
      password.setValue('Password@12345');
      expect(password.valid).toBeTruthy();
      loginForm.reset();
    }));
  });
});
