import { Injectable } from '@angular/core';
import { HttpRequest, HttpResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { SessionService } from '@providers/services/session.service';

const MAX_CACHE_AGE = 120000; // 2 Min, in milliseconds

export interface CacheRequest {
  url: string;
  response: HttpResponse<any>;
  entryTime: number;
}

@Injectable({
  providedIn: 'root'
})
export class CacheRequestService {
  cacheMap: any = new Map<string, CacheRequest>();
  private subscriptions$: Subscription;
  constructor(private sessionService: SessionService) {
    try {
      this.subscriptions$ = this.sessionService.isLoggedIn.subscribe((status: boolean = false) => {
        const isUserLoggedIn = typeof status !== 'boolean' ? Boolean(JSON.parse(status)) : Boolean(status);
        if (!isUserLoggedIn && this.subscriptions$) {
          this.cacheMap = new Map<string, CacheRequest>();
        }
      });
    } catch (error) {
      console.log(error);
    }
  }

  /**
   * It's used to get the response from the cache
   * @param req - request data
   */
  get(req: HttpRequest<any>): HttpResponse<any> | null {
    const url = req.urlWithParams;
    const cached = this.cacheMap.get(url);

    if (!cached) {
      return null;
    }

    const isExpired = cached.entryTime < Date.now() - MAX_CACHE_AGE;
    return isExpired ? null : cached.response;
  }

  /**
   * It's used to set the response for cache
   * @param req request data
   * @param response response
   */
  put(req: HttpRequest<any>, res: HttpResponse<any>): void {
    const entry: CacheRequest = { url: req.urlWithParams, response: res, entryTime: Date.now() };
    this.cacheMap.set(req.urlWithParams, entry);

    this.cacheMap.forEach((reqData: any) => {
      if (Date.now() - reqData.entryTime > MAX_CACHE_AGE) {
        this.cacheMap.delete(reqData.url);
      }
    });
  }
}
