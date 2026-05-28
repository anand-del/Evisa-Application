import { TestBed } from '@angular/core/testing';
import { Route } from '@angular/router';
import { NetworkAwarePreloadStrategy } from './network-aware-preload-strategy.service';

describe('NetworkAwarePreloadStrategy', () => {
  let service: NetworkAwarePreloadStrategy;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [NetworkAwarePreloadStrategy]
    });
    service = TestBed.inject(NetworkAwarePreloadStrategy);
  });

  it('can load instance', () => {
    expect(service).toBeTruthy();
  });
});
