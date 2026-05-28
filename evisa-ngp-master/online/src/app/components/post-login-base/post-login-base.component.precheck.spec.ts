import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PaymentApiService } from '@providers/services/payment-api.service';
import { PostLoginBaseComponent } from './post-login-base.component';
import { CoreSessionService } from '@vapnpm/vap-dynamic-form';

// export class MockcoreSessionService extends CoreSessionService {}

describe('PostLoginBaseComponent', () => {
  let component: PostLoginBaseComponent;
  let fixture: ComponentFixture<PostLoginBaseComponent>;

  beforeEach(() => {
    const activatedRouteStub = () => ({
      queryParams: { subscribe: (f) => f({}) }
    });
    const paymentApiServiceStub = () => ({
      updateAuthorisationCheck: (arg) => ({})
    });

    const coreSessionServiceStub = () => ({
      getAllModulesSchema: () => ({})
    });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [PostLoginBaseComponent],
      providers: [
        { provide: ActivatedRoute, useFactory: activatedRouteStub },
        { provide: PaymentApiService, useFactory: paymentApiServiceStub },
        { provide: CoreSessionService, useFactory: coreSessionServiceStub }
      ]
    });
    fixture = TestBed.createComponent(PostLoginBaseComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });
});
