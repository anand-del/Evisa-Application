import { Injectable } from '@angular/core';
import MockSchema from '@mocks/mock-schema.json';
import { Observable, of } from 'rxjs';
import { HttpService } from '@utilities/services/http.service';

@Injectable({
  providedIn: 'root'
})
export class MockDataService {
  mockData = {};
  constructor(private httpService: HttpService) {
    this.mockData = MockSchema;
  }

  /**
   * This method will get the mock data using key
   * @param key - key
   */
  private getMockDataUsingKey(key: any): any {
    return this.mockData.hasOwnProperty(key) ? this.mockData[key] : undefined;
  }

  /**
   * This method will get the dropdown values from the server
   * @param apiEndPoint - api url
   */
  async getDropdownValue(apiEndPoint: string) {
    // const data = this.getMockDataUsingKey(moduleName);
    // return data ? data : undefined;
    return await this.httpService
      .doGet(apiEndPoint)
      .toPromise()
      .catch((err) => err);
  }

  /**
   * This method will get all the fields of pages
   * @param moduleName - module name
   */
  getPageFields(moduleName: string): Observable<any> {
    const data = this.getMockDataUsingKey(moduleName);
    return data ? of(data) : undefined;
  }
}
