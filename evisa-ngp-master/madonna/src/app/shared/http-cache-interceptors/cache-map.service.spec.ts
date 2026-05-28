import { TestBed } from '@angular/core/testing';
import { HttpRequest } from '@angular/common/http';
import { HttpResponse } from '@angular/common/http';
import { CacheMapService } from './cache-map.service';

describe('CacheMapService', () => {
  let service: CacheMapService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [CacheMapService] });
    service = TestBed.inject(CacheMapService);
  });

  it('can load instance', () => {
    expect(service).toBeTruthy();
  });
});
