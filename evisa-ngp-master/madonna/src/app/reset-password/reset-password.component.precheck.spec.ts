import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { UtilityService } from '@shared-utility/services/utility.service';
import { MasterService } from '@services/master.service';
import { DatashareService } from '@services/datashare.service';
import { ReCaptchaV3Service } from 'ng-recaptcha';
import { NetworkAwarePreloadStrategy } from '@shared-authorization/network-aware-preload-strategy.service';
import { RouterTestingModule } from '@angular/router/testing';
import { ResetPasswordComponent } from './reset-password.component';
import { TranslateModule } from '@ngx-translate/core';

export class MockDatashareService extends DatashareService {}

describe('ResetPasswordComponent', () => {
  let component: ResetPasswordComponent;
  let fixture: ComponentFixture<ResetPasswordComponent>;

  beforeEach(() => {
    const formBuilderStub = () => ({ group: (object) => ({}) });
    const routerStub = () => ({
      url: { substring: () => ({}), indexOf: () => ({}) },
      navigate: (array) => ({})
    });
    const utilityServiceStub = () => ({
      compareValues: (arg, arg1) => ({}),
      patternValidator: (hasNumber, object) => ({}),
      onResponsesAlertBar: (object) => ({}),
      translationService: (string1, string2) => ({})
    });
    const masterServiceStub = () => ({
      getData: (apiUrl, dataToSend) => ({ subscribe: (f) => f({}) }),
      postCall: (apiUrl, value) => ({ subscribe: (f) => f({}) })
    });
    const datashareServiceStub = () => ({
      missionLanguage: { subscribe: (f) => f({}) }
    });
    const reCaptchaV3ServiceStub = () => ({
      execute: (googlecaptcha) => ({ subscribe: (f) => f({}) })
    });
    const networkAwarePreloadStrategyStub = () => ({
      hasGoodConnection: () => ({})
    });
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, TranslateModule.forRoot()],
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [ResetPasswordComponent],
      providers: [
        { provide: FormBuilder, useFactory: formBuilderStub },
        // { provide: Router, useFactory: routerStub },
        { provide: UtilityService, useFactory: utilityServiceStub },
        { provide: MasterService, useFactory: masterServiceStub },
        { provide: DatashareService, useClass: MockDatashareService },
        { provide: ReCaptchaV3Service, useFactory: reCaptchaV3ServiceStub },
        {
          provide: NetworkAwarePreloadStrategy,
          useFactory: networkAwarePreloadStrategyStub
        }
      ]
    });
    spyOn(ResetPasswordComponent.prototype, 'initResetForm');
    fixture = TestBed.createComponent(ResetPasswordComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`passwordMisMatchError has default value`, () => {
    expect(component.passwordMisMatchError).toEqual(false);
  });

  it(`resetPasswordCompleted has default value`, () => {
    expect(component.resetPasswordCompleted).toEqual(false);
  });

  it(`languageData has default value`, () => {
    expect(component.languageData).toEqual([]);
  });

  describe('constructor', () => {
    it('makes expected calls', () => {
      expect(ResetPasswordComponent.prototype.initResetForm).toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(UtilityService);
      spyOn(component, 'verifyUser').and.callThrough();
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      component.ngOnInit();
      expect(component.verifyUser).not.toHaveBeenCalled();
      expect(utilityServiceStub.compareValues).not.toHaveBeenCalled();
    });
  });

  describe('initResetForm', () => {
    it('makes expected calls', () => {
      const formBuilderStub: FormBuilder = fixture.debugElement.injector.get(FormBuilder);
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(UtilityService);
      spyOn(formBuilderStub, 'group').and.callThrough();
      spyOn(utilityServiceStub, 'patternValidator').and.callThrough();
      (component.initResetForm as jasmine.Spy).and.callThrough();
      component.initResetForm();
      expect(formBuilderStub.group).toHaveBeenCalled();
      expect(utilityServiceStub.patternValidator).toHaveBeenCalled();
    });
  });

  describe('verifyUser', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(MasterService);
      spyOn(masterServiceStub, 'getData').and.callThrough();
      component.verifyUser();
      expect(masterServiceStub.getData).toHaveBeenCalled();
    });
  });

  describe('onSubmitResetPasswordForm', () => {
    it('makes expected calls', () => {
      const routerStub: Router = fixture.debugElement.injector.get(Router);
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(UtilityService);
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(MasterService);
      spyOn(routerStub, 'navigate').and.callThrough();
      spyOn(utilityServiceStub, 'onResponsesAlertBar').and.callThrough();
      spyOn(masterServiceStub, 'postCall').and.callThrough();
      component.onSubmitResetPasswordForm();
      expect(routerStub.navigate).not.toHaveBeenCalled();
      expect(utilityServiceStub.onResponsesAlertBar).not.toHaveBeenCalled();
      expect(masterServiceStub.postCall).not.toHaveBeenCalled();
    });
  });
});
