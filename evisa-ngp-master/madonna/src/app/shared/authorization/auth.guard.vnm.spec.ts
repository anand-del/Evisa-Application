import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot } from '@angular/router';
import { RouterStateSnapshot } from '@angular/router';
import { Router } from '@angular/router';
import { MasterService } from '../services/master.service';
import { DatashareService } from '../services/datashare.service';
import { UtilityService } from '@shared-utility/services/utility.service';
import { AuthGuard } from './auth.guard';

describe('AuthGuard', () => {
  let service: AuthGuard;

  beforeEach(() => {
    const routerStub = () => ({ navigateByUrl: arg => ({}) });
    const masterServiceStub = () => ({
      postCall: (apiURL, object) => ({ subscribe: f => f({}) })
    });
    const datashareServiceStub = () => ({ updateLoginStatus: arg => ({}) });
    const utilityServiceStub = () => ({
      getStorageData: token => ({}),
      compareValues: (arg, arg2) => ({}),
      splitSliceElement: (url, string1, number2, number1) => ({
        join: () => ({})
      })
    });
    TestBed.configureTestingModule({
      providers: [
        AuthGuard,
        { provide: Router, useFactory: routerStub },
        { provide: MasterService, useFactory: masterServiceStub },
        { provide: DatashareService, useFactory: datashareServiceStub },
        { provide: UtilityService, useFactory: utilityServiceStub }
      ]
    });
    service = TestBed.inject(AuthGuard);
  });

  it('can load instance', () => {
    expect(service).toBeTruthy();
  });

  xdescribe('canActivate', () => {
    it('makes expected calls', () => {
      const activatedRouteSnapshotStub: ActivatedRouteSnapshot = {} as any;
      const routerStateSnapshotStub: RouterStateSnapshot = {} as any;
      const masterServiceStub: MasterService = TestBed.inject(MasterService);
      const datashareServiceStub: DatashareService = TestBed.inject(
        DatashareService
      );
      const utilityServiceStub: UtilityService = TestBed.inject(UtilityService);
      // spyOn(component, 'clearAll').and.callThrough();
      spyOn(masterServiceStub, 'postCall').and.callThrough();
      spyOn(datashareServiceStub, 'updateLoginStatus').and.callThrough();
      spyOn(utilityServiceStub, 'getStorageData').and.callThrough();
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      service.canActivate(activatedRouteSnapshotStub, routerStateSnapshotStub);
      expect(service.clearAll).toHaveBeenCalled();
      expect(masterServiceStub.postCall).toHaveBeenCalled();
      expect(datashareServiceStub.updateLoginStatus).toHaveBeenCalled();
      expect(utilityServiceStub.getStorageData).toHaveBeenCalled();
      expect(utilityServiceStub.compareValues).toHaveBeenCalled();
    });
  });
});
