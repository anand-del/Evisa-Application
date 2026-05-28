import { Location } from '@angular/common';
import { TestBed, fakeAsync, tick, flush } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { routes } from './app-routing.module';
import { environment } from '@environments/environment';
import { ROUTE_NAMES } from '@shared-models/constants';

describe('AppRoutingModule', () => {
  let location: Location;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes(routes)]
    });

    router = TestBed.inject(Router);
    location = TestBed.inject(Location);

    router.initialNavigation();
  });

  it('fakeAsync works', fakeAsync(() => {
    const promise = new Promise((resolve) => {
      setTimeout(resolve, 10);
    });
    let done = false;
    promise.then(() => (done = true));
    tick(50);
    expect(done).toBeTruthy();
  }));

  it('navigate to "LOGIN" takes you to /precheck/en/login', fakeAsync(() => {
    router.navigate([`precheck/${environment.defaultLang}/${ROUTE_NAMES.LOGIN}`]).then(() => {
      expect(location.path()).toBe(`/precheck/${environment.defaultLang}/${ROUTE_NAMES.LOGIN}`);
      flush();
    });
  }));

  it('navigate to "RESET_PASSWORD" takes you to /precheck/en/RESET_PASSWORD', fakeAsync(() => {
    router.navigate([`precheck/${environment.defaultLang}/${ROUTE_NAMES.RESET_PASSWORD}`]).then(() => {
      expect(location.path()).toBe(`/precheck/${environment.defaultLang}/${ROUTE_NAMES.RESET_PASSWORD}`);
      flush();
    });
  }));

  it('navigate to "ERROR" takes you to /precheck/en/ERROR', fakeAsync(() => {
    router.navigate([`precheck/${environment.defaultLang}/${ROUTE_NAMES.ERROR}`]).then(() => {
      expect(location.path()).toBe(`/precheck/${environment.defaultLang}/${ROUTE_NAMES.ERROR}`);
      flush();
    });
  }));
});
