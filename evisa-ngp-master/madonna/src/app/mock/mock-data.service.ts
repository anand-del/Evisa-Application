import { Injectable } from '@angular/core';
import * as MockSchema from '@mocks/mock-schema.json';
import { Observable, of } from 'rxjs';
import { HttpService } from '@shared-utility/services/http.service';

@Injectable({
  providedIn: 'root'
})
// tslint:disable: completed-docs
export class MockDataService {
  mockData = {};
  constructor(private httpService: HttpService) {
    this.mockData = MockSchema;
  }

  private getMockDataUsingKey(key): any {
    return this.mockData.hasOwnProperty(key) ? this.mockData[key] : undefined;
  }

  async getDropdownValue(apiEndPoint: string) {
    // const data = this.getMockDataUsingKey(moduleName);
    // return data ? data : undefined;
    return await this.httpService
      .doGet(apiEndPoint)
      .toPromise()
      .catch((err) => err);
  }

  getPageFields(moduleName: string): Observable<any> {
    const data = this.getMockDataUsingKey(moduleName);
    return data ? of(data) : undefined;
  }
}
