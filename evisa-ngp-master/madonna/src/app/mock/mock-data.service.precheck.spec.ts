import { TestBed } from '@angular/core/testing';
import { HttpService } from '@shared-utility/services/http.service';
import { MockDataService } from './mock-data.service';

describe('MockDataService', () => {
  let service: MockDataService;

  beforeEach(() => {
    const httpServiceStub = () => ({
      doGet: (apiEndPoint) => ({
        toPromise: () => ({ then: () => ({ catch: () => ({}) }) })
      })
    });
    TestBed.configureTestingModule({
      providers: [MockDataService, { provide: HttpService, useFactory: httpServiceStub }]
    });
    service = TestBed.inject(MockDataService);
  });

  it('can load instance', () => {
    expect(service).toBeTruthy();
  });
});
