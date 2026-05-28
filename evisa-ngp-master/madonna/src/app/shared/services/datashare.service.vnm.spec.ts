import { TestBed } from '@angular/core/testing';
import { DatashareService } from './datashare.service';

describe('DatashareService', () => {
  let service: DatashareService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [DatashareService] });
    service = TestBed.inject(DatashareService);
  });

  it('can load instance', () => {
    expect(service).toBeTruthy();
  });
});
