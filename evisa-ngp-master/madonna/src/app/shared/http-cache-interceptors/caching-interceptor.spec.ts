import { TestBed } from '@angular/core/testing';
import { HttpRequest } from '@angular/common/http';
import { HttpHandler } from '@angular/common/http';
import { CacheMapService } from './cache-map.service';
import { CachingInterceptor } from './caching-interceptor';

describe('CachingInterceptor', () => {
  let service: CachingInterceptor;

  beforeEach(() => {
    const cacheMapServiceStub = () => ({
      get: req => ({}),
      put: (req, event) => ({})
    });
    TestBed.configureTestingModule({
      providers: [
        CachingInterceptor,
        { provide: CacheMapService, useFactory: cacheMapServiceStub }
      ]
    });
    service = TestBed.inject(CachingInterceptor);
  });

  it('can load instance', () => {
    expect(service).toBeTruthy();
  });

  xdescribe('intercept', () => {
    it('makes expected calls', () => {
      const httpRequestStub: HttpRequest<any> = {} as any;
      const httpHandlerStub: HttpHandler = {} as any;
      const cacheMapServiceStub: CacheMapService = TestBed.inject(
        CacheMapService
      );
      spyOn(httpHandlerStub, 'handle').and.callThrough();
      spyOn(cacheMapServiceStub, 'get').and.callThrough();
      spyOn(cacheMapServiceStub, 'put').and.callThrough();
      service.intercept(httpRequestStub, httpHandlerStub);
      expect(httpHandlerStub.handle).toHaveBeenCalled();
      expect(cacheMapServiceStub.get).toHaveBeenCalled();
      expect(cacheMapServiceStub.put).toHaveBeenCalled();
    });
  });
});
