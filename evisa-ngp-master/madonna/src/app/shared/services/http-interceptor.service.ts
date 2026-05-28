import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpResponse, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';
import { Router } from '@angular/router';
import { UtilityService } from '@shared-utility/services/utility.service';
import { ROUTE_NAMES, AppConstants } from '@shared-models/constants';

@Injectable({
  providedIn: 'root'
})
export class HttpInterceptorService implements HttpInterceptor {
  constructor(private router: Router, private utilityService: UtilityService) {}

  /**
   * This method will intercept all the http calls and update header with required info i.e. token
   * and send the request
   * Handle errors if any
   * show/hide loader based on request count
   * @param request - originally received request
   * @param next - updated request to send
   */
  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(this.addHeader(request)).pipe(
      map((event: HttpEvent<any>) => {
        if (event instanceof HttpResponse) {
          if (event.body.hasOwnProperty('data')) {
            return event.clone({
              body: event.body.data
            });
          } else {
            return event;
          }
        }
        return event;
      }),
      catchError((error) => {
        if (error instanceof HttpErrorResponse) {
          if (error.url.includes(AppConstants.API_URL.forgotpassword)) {
            this.utilityService.translationService('boCommonSections.messages.successMessages.message3', 'info');
            return throwError(error.error);
          }
          const { status, statusCode, errors } = error.error;
          this.utilityService.onResponsesAlertBar({ status, statusCode, isError: true, errors });
          if (this.utilityService.compareValues(error.error.statusCode, 401)) {
            const mission = this.utilityService.getStorageData(AppConstants.sessionStorageKeys.mission);
            const language = this.utilityService.getStorageData(AppConstants.sessionStorageKeys.languageCode);
            localStorage.clear();
            this.router.navigate(['/' + mission + '/' + language + ROUTE_NAMES.LOGIN]);
          }
          return throwError(error.error);
        }
      })
    );
  }

  /**
   * This method will modify header with required token and other info
   * @param request - received http request
   */
  addHeader(request: HttpRequest<any>): HttpRequest<any> {
    const token = !!this.utilityService.getStorageData(AppConstants.localStorageKeys.token)
      ? this.utilityService.getStorageData(AppConstants.localStorageKeys.token)
      : '';
    if (
      request.url.endsWith('documents/upload') ||
      request.url.endsWith('applications/uploadEvoa') ||
      request.url.endsWith('master/upload-file-product-config')
    ) {
      return request.clone({
        headers: request.headers.set('Authorization', token),
        withCredentials: false
      });
    } else if (
      request.url.includes('evoa/get-application-evisa?applicationAlphId=') ||
      request.url.includes('documents/download?applicationAlphId=') ||
      request.url.includes('document/application-form?applicationAlphId=')
    ) {
      return request.clone({
        headers: request.headers.set('Authorization', token).set('Content-Type', 'application/json'),
        responseType: 'blob'
      });
    } else {
      return request.clone({
        headers: request.headers.set('Content-Type', 'application/json').set('Authorization', token)
      });
    }
  }
}
