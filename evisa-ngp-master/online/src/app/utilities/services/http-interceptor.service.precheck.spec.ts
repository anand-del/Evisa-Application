import { TestBed } from '@angular/core/testing';
import { HttpHandler } from '@angular/common/http';
import { HttpRequest } from '@angular/common/http';
import { SessionService } from '../../providers/services/session.service';
import { CommonService } from '../../providers/services/common.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { NetworkAwarePreloadStrategy } from '../../utilities/network-aware-preload-strategy.service';
import { UtilityService } from '../../utilities/services/utility.service';
import { CacheRequestService } from '../../utilities/services/cache-request.service';
import { HttpInterceptorService } from './http-interceptor.service';

xdescribe('HttpInterceptorService', () => {
  let service: HttpInterceptorService;

  beforeEach(() => {
    const sessionServiceStub = () => ({
      loginStatus: {},
      getUserToken: () => ({}),
      applicantGroupAplhaId: {},
      applicantAplhaId: {},
      appCultureCode: {},
      tenent: {},
      appLanguageCode: {}
    });
    const commonServiceStub = () => ({
      showAlertBar: (_arg, _arg2) => ({}),
      transalte: (_string) => ({}),
      updateLeftPanel: (_object) => ({}),
      onResponsesAlertBar: (_object) => ({}),
      logoutAndRouteToNotFound: () => ({}),
      logoutAndRouteToLogin: () => ({})
    });
    const ngxUiLoaderServiceStub = () => ({ stopAllLoader: (_string) => ({}) });
    const networkAwarePreloadStrategyStub = () => ({
      hasGoodConnection: () => ({})
    });
    const utilityServiceStub = () => ({
      extractDataFromURL: (_url, _cacheApi, _number) => ({}),
      strictCompare: (_method) => ({})
    });
    const cacheRequestServiceStub = () => ({
      get: (_req) => ({}),
      put: (_req, _arg) => ({})
    });
    TestBed.configureTestingModule({
      providers: [
        HttpInterceptorService,
        { provide: SessionService, useFactory: sessionServiceStub },
        { provide: CommonService, useFactory: commonServiceStub },
        { provide: NgxUiLoaderService, useFactory: ngxUiLoaderServiceStub },
        {
          provide: NetworkAwarePreloadStrategy,
          useFactory: networkAwarePreloadStrategyStub
        },
        { provide: UtilityService, useFactory: utilityServiceStub },
        { provide: CacheRequestService, useFactory: cacheRequestServiceStub }
      ]
    });
    service = TestBed.inject(HttpInterceptorService);
  });

  it('can load instance', () => {
    expect(service).toBeTruthy();
  });

  describe('intercept', () => {
    it('makes expected calls', () => {
      const httpHandlerStub: HttpHandler = {} as any;
      const httpRequestStub: HttpRequest<any> = {} as any;
      const commonServiceStub: CommonService = TestBed.inject(CommonService);
      const networkAwarePreloadStrategyStub: NetworkAwarePreloadStrategy = TestBed.inject(NetworkAwarePreloadStrategy);
      const utilityServiceStub: UtilityService = TestBed.inject(UtilityService);
      const cacheRequestServiceStub: CacheRequestService = TestBed.inject(CacheRequestService);
      spyOn(service, 'sendRequest').and.callThrough();
      spyOn(commonServiceStub, 'showAlertBar').and.callThrough();
      spyOn(commonServiceStub, 'transalte').and.callThrough();
      spyOn(networkAwarePreloadStrategyStub, 'hasGoodConnection').and.callThrough();
      spyOn(utilityServiceStub, 'extractDataFromURL').and.callThrough();
      spyOn(cacheRequestServiceStub, 'get').and.callThrough();
      service.intercept(httpRequestStub, httpHandlerStub);
      expect(service.sendRequest).toHaveBeenCalled();
      expect(commonServiceStub.showAlertBar).toHaveBeenCalled();
      expect(commonServiceStub.transalte).toHaveBeenCalled();
      expect(networkAwarePreloadStrategyStub.hasGoodConnection).toHaveBeenCalled();
      expect(utilityServiceStub.extractDataFromURL).toHaveBeenCalled();
      expect(cacheRequestServiceStub.get).toHaveBeenCalled();
    });
  });

  describe('modifyRequest', () => {
    it('makes expected calls', () => {
      const httpRequestStub: HttpRequest<any> = {} as any;
      const sessionServiceStub: SessionService = TestBed.inject(SessionService);
      const utilityServiceStub: UtilityService = TestBed.inject(UtilityService);
      spyOn(httpRequestStub, 'clone').and.callThrough();
      spyOn(sessionServiceStub, 'getUserToken').and.callThrough();
      spyOn(utilityServiceStub, 'strictCompare').and.callThrough();
      service.modifyRequest(httpRequestStub);
      expect(httpRequestStub.clone).toHaveBeenCalled();
      expect(sessionServiceStub.getUserToken).toHaveBeenCalled();
      expect(utilityServiceStub.strictCompare).toHaveBeenCalled();
    });
  });
});
