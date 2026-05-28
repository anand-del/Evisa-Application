import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA, SimpleChange } from '@angular/core';
import { SimpleChanges } from '@angular/core';
import { DatashareService } from '@services/datashare.service';
import { UtilityService } from '@shared-utility/services/utility.service';
import { MasterService } from '@services/master.service';
import { AppConstants } from '@shared-models/constants';
import { WorkspaceDetailLayoutComponent } from './detail-layout.component';

describe('WorkspaceDetailLayoutComponent', () => {
  let component: WorkspaceDetailLayoutComponent;
  let fixture: ComponentFixture<WorkspaceDetailLayoutComponent>;

  beforeEach(() => {
    const datashareServiceStub = () => ({
      vafEditEnable: { subscribe: f => f({}), next: () => ({}) },
      worspaceList: { next: () => ({}) },
      saveVAF: { next: () => ({}) },
      refreshEventHistory: { next: () => ({}) }
    });
    const utilityServiceStub = () => ({
      compareValues: (val, arg) => ({}),
      getDecodedToken: arg => ({}),
      getStorageData: token => ({})
    });
    const masterServiceStub = () => ({
      getData: apiURL => ({ subscribe: f => f({}) })
    });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [WorkspaceDetailLayoutComponent],
      providers: [
        { provide: DatashareService, useFactory: datashareServiceStub },
        { provide: UtilityService, useFactory: utilityServiceStub },
        { provide: MasterService, useFactory: masterServiceStub }
      ]
    });
    fixture = TestBed.createComponent(WorkspaceDetailLayoutComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`editable has default value`, () => {
    expect(component.editable).toEqual(false);
  });

  it(`constant has default value`, () => {
    expect(component.constant).toEqual(AppConstants);
  });

  xdescribe('ngOnChanges', () => {
    it('makes expected calls', () => {
      const simpleChangesStub = {};
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      spyOn(component, 'getStatus').and.callThrough();
      spyOn(utilityServiceStub, 'getDecodedToken').and.callThrough();
      spyOn(utilityServiceStub, 'getStorageData').and.callThrough();
      component.ngOnChanges(simpleChangesStub);
      expect(component.getStatus).toHaveBeenCalled();
      expect(utilityServiceStub.getDecodedToken).toHaveBeenCalled();
      expect(utilityServiceStub.getStorageData).toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      component.ngOnInit();
      expect(utilityServiceStub.compareValues).toHaveBeenCalled();
    });
  });

  describe('getStatus', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      spyOn(masterServiceStub, 'getData').and.callThrough();
      component.getStatus();
      expect(masterServiceStub.getData).toHaveBeenCalled();
    });
  });

  describe('showHideEditButton', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      component.showHideEditButton();
      expect(utilityServiceStub.compareValues).not.toHaveBeenCalled();
    });
  });
});
