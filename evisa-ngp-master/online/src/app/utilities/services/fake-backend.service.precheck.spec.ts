import { TestBed } from '@angular/core/testing';
import { HttpRequest } from '@angular/common/http';
import { HttpHandler } from '@angular/common/http';
import { FakeBackendService } from './fake-backend.service';

describe('FakeBackendService', () => {
  let service: FakeBackendService;

  const httpHandlerStub = () => ({
    handle: (_string) => ({})
  });
  const httpRequestStub = () => ({ url: (_string) => ({}) });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        FakeBackendService,
        { provide: HttpHandler, useFactory: httpHandlerStub },
        { provide: HttpRequest, useFactory: httpRequestStub }
      ]
    });
    service = TestBed.inject(FakeBackendService);
  });

  it('can load instance', () => {
    expect(service).toBeTruthy();
  });

  describe('intercept', () => {
    it('makes expected calls', () => {
      // const httpRequestStub: HttpRequest<any> = <any>{ url: 'test.onBoarding', method: 'GET' };
      // tslint:disable-next-line: no-shadowed-variable
      const httpRequestStub: HttpRequest<any> = {} as any;
      // tslint:disable-next-line: no-shadowed-variable
      const httpHandlerStub: HttpHandler = { handle: (_string) => ({}) } as any;

      spyOn(httpHandlerStub, 'handle').and.callThrough();

      service.intercept(httpRequestStub, httpHandlerStub);
      expect(httpHandlerStub.handle).not.toHaveBeenCalled();
    });
  });
});
