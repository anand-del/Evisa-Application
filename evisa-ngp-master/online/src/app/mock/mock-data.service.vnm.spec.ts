import { TestBed } from '@angular/core/testing';

import { MockDataService } from './mock-data.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('MockDataService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    })
  );

  it('should be created', () => {
    const service: MockDataService = TestBed.inject(MockDataService);
    expect(service).toBeTruthy();
  });
});
