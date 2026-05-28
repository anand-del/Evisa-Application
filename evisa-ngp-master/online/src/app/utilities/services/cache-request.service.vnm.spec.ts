import { TestBed } from '@angular/core/testing';
import { HttpRequest } from '@angular/common/http';
import { HttpResponse } from '@angular/common/http';
import { CacheRequestService } from './cache-request.service';

describe('CacheRequestService', () => {
  let service: CacheRequestService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [CacheRequestService] });
    service = TestBed.inject(CacheRequestService);
  });

  it('can load instance', () => {
    expect(service).toBeTruthy();
  });
});
