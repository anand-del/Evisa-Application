import { TestBed } from '@angular/core/testing';
import { DataShareService } from './data-share.service';

describe('DataShareService', () => {
  let service: DataShareService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [DataShareService] });
    service = TestBed.inject(DataShareService);
  });

  it('can load instance', () => {
    expect(service).toBeTruthy();
  });
});
