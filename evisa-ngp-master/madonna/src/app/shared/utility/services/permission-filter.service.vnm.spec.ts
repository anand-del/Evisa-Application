import { TestBed } from '@angular/core/testing';
import { UtilityService } from '@shared-utility/services/utility.service';
import { PermissionFilterService } from './permission-filter.service';

export class MockUtilityService extends UtilityService {}

describe('PermissionFilterService', () => {
  let service: PermissionFilterService;

  beforeEach(() => {
    const utilityServiceStub = () => ({
      getStorageData: (permissions) => ({}),
      setStorageData: (permissionObj, arg) => ({}),
      compareValues: (routeUrl, val) => ({})
    });
    TestBed.configureTestingModule({
      providers: [PermissionFilterService, { provide: UtilityService, useClass: MockUtilityService }]
    });
    service = TestBed.inject(PermissionFilterService);
  });

  xit('can load instance', () => {
    expect(service).toBeTruthy();
  });

  xdescribe('permissionObject', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = TestBed.inject(UtilityService);
      spyOn(utilityServiceStub, 'getStorageData').and.callThrough();
      spyOn(utilityServiceStub, 'setStorageData').and.callThrough();
      service.permissionObject();
      expect(utilityServiceStub.getStorageData).toHaveBeenCalled();
      expect(utilityServiceStub.setStorageData).toHaveBeenCalled();
    });
  });
});
