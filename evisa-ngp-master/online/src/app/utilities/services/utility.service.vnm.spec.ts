import { TestBed } from '@angular/core/testing';
import { UtilityService } from './utility.service';

describe('UtilityService', () => {
  let service: UtilityService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [UtilityService] });
    service = TestBed.inject(UtilityService);
  });

  it('can load instance', () => {
    expect(service).toBeTruthy();
  });
});
