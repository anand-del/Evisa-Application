import { Location } from '@angular/common';
import { TestBed, fakeAsync, tick, flush } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { VisaSelectorComponent } from '@components/visa-selector/visa-selector.component';
import { ROUTE_NAMES } from '@models/constants';
import { routes } from './app-routing.module';
import { environment } from '@environments/environment';

fdescribe('AppRoutingModule', () => {
  let location: Location;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes(routes)],
      declarations: [VisaSelectorComponent]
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

  it('navigate to "" redirects you to /precheck/en/login', fakeAsync(() => {
    router.navigate([`/precheck/${environment.defaultLang}`]).then(() => {
      expect(location.path()).toBe(`/precheck/${environment.defaultLang}/${ROUTE_NAMES.LOGIN}`);
      flush();
    });
  }));

  it('navigate to "LOGIN" takes you to /precheck/en/login', fakeAsync(() => {
    router.navigate([`precheck/${environment.defaultLang}/${ROUTE_NAMES.LOGIN}`]).then(() => {
      expect(location.path()).toBe(`/precheck/${environment.defaultLang}/${ROUTE_NAMES.LOGIN}`);
      flush();
    });
  }));

  it('navigate to "TRACK_STATUS" takes you to /precheck/en/track-status', fakeAsync(() => {
    router.navigate([`precheck/${environment.defaultLang}/${ROUTE_NAMES.TRACK_STATUS}`]).then(() => {
      expect(location.path()).toBe(`/precheck/${environment.defaultLang}/${ROUTE_NAMES.TRACK_STATUS}`);
      flush();
    });
  }));

  it('navigate to "NOT_FOUND" takes you to /precheck/en/not-found', fakeAsync(() => {
    router.navigate([`precheck/${environment.defaultLang}/${ROUTE_NAMES.NOT_FOUND}`]).then(() => {
      expect(location.path()).toBe(`/precheck/${environment.defaultLang}/${ROUTE_NAMES.NOT_FOUND}`);
      flush();
    });
  }));
});
