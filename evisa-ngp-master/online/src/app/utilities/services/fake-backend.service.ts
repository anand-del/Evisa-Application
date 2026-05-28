import { Injectable } from '@angular/core';
import { HttpRequest, HttpResponse, HttpHandler, HttpEvent, HttpInterceptor, HTTP_INTERCEPTORS } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { delay, mergeMap, materialize, dematerialize, tap, map } from 'rxjs/operators';
import { Constants } from '@models/constants';
import MockSchema from '@mocks/mock-schema.json';
// import TranslationUS from '@translations/en-US.json';
// import TranslationCH from '@translations/zh-CN.json';

// tslint:disable: completed-docs
// tslint:disable: no-shadowed-variable
@Injectable({
  providedIn: 'root'
})
export class FakeBackendService implements HttpInterceptor {
  constructor() {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const { url, method, headers, body } = request;
    // wrap in delayed observable to simulate server api call
    // call materialize and dematerialize to ensure delay even if an error is thrown
    //  (https://github.com/Reactive-Extensions/RxJS/issues/648)
    return of(null).pipe(mergeMap(handleRoute)).pipe(materialize()).pipe(delay(500)).pipe(dematerialize());

    // tslint:disable-next-line: cyclomatic-complexity
    function handleRoute() {
      switch (true) {
        case url.endsWith(Constants.schema.onBoarding) && method === 'GET':
          return getOnBoardingSchema();
        case url.endsWith(Constants.schema.germanyForm) && method === 'GET':
          return getFormsSchema();
        case url.endsWith(Constants.schema.postLogin) && method === 'GET':
          return getModules();

        default:
          // pass through any requests not handled above
          return next.handle(request);
        // return ok([]);
      }
    }

    // route functions
    function getModules() {
      return ok(MockSchema.vietnam);
    }

    function getOnBoardingSchema() {
      return ok(MockSchema.onBoarding);
    }

    function getFormsSchema() {
      return ok(MockSchema.germanyForm);
    }
    // helper functions

    function ok(body?: any) {
      return of(new HttpResponse({ status: 200, body }));
    }
  }
}

// tslint:disable-next-line: variable-name
export const FakeBackendProvider = {
  // use fake backend in place of Http service for backend-less development
  provide: HTTP_INTERCEPTORS,
  useClass: FakeBackendService,
  multi: true
};
