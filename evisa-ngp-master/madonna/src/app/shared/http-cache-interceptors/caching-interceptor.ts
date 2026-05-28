import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpResponse, HttpHandler } from '@angular/common/http';
import { of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CacheMapService } from '@shared/http-cache-interceptors/cache-map.service';
import { AppConstants } from '@shared-models/constants';
import { environment } from '@environments/environment';
@Injectable()
export class CachingInterceptor implements HttpInterceptor {
  constructor(private cache: CacheMapService) {}

  /**
   * This method intercept http request
   * @param req Request
   * @param next HttpHandler
   */
  intercept(req: HttpRequest<any>, next: HttpHandler): any {
    const cachedResponse = this.cache.get(req);
    if (!this.isRequestCachable(req)) {
      return next.handle(req);
    }
    if (cachedResponse !== null) {
      return of(cachedResponse);
    }
    return next.handle(req).pipe(
      tap((event: any) => {
        if (event instanceof HttpResponse) {
          this.cache.put(req, event);
        }
      })
    );
  }

  /**
   * This method return boolean if request is cachable
   * @param req Request
   */
  private isRequestCachable(req: HttpRequest<any>): boolean {
    const modifiedUrl = req.url.split(environment.apiEndPoint + '/')[1];
    return Object.values(AppConstants.CACHABLE_URL).indexOf(modifiedUrl) > -1;
  }
}
