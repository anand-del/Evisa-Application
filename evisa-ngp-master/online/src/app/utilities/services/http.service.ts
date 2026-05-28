import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '@environments/environment';
import { Observable } from 'rxjs';

const BASE_URL: string = environment.apiEndPoint;

@Injectable({
  providedIn: 'root'
})
export class HttpService {
  // TODO: OPTIMIZE ALL OF BELOW CODE. ADD ERROR HANDLING IN INTERCEPTOR
  constructor(private http: HttpClient) {}

  /**
   * generic get api call
   * @param url - url
   * @param params - params
   */
  public doGet(url: string, params?: HttpParams): Observable<any> {
    if (params) {
      return this.http.get(BASE_URL + url, { params });
    } else {
      return this.http.get(BASE_URL + url);
    }
  }

  /**
   * generic post api call
   * @param url - url
   * @param data - data
   */
  public doPost(url: string, data: object): Observable<any> {
    return this.http.post(BASE_URL + url, data);
  }

  /**
   * check for api call type and call generic method
   * @param url - url
   * @param type - type
   * @param data - data
   */
  public doCheck(url: string, type: string, data?: any): Observable<any> {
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
  }
}
