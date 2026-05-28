import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { SessionService } from '@providers/services/session.service';
import { CommonService } from '@providers/services/common.service';
import { environment } from '@environments/environment';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { NetworkAwarePreloadStrategy } from '@utilities/network-aware-preload-strategy.service';
import { UtilityService } from '@utilities/services/utility.service';
import { CacheRequestService } from '@utilities/services/cache-request.service';
import { Constants } from '@models/constants';

@Injectable({
  providedIn: 'root'
})
export class HttpInterceptorService implements HttpInterceptor {
  constructor(
    private sessionService: SessionService,
    private commonService: CommonService,
    private ngxUiLoaderService: NgxUiLoaderService,
    private connectionService: NetworkAwarePreloadStrategy,
    private utilityService: UtilityService,
    private cacheRequestService: CacheRequestService
  ) {}

  // TODO: Add interceptor for caching http request.
  // INFO: https://medium.com/@dilanthaprasanjith/caching-http-requests-with-rxjs-in-angular-9f7fa44387ce
  /**
   * This method will intercept all the http calls and update header with required info i.e. token
   * and send the request
   * Handle errors if any
   * @param req - originally received request
   * @param next - updated request to send
   */
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const cacheUrl: string = this.utilityService.extractDataFromURL(req.url, Constants.cacheApi, 6);
    if (!cacheUrl) {
      return this.sendRequest(req, next);
    }
    const cachedResponse = this.cacheRequestService.get(req);
    if (cachedResponse) {
      return of(cachedResponse);
    }
    return this.sendRequest(req, next, true);
  }

  /**
   * This method will intercept all the http calls and update header with required info
   * @param req received request
   * @param next updated request to send
   * @param cache cache flag
   */
  sendRequest(req: HttpRequest<any>, next: HttpHandler, cache: boolean = false): Observable<HttpEvent<any>> {
    return next.handle(this.modifyRequest(req)).pipe(
      map((resp: any) => {
        if (cache) {
          this.cacheRequestService.put(req, this.modifyResponse(resp));
        }
        return this.modifyResponse(resp);
      }),
      catchError((error: HttpErrorResponse) => this.handleError(error))
    );
  }

  /**
   * This method will modify header with required token and other info
   * @param req - received http request
   */
  // tslint:disable-next-line: cyclomatic-complexity
  modifyRequest(req: HttpRequest<any>): HttpRequest<any> {
    if (req.url.includes('freegeoip')) {
      return req.clone();
    }
    if (this.sessionService.loginStatus || req.url.endsWith('get-schema')) {
      req = req.clone({ headers: req.headers.set('authorization', this.sessionService.getUserToken()) });
      if (req.url.endsWith('logout')) {
        req = req.clone({ body: { ...req.body, source: navigator.userAgent } });
      }
      if (req.url.endsWith('submit-applicant-details') || req.url.endsWith('submit-accommodation') || req.url.endsWith('save-draft')) {
        req = req.clone({ body: { ...req.body, applicantGroupAlphId: this.sessionService.applicantGroupAplhaId } });
        req = req.clone({ body: { ...req.body, applicationAlphId: this.sessionService.applicantAplhaId } });
      } else if (req.url.endsWith('travel') || req.url.endsWith('passport') || req.url.endsWith('submit-additional-details')) {
        req = req.clone({ body: { ...req.body, applicationAlphId: this.sessionService.applicantAplhaId } });
      } else if (req.url.indexOf('/document/get-document-module-buffer') > -1) {
        req = req.clone({
          responseType: 'arraybuffer'
        });
      } else if (req.url.endsWith('document')) {
        if (this.utilityService.strictCompare(req.method, 'POST')) {
          req = req.clone({ withCredentials: false });
        }
        if (this.utilityService.strictCompare(req.method, 'GET')) {
          req = req.clone({
            headers: req.headers.set('Content-Type', 'application/json'),
            responseType: 'blob'
          });
        }
      } else if (
        req.url.endsWith('/payment/download') ||
        req.url.endsWith('/evoa/get-application-evisa') ||
        req.url.endsWith('/dashboard/download') ||
        req.url.endsWith('/document/application-form')
      ) {
        req = req.clone({
          responseType: 'blob'
        });
      }
    } else {
      if (
        req.url.endsWith('get-applications-status') ||
        req.url.endsWith('get-pending-documents') ||
        req.url.endsWith('document') ||
        req.url.endsWith('complete') ||
        req.url.endsWith('get-document-module-buffer')
      ) {
        req = req.clone({ headers: req.headers.set('authorization', this.sessionService.getUserToken()) });
        if (req.url.endsWith('document')) {
          if (this.utilityService.strictCompare(req.method, 'POST')) {
            req = req.clone({ withCredentials: false });
          }
          if (this.utilityService.strictCompare(req.method, 'GET')) {
            req = req.clone({
              headers: req.headers.set('Content-Type', 'application/json'),
              responseType: 'blob'
            });
          }
        } else if (req.url.endsWith('get-document-module-buffer')) {
          req = req.clone({
            responseType: 'arraybuffer'
          });
        }
        return req;
      }
      if (req.url.endsWith('pre-track-status') || req.url.endsWith('pre-nationality') || req.url.endsWith('airlines-tracking')) {
        req = req.clone({
          setParams: {
            cultureCode: this.sessionService.appCultureCode ? this.sessionService.appCultureCode : environment.defaultCultureCode,
            client: this.sessionService.tenent
          }
        });
      }
      if (req.url.endsWith('login') || req.url.endsWith('verify-otp')) {
        req = req.clone({ body: { ...req.body, source: navigator.userAgent, languageCode: this.sessionService.appLanguageCode } });
      }
      if (req.url.endsWith('generate-otp')) {
        req = req.clone({ body: { ...req.body, languageCode: this.sessionService.appLanguageCode } });
      }
      if (req.url.endsWith('registration')) {
        req = req.clone({ body: { ...req.body, source: navigator.userAgent } });
      }
      req = req.clone({
        body: {
          ...req.body,
          cultureCode: this.sessionService.appCultureCode ? this.sessionService.appCultureCode : environment.defaultCultureCode,
          client: this.sessionService.tenent
        }
      });
    }
    return req;
  }

  // TODO: Check whether below fn would keep resp in hanging in case of diff resp type
  /**
   * Modify response
   * @param resp - original response
   */
  private modifyResponse(resp: any): any {
    if (resp instanceof HttpResponse) {
      if (resp.url.endsWith('passport')) {
        const alphId = this.utilityService.strictCompare(this.sessionService.applicantAplhaId, 'null')
          ? null
          : this.sessionService.applicantAplhaId;
        this.commonService.updateLeftPanel({ applicationAlphId: alphId });
      }

      if (resp.body.hasOwnProperty('data')) {
        return resp.clone({ body: resp.body.data });
      } else if (
        !resp.url.endsWith('document') &&
        resp.url.indexOf('document') > -1 &&
        (resp.url.indexOf('applicantDocId') > -1 || resp.url.indexOf('masterCode') > -1)
      ) {
        return resp.clone({ body: resp.body });
      } else if (resp.url.indexOf('/payment/download') > -1 || resp.url.indexOf('/evoa/get-application-evisa') > -1) {
        return resp.clone({ body: resp.body });
      } else {
        return resp.clone();
      }
    }
  }

  // INFO: // https://www.tektutorialshub.com/angular/angular-http-error-handling/
  /**
   * Handle global error
   * @param error - error
   */
  private handleError(error: HttpErrorResponse): any {
    if (error instanceof HttpErrorResponse) {
      const { status, statusCode, errors } = error.error;

      if (!error.url.includes('freegeoip')) {
        this.commonService.onResponsesAlertBar({ status, statusCode, isError: true, errors });
      }

      if (error.error instanceof ErrorEvent) {
        // Insiders Errors: These errors often occur from the Client-side.
      } else {
        // Outside Errors: These errors often occur from the server-side.
        if (
          !error.url.includes('logout') &&
          (this.utilityService.strictCompare(error.status, 401) || this.utilityService.strictCompare(error.status, 500))
        ) {
          if (this.utilityService.strictCompare(error.status, 500)) {
            this.commonService.logoutAndRouteToNotFound();
          } else {
            this.commonService.logoutAndRouteToLogin();
          }
        }
      }
      this.ngxUiLoaderService.stopAllLoader('loader');
      return throwError(error.error);
    }
  }
}
