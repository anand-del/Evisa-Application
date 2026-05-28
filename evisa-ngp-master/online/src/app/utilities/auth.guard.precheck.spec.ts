import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot } from '@angular/router';
import { RouterStateSnapshot } from '@angular/router';
import { Router } from '@angular/router';
import { SessionService } from '@providers/services/session.service';
import { CommonService } from '@providers/services/common.service';
import { CoreBaseFormService } from '@vapnpm/vap-dynamic-form';
import { CoreSessionService } from '@vapnpm/vap-dynamic-form';
import { HttpService } from './services/http.service';
import { UtilityService } from './services/utility.service';
import { AuthGuard } from './auth.guard';
import { RouterTestingModule } from '@angular/router/testing';

describe('AuthGuard', () => {
  let service: AuthGuard;

  beforeEach(() => {
    const routerStub = () => ({ navigate: (_array) => ({}) });
    const sessionServiceStub = () => ({
      loginStatus: false,
      loggedInUsingEmail: {},
      getStorageValue: (_internalLoginMechanism) => ({}),
      applicantAplhaId: {},
      applicantGroupAplhaId: {},
      updateTokenOnRegistration: (_token) => ({}),
      setApplicantAplhaId: (_applicationAlphId) => ({}),
      setApplicantGroupAplhaId: (_applicantGroupAlphId) => ({})
    });
    const commonServiceStub = () => ({
      routeToNotFound: () => ({}),
      getDecodedAccessToken: (_token) => ({
        user: { applicationAlphId: {}, applicantGroupAlphId: {} }
      }),
      loadApplicationSchema: (_coreBaseFormService) => ({}),
      onResponsesAlertBar: (_object) => ({}),
      logoutAndRouteToLogin: () => ({})
    });
    const coreBaseFormServiceStub = () => ({});
    const coreSessionServiceStub = () => ({
      containsAppSchema: {},
      saveApplicationSchemaInBrowser: (_appSchema) => ({})
    });
    const httpServiceStub = () => ({
      doGet: (_applicantStatus, _arg) => ({
        toPromise: () => ({
          then: () => ({
            catch: () => ({ statusName: { toLowerCase: () => ({}) } })
          })
        })
      })
    });
    const utilityServiceStub = () => ({
      strictCompare: (_source, _string) => ({})
    });
    const routerStateSnapshotStub = () => ({ url: (_string) => ({}) });
    TestBed.configureTestingModule({
      providers: [
        AuthGuard,
        { provide: Router, useFactory: routerStub },
        { provide: SessionService, useFactory: sessionServiceStub },
        { provide: CommonService, useFactory: commonServiceStub },
        { provide: CoreBaseFormService, useFactory: coreBaseFormServiceStub },
        { provide: CoreSessionService, useFactory: coreSessionServiceStub },
        { provide: HttpService, useFactory: httpServiceStub },
        { provide: UtilityService, useFactory: utilityServiceStub },
        { provide: RouterStateSnapshot, useFactory: routerStateSnapshotStub }
      ],
      imports: [RouterTestingModule]
    });
    service = TestBed.inject(AuthGuard);
  });

  it('can load instance', () => {
    expect(service).toBeTruthy();
  });

  describe('canActivate', () => {
    it('makes expected call for additional-document', () => {
      const activatedRouteSnapshotStub: ActivatedRouteSnapshot = {} as any;
      const routerStateSnapshotStub: RouterStateSnapshot = {} as any;
      const authGuardStub: AuthGuard = TestBed.inject(AuthGuard);

      routerStateSnapshotStub.url = 'additional-document?key';
      spyOn(authGuardStub, 'handleUploadDocumentRoute').and.callThrough();

      service.canActivate(activatedRouteSnapshotStub, routerStateSnapshotStub);
      expect(service.handleUploadDocumentRoute).toHaveBeenCalled();
    });
  });
});
