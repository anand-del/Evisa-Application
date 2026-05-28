import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { SimpleChanges } from '@angular/core';
import { MasterService } from '@services/master.service';
import { UtilityService } from '@shared-utility/services/utility.service';
import { DatashareService } from '@services/datashare.service';
import { Sort } from '@angular/material/sort';
import { WorkspaceDetailEventHistoryComponent } from './event-history.component';

describe('WorkspaceDetailEventHistoryComponent', () => {
  let component: WorkspaceDetailEventHistoryComponent;
  let fixture: ComponentFixture<WorkspaceDetailEventHistoryComponent>;

  beforeEach(() => {
    const masterServiceStub = () => ({
      getData: apiURL => ({ subscribe: f => f({}) })
    });
    const utilityServiceStub = () => ({ compareValues: (val, arg) => ({}) });
    const datashareServiceStub = () => ({
      refreshEventHistory: { subscribe: f => f({}), next: () => ({}) }
    });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [WorkspaceDetailEventHistoryComponent],
      providers: [
        { provide: MasterService, useFactory: masterServiceStub },
        { provide: UtilityService, useFactory: utilityServiceStub },
        { provide: DatashareService, useFactory: datashareServiceStub }
      ]
    });
    fixture = TestBed.createComponent(WorkspaceDetailEventHistoryComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnChanges', () => {
    it('makes expected calls', () => {
      const simpleChangesStub: SimpleChanges = {} as any;
      spyOn(component, 'getApplicantEventHistory').and.callThrough();
      component.ngOnChanges(simpleChangesStub);
      expect(component.getApplicantEventHistory).not.toHaveBeenCalled();
    });
  });

  xdescribe('sortData', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      const sortStub: Sort = {} as any;
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      component.sortData(sortStub);
      expect(utilityServiceStub.compareValues).toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      spyOn(component, 'getApplicantEventHistory').and.callThrough();
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      component.ngOnInit();
      expect(component.getApplicantEventHistory).toHaveBeenCalled();
      expect(utilityServiceStub.compareValues).toHaveBeenCalled();
    });
  });

  describe('getApplicantEventHistory', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      spyOn(masterServiceStub, 'getData').and.callThrough();
      component.getApplicantEventHistory();
      expect(masterServiceStub.getData).toHaveBeenCalled();
    });
  });
});
