import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { NGXLogger } from 'ngx-logger';

const BASE_URL: string = environment.apiEndPoint;
@Injectable({
  providedIn: 'root'
})
// tslint:disable: completed-docs
export class HttpService {
  // TODO: OPTIMIZE ALL OF BELOW CODE. ADD ERROR HANDLING IN INTERCEPTOR
  constructor(private http: HttpClient, private logger: NGXLogger) {}

  public doGet(url: string, params?: HttpParams): Observable<any> {
    try {
      const newUrl = BASE_URL + url;
      if (params) {
        return this.http.get(newUrl, { params });
      } else {
        return this.http.get(newUrl);
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  public doPost(url: string, data: object): Observable<any> {
    try {
      return this.http.post(BASE_URL + url, data);
    } catch (error) {
      this.logger.error(error);
    }
  }

  public doCheck(url: string, type: string, data?: any): Observable<any> {
    try {
      let response: Observable<any>;
      switch (type) {
        case 'GET':
          if (data) {
            const params = new HttpParams({ fromObject: data });
            response = this.doGet(url, params);
          } else {
            response = this.doGet(url);
          }
          break;
        case 'POST':
          response = this.doPost(url, data);
          break;
      }
      return response;
    } catch (error) {
      this.logger.error(error);
    }
  }
}
