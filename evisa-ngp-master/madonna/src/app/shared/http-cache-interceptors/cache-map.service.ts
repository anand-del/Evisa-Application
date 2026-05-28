import { Injectable } from '@angular/core';
import { HttpRequest, HttpResponse } from '@angular/common/http';
import { Cache } from '@shared/http-cache-interceptors/cache';
import { CacheEntry, MAX_CACHE_AGE } from '@shared/http-cache-interceptors/cache-entry';

@Injectable()
export class CacheMapService implements Cache {
  cacheMap: any = new Map<string, CacheEntry>();
  /**
   * This method return Cache data to Interceptor
   * @param req Request
   */
  get(req: HttpRequest<any>): HttpResponse<any> | null {
    const entry = this.cacheMap.get(req.urlWithParams);
    if (!entry) {
      return null;
    }
    const isExpired = Date.now() - entry.entryTime > MAX_CACHE_AGE;
    return isExpired ? null : entry.response;
  }

  /**
   * This method store data in cache
   * @param req Request
   * @param res Response
   */
  put(req: HttpRequest<any>, res: HttpResponse<any>): void {
    const entry: CacheEntry = { url: req.urlWithParams, body: req.body, response: res, entryTime: Date.now() };
    this.cacheMap.set(req.urlWithParams, entry);
    this.deleteExpiredCache();
  }

  /**
   * This method delete expired cache
   */
  private deleteExpiredCache(): void {
    this.cacheMap.forEach((entry: any) => {
      if (Date.now() - entry.entryTime > MAX_CACHE_AGE) {
        this.cacheMap.delete(entry.url);
      }
    });
  }
}
