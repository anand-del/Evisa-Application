import { TestBed } from '@angular/core/testing';
import { HttpRequest } from '@angular/common/http';
import { HttpHandler } from '@angular/common/http';
import { Router } from '@angular/router';
import { UtilityService } from '@shared-utility/services/utility.service';
import { HttpInterceptorService } from './http-interceptor.service';

describe('HttpInterceptorService', () => {
  let service: HttpInterceptorService;

  beforeEach(() => {
    const routerStub = () => ({ navigate: array => ({}) });
    const utilityServiceStub = () => ({
      translationService: (string2, string1) => ({}),
      onResponsesAlertBar: object => ({}),
      compareValues: (statusCode, number1) => ({}),
      getStorageData: mission => ({})
    });
    TestBed.configureTestingModule({
      providers: [
        HttpInterceptorService,
        { provide: Router, useFactory: routerStub },
        { provide: UtilityService, useFactory: utilityServiceStub }
      ]
    });
    service = TestBed.inject(HttpInterceptorService);
  });

  it('can load instance', () => {
    expect(service).toBeTruthy();
  });

  xdescribe('intercept', () => {
    it('makes expected calls', () => {
      const httpRequestStub: HttpRequest<any> = {} as any;
      const httpHandlerStub: HttpHandler = {} as any;
      const routerStub: Router = TestBed.inject(Router);
      const utilityServiceStub: UtilityService = TestBed.inject(UtilityService);
      // spyOn(component, 'addHeader').and.callThrough();
      spyOn(httpHandlerStub, 'handle').and.callThrough();
      spyOn(routerStub, 'navigate').and.callThrough();
      spyOn(utilityServiceStub, 'translationService').and.callThrough();
      spyOn(utilityServiceStub, 'onResponsesAlertBar').and.callThrough();
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      spyOn(utilityServiceStub, 'getStorageData').and.callThrough();
      service.intercept(httpRequestStub, httpHandlerStub);
      expect(service.addHeader).toHaveBeenCalled();
      expect(httpHandlerStub.handle).toHaveBeenCalled();
      expect(routerStub.navigate).toHaveBeenCalled();
      expect(utilityServiceStub.translationService).toHaveBeenCalled();
      expect(utilityServiceStub.onResponsesAlertBar).toHaveBeenCalled();
      expect(utilityServiceStub.compareValues).toHaveBeenCalled();
      expect(utilityServiceStub.getStorageData).toHaveBeenCalled();
    });
  });

  xdescribe('addHeader', () => {
    it('makes expected calls', () => {
      const httpRequestStub: HttpRequest<any> = {} as any;
      const utilityServiceStub: UtilityService = TestBed.inject(UtilityService);
      spyOn(httpRequestStub, 'clone').and.callThrough();
      spyOn(utilityServiceStub, 'getStorageData').and.callThrough();
      service.addHeader(httpRequestStub);
      expect(httpRequestStub.clone).toHaveBeenCalled();
      expect(utilityServiceStub.getStorageData).toHaveBeenCalled();
    });
  });
});
