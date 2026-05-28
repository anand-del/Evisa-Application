import { TestBed } from '@angular/core/testing';
import { Injector } from '@angular/core';
import { DependencyInjectorService } from './dependency-injector.service';

describe('DependencyInjectorService', () => {
  let service: DependencyInjectorService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [DependencyInjectorService] });
    service = TestBed.inject(DependencyInjectorService);
  });

  it('can load instance', () => {
    expect(service).toBeTruthy();
  });
});
