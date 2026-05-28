import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController
} from '@angular/common/http/testing';
import { UtilityService } from '@shared-utility/services/utility.service';
import { Router } from '@angular/router';
import { MasterService } from './master.service';

describe('MasterService', () => {
  let service: MasterService;

  beforeEach(() => {
    const utilityServiceStub = () => ({
      convertParam: (string1, filter) => ({}),
      getStorageData: mission => ({})
    });
    const routerStub = () => ({ navigateByUrl: arg => ({}) });
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        MasterService,
        { provide: UtilityService, useFactory: utilityServiceStub },
        { provide: Router, useFactory: routerStub }
      ]
    });
    service = TestBed.inject(MasterService);
  });

  it('can load instance', () => {
    expect(service).toBeTruthy();
  });

  xdescribe('logout', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = TestBed.inject(UtilityService);
      const routerStub: Router = TestBed.inject(Router);
      // spyOn(component, 'postCall').and.callThrough();
      spyOn(utilityServiceStub, 'getStorageData').and.callThrough();
      spyOn(routerStub, 'navigateByUrl').and.callThrough();
      service.logout();
      expect(service.postCall).not.toHaveBeenCalled();
      expect(utilityServiceStub.getStorageData).toHaveBeenCalled();
      expect(routerStub.navigateByUrl).toHaveBeenCalled();
    });
  });
});
