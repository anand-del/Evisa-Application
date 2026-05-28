import { Location } from '@angular/common';
import { TestBed, fakeAsync, tick, flush } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { VisaSelectorComponent } from '@components/visa-selector/visa-selector.component';
import { ROUTE_NAMES } from '@models/constants';
import { routes } from './dashboard-routing.module';

fdescribe('dashboardRoutingComponents', () => {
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

  it('navigate to "ELIGIBILITY_CRITERIA" takes you to /ELIGIBILITY_CRITERIA', fakeAsync(() => {
    router.navigate([`${ROUTE_NAMES.ELIGIBILITY_CRITERIA}`]).then(() => {
      expect(location.path()).toBe(`/${ROUTE_NAMES.ELIGIBILITY_CRITERIA}`);
      flush();
    });
  }));

  it('navigate to "DOCUMENT_UPLOAD" takes you to /DOCUMENT_UPLOAD', fakeAsync(() => {
    router.navigate([`${ROUTE_NAMES.DOCUMENT_UPLOAD}`]).then(() => {
      expect(location.path()).toBe(`/${ROUTE_NAMES.DOCUMENT_UPLOAD}`);
      flush();
    });
  }));

  it('navigate to "PASSPORT_DETAILS" takes you to /PASSPORT_DETAILS', fakeAsync(() => {
    router.navigate([`${ROUTE_NAMES.PASSPORT_DETAILS}`]).then(() => {
      expect(location.path()).toBe(`/${ROUTE_NAMES.PASSPORT_DETAILS}`);
      flush();
    });
  }));

  it('navigate to "TRAVEL_DETAILS" takes you to /TRAVEL_DETAILS', fakeAsync(() => {
    router.navigate([`${ROUTE_NAMES.TRAVEL_DETAILS}`]).then(() => {
      expect(location.path()).toBe(`/${ROUTE_NAMES.TRAVEL_DETAILS}`);
      flush();
    });
  }));

  it('navigate to "ACCOMODATION_DETAILS" takes you to /ACCOMODATION_DETAILS', fakeAsync(() => {
    router.navigate([`${ROUTE_NAMES.ACCOMODATION_DETAILS}`]).then(() => {
      expect(location.path()).toBe(`/${ROUTE_NAMES.ACCOMODATION_DETAILS}`);
      flush();
    });
  }));

  it('navigate to "ADDITIONAL_DETAILS" takes you to /ADDITIONAL_DETAILS', fakeAsync(() => {
    router.navigate([`${ROUTE_NAMES.ADDITIONAL_DETAILS}`]).then(() => {
      expect(location.path()).toBe(`/${ROUTE_NAMES.ADDITIONAL_DETAILS}`);
      flush();
    });
  }));

  it('navigate to "REVIEW_AND_PAY" takes you to /REVIEW_AND_PAY', fakeAsync(() => {
    router.navigate([`${ROUTE_NAMES.REVIEW_AND_PAY}`]).then(() => {
      expect(location.path()).toBe(`/${ROUTE_NAMES.REVIEW_AND_PAY}`);
      flush();
    });
  }));

  it('navigate to "DASHBOARD" takes you to /DASHBOARD', fakeAsync(() => {
    router.navigate([`${ROUTE_NAMES.DASHBOARD}`]).then(() => {
      expect(location.path()).toBe(`/${ROUTE_NAMES.DASHBOARD}`);
      flush();
    });
  }));

  it('navigate to "ADD_APPLICANT" takes you to /ADD_APPLICANT', fakeAsync(() => {
    router.navigate([`${ROUTE_NAMES.ADD_APPLICANT}`]).then(() => {
      expect(location.path()).toBe(`/${ROUTE_NAMES.ADD_APPLICANT}`);
      flush();
    });
  }));

  it('navigate to "APPLICANT_DETAILS" takes you to /APPLICANT_DETAILS', fakeAsync(() => {
    router.navigate([`${ROUTE_NAMES.APPLICANT_DETAILS}`]).then(() => {
      expect(location.path()).toBe(`/${ROUTE_NAMES.APPLICANT_DETAILS}`);
      flush();
    });
  }));

  it('navigate to "PAYMENT_CONFIRMATION" takes you to /PAYMENT_CONFIRMATION', fakeAsync(() => {
    router.navigate([`${ROUTE_NAMES.PAYMENT_CONFIRMATION}`]).then(() => {
      expect(location.path()).toBe(`/${ROUTE_NAMES.PAYMENT_CONFIRMATION}`);
      flush();
    });
  }));

  it('navigate to "PAYMENT_GATEWAY" takes you to /PAYMENT_GATEWAY', fakeAsync(() => {
    router.navigate([`${ROUTE_NAMES.PAYMENT_GATEWAY}`]).then(() => {
      expect(location.path()).toBe(`/${ROUTE_NAMES.PAYMENT_GATEWAY}`);
      flush();
    });
  }));

  it('navigate to "REVIEW_APPLICATION" takes you to /REVIEW_APPLICATION', fakeAsync(() => {
    router.navigate([`${ROUTE_NAMES.REVIEW_APPLICATION}`]).then(() => {
      expect(location.path()).toBe(`/${ROUTE_NAMES.REVIEW_APPLICATION}`);
      flush();
    });
  }));

  it('navigate to "ADDITIONAL_DOCUMENT" takes you to /ADDITIONAL_DOCUMENT', fakeAsync(() => {
    router.navigate([`${ROUTE_NAMES.ADDITIONAL_DOCUMENT}`]).then(() => {
      expect(location.path()).toBe(`/${ROUTE_NAMES.ADDITIONAL_DOCUMENT}`);
      flush();
    });
  }));
});
