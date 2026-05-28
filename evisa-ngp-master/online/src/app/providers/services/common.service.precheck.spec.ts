import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CoreBaseFormService } from '@vapnpm/vap-dynamic-form';
import { Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { MatDialog } from '@angular/material/dialog';
import { HttpService } from '@utilities/services/http.service';
import { SessionService } from './session.service';
import { UtilityService } from '@utilities/services/utility.service';
import { CoreSessionService } from '@vapnpm/vap-dynamic-form';
import { CoreDataShareService } from '@vapnpm/vap-dynamic-form';
import { CoreCommonService } from '@vapnpm/vap-dynamic-form';
import { TranslateService } from '@ngx-translate/core';
import { CommonService } from './common.service';

export class MockSessionService extends SessionService {}
export class MockCommonService extends CommonService {}

export class MockUtilityService {
  // tslint:disable-next-line: completed-docs
  strictCompare() {
    return true;
  }
}

describe('CommonService', () => {
  let service: CommonService;

  beforeEach(() => {
    const routerStub = () => ({ navigate: (_array) => ({}) });
    const ngxUiLoaderServiceStub = () => ({ stopAllLoader: (_string) => ({}) });
    const matDialogStub = () => ({});
    const httpServiceStub = () => ({
      doPost: (_logout, _object) => ({
        toPromise: () => ({ catch: () => ({ then: () => ({}) }) })
      }),
      doGet: (_arg) => ({
        toPromise: () => ({ then: () => ({ catch: () => ({ keyValue: {} }) }) })
      }),
      doCheck: (_applicantStatus, _get, _params) => ({
        toPromise: () => ({ then: () => ({}) })
      })
    });
    const sessionServiceStub = () => ({
      tenent: {},
      appLanguageCode: {},
      updateLoginStatus: (_arg) => ({}),
      clearSession: () => ({}),
      clearLocalStorage: () => ({}),
      loginStatus: {},
      setApplicantAplhaId: (_applicationAlphId) => ({}),
      setApplicantGroupAplhaId: (_applicantGroupAlphId) => ({}),
      setCurrApplicantVisaCategory: (_visaCategoryId) => ({}),
      setCurrApplicantVisaType: (_visaTypeId) => ({}),
      setRouteId: (_routeId) => ({}),
      setStorageValue: (_string, _routeId) => ({}),
      updateTokenOnRegistration: (_arg) => ({}),
      saveFullApplicationSchemaInBrowser: (_domainFiltered) => ({}),
      loggedInUsingEmail: {},
      loggedInFromModule: {},
      getStorageValue: (_staticBaseUrl) => ({}),
      applicantAplhaId: {},
      applicantGroupAplhaId: {},
      applicationStatus: { toLowerCase: () => ({}) }
    });
    const utilityServiceStub = () => ({
      strictCompare: (_moduleName, _allowCopyTravel) => ({})
    });
    const coreSessionServiceStub = () => ({
      getAllModulesSchema: () => ({}),
      saveApplicationSchemaInBrowser: (_domainFiltered) => ({})
    });
    const coreDataShareServiceStub = () => ({
      formDataWithModuleName: {
        controls: {
          errors: {},
          setErrors: () => ({}),
          valid: {},
          status: {},
          value: {}
        },
        getRawValue: () => ({})
      }
    });
    const coreCommonServiceStub = () => ({
      moduleAccessibilityFilter: (_appSchema) => ({}),
      visaTypeAccessibilityFilter: (_applicationSchema, _bucketId, _selectedValue) => ({}),
      getBucketIdFromValue: (_params, _selectedValue) => ({})
    });
    const translateServiceStub = () => ({
      get: (_msg) => ({ subscribe: (f) => f({}) })
    });
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        CommonService,
        { provide: Router, useFactory: routerStub },
        { provide: NgxUiLoaderService, useFactory: ngxUiLoaderServiceStub },
        { provide: MatDialog, useFactory: matDialogStub },
        { provide: HttpService, useFactory: httpServiceStub },
        { provide: SessionService, useFactory: sessionServiceStub },
        { provide: UtilityService, useClass: MockUtilityService },
        // { provide: CommonService, useFactory: comm },
        { provide: CoreSessionService, useFactory: coreSessionServiceStub },
        { provide: CoreDataShareService, useFactory: coreDataShareServiceStub },
        { provide: CoreCommonService, useFactory: coreCommonServiceStub },
        { provide: TranslateService, useFactory: translateServiceStub }
      ]
    });
    service = TestBed.inject(CommonService);
  });

  it('can load instance', () => {
    expect(service).toBeTruthy();
  });

  xdescribe('loadApplicationSchema', () => {
    it('makes expected calls', () => {
      const coreBaseFormServiceStub: CoreBaseFormService = {} as any;
      spyOn(coreBaseFormServiceStub, 'getApplicationSchema').and.callThrough();
      service.loadApplicationSchema(coreBaseFormServiceStub);
      expect(coreBaseFormServiceStub.getApplicationSchema).toHaveBeenCalled();
    });
  });

  describe('routeToDashboard', () => {
    it('makes expected calls', () => {
      const routerStub: Router = TestBed.inject(Router);
      spyOn(routerStub, 'navigate').and.callThrough();
      service.routeToDashboard();
      expect(routerStub.navigate).toHaveBeenCalled();
    });
  });

  describe('routeToPaymentConfirmation', () => {
    it('makes expected calls', () => {
      const routerStub: Router = TestBed.inject(Router);
      spyOn(routerStub, 'navigate').and.callThrough();
      service.routeToPaymentConfirmation();
      expect(routerStub.navigate).toHaveBeenCalled();
    });
  });

  describe('routeToLogin', () => {
    it('makes expected calls', () => {
      const routerStub: Router = TestBed.inject(Router);
      spyOn(routerStub, 'navigate').and.callThrough();
      service.routeToLogin();
      expect(routerStub.navigate).toHaveBeenCalled();
    });
  });

  describe('routeToNotFound', () => {
    it('makes expected calls', () => {
      const routerStub: Router = TestBed.inject(Router);
      spyOn(routerStub, 'navigate').and.callThrough();
      service.routeToNotFound();
      expect(routerStub.navigate).toHaveBeenCalled();
    });
  });

  describe('routeToOnBoarding', () => {
    it('makes expected calls', () => {
      const routerStub: Router = TestBed.inject(Router);
      spyOn(routerStub, 'navigate').and.callThrough();
      service.routeToOnBoarding();
      expect(routerStub.navigate).toHaveBeenCalled();
    });
  });

  describe('routeToTrackStatus', () => {
    it('makes expected calls', () => {
      const routerStub: Router = TestBed.inject(Router);
      spyOn(routerStub, 'navigate').and.callThrough();
      service.routeToTrackStatus();
      expect(routerStub.navigate).toHaveBeenCalled();
    });
  });

  describe('clearStorage', () => {
    it('makes expected calls', () => {
      const sessionServiceStub: SessionService = TestBed.inject(SessionService);
      spyOn(sessionServiceStub, 'updateLoginStatus').and.callThrough();
      spyOn(sessionServiceStub, 'clearSession').and.callThrough();
      spyOn(sessionServiceStub, 'clearLocalStorage').and.callThrough();
      service.clearStorage();
      expect(sessionServiceStub.updateLoginStatus).toHaveBeenCalled();
      expect(sessionServiceStub.clearSession).toHaveBeenCalled();
      expect(sessionServiceStub.clearLocalStorage).toHaveBeenCalled();
    });
  });

  xdescribe('logoutAndRouteToLogin', () => {
    it('makes expected calls', () => {
      const ngxUiLoaderServiceStub: NgxUiLoaderService = TestBed.inject(NgxUiLoaderService);
      const httpServiceStub: HttpService = TestBed.inject(HttpService);
      spyOn(service, 'clearStorage').and.callThrough();
      spyOn(service, 'routeToLogin').and.callThrough();
      spyOn(ngxUiLoaderServiceStub, 'stopAllLoader').and.callThrough();
      spyOn(httpServiceStub, 'doPost').and.callThrough();
      service.logoutAndRouteToLogin();
      expect(service.clearStorage).toHaveBeenCalled();
      expect(service.routeToLogin).toHaveBeenCalled();
      expect(ngxUiLoaderServiceStub.stopAllLoader).toHaveBeenCalled();
      expect(httpServiceStub.doPost).toHaveBeenCalled();
    });
  });

  xdescribe('logoutAndRouteToNotFound', () => {
    it('makes expected calls', () => {
      const ngxUiLoaderServiceStub: NgxUiLoaderService = TestBed.inject(NgxUiLoaderService);
      const httpServiceStub: HttpService = TestBed.inject(HttpService);
      spyOn(service, 'clearStorage').and.callThrough();
      spyOn(service, 'routeToNotFound').and.callThrough();
      spyOn(ngxUiLoaderServiceStub, 'stopAllLoader').and.callThrough();
      spyOn(httpServiceStub, 'doPost').and.callThrough();
      service.logoutAndRouteToNotFound();
      expect(service.clearStorage).toHaveBeenCalled();
      expect(service.routeToNotFound).toHaveBeenCalled();
      expect(ngxUiLoaderServiceStub.stopAllLoader).toHaveBeenCalled();
      expect(httpServiceStub.doPost).toHaveBeenCalled();
    });
  });

  describe('getStaticUrl', () => {
    it('makes expected calls', () => {
      const sessionServiceStub: SessionService = TestBed.inject(SessionService);
      spyOn(sessionServiceStub, 'getStorageValue').and.callThrough();
      service.getStaticUrl();
      expect(sessionServiceStub.getStorageValue).toHaveBeenCalled();
    });
  });

  xdescribe('autoSave', () => {
    it('makes expected calls', () => {
      const httpServiceStub: HttpService = TestBed.inject(HttpService);
      const utilityServiceStub: UtilityService = TestBed.inject(UtilityService);
      spyOn(service, 'getApplicationStatus').and.callThrough();
      spyOn(service, 'updateLeftPanel').and.callThrough();
      spyOn(httpServiceStub, 'doPost').and.callThrough();
      spyOn(utilityServiceStub, 'strictCompare').and.callThrough();
      service.autoSave();
      expect(service.getApplicationStatus).toHaveBeenCalled();
      expect(service.updateLeftPanel).toHaveBeenCalled();
      expect(httpServiceStub.doPost).toHaveBeenCalled();
      expect(utilityServiceStub.strictCompare).toHaveBeenCalled();
    });
  });

  describe('getApplicationStatus', () => {
    it('makes expected calls', () => {
      const httpServiceStub: HttpService = TestBed.inject(HttpService);
      spyOn(httpServiceStub, 'doCheck').and.callThrough();
      service.getApplicationStatus();
      expect(httpServiceStub.doCheck).toHaveBeenCalled();
    });
  });
});
