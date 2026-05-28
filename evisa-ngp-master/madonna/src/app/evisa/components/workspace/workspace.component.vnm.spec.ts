import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { Router } from '@angular/router';
import { ApplicationStatus, WorkspaceList } from '@shared-models/workspace';
import { DatashareService } from '@services/datashare.service';
import { UtilityService } from '@shared-utility/services/utility.service';
import { MasterService } from '@services/master.service';
import { Sort } from '@angular/material/sort';
import { FormBuilder, FormGroup } from '@angular/forms';
import { PermissionFilterService } from '@shared-utility/services/permission-filter.service';
import { AppConstants } from '@shared-models/constants';
import { WorkspaceComponent } from './workspace.component';

describe('WorkspaceComponent', () => {
  const formGroupStub = () => ({ get: (string1) => ({}), invalid: (string1) => ({}) });
  let component: WorkspaceComponent;
  let fixture: ComponentFixture<WorkspaceComponent>;

  beforeEach(() => {
    const routerStub = () => ({ url: { includes: () => ({}) } });
    const datashareServiceStub = () => ({
      worspaceList: { subscribe: (f) => f({}) },
      threeMonthBackDate: {},
      currentMonthDate: {}
    });
    const utilityServiceStub = () => ({
      splitSliceWithoutEnd: (url, string1, number1) => ({ join: () => ({}) }),
      compareValues: (val, arg) => ({}),
      getStorageData: (userDetails) => ({}),
      reverseDate: (arg) => ({}),
      translationService: (string2, string1) => ({}),
      ifFormatedDate: (arg) => ({}),
      toastDisplay: (string1, response) => ({}),
      sortData: (sort, dataSource) => ({})
    });
    const masterServiceStub = () => ({
      postCall: (advanceSearch, dataToSend) => ({ subscribe: (f) => f({}) }),
      getData: (workspaceFilter, dataToSend) => ({ subscribe: (f) => f({}) }),
      getMasters: (employeeRole) => ({}),
      getMasterData: (residency) => ({ subscribe: (f) => f({}) })
    });
    const formBuilderStub = () => ({ group: (object) => ({}) });
    const permissionFilterServiceStub = () => ({ filterApi: (arg) => ({}) });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [WorkspaceComponent],
      providers: [
        { provide: Router, useFactory: routerStub },
        { provide: DatashareService, useFactory: datashareServiceStub },
        { provide: UtilityService, useFactory: utilityServiceStub },
        { provide: MasterService, useFactory: masterServiceStub },
        { provide: FormBuilder, useFactory: formBuilderStub },
        {
          provide: PermissionFilterService,
          useFactory: permissionFilterServiceStub
        },
        { provide: FormGroup, useFactory: formGroupStub }
      ]
    });
    fixture = TestBed.createComponent(WorkspaceComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`dataSource has default value`, () => {
    expect(component.dataSource).toEqual([]);
  });

  it(`columnsToDisplay has default value`, () => {
    expect(component.columnsToDisplay).toEqual([]);
  });

  it(`applicationStatusList has default value`, () => {
    expect(component.applicationStatusList).toEqual([]);
  });

  it(`visaOrderDataArrayToBeAssign has default value`, () => {
    expect(component.visaOrderDataArrayToBeAssign).toEqual([]);
  });

  it(`constant has default value`, () => {
    expect(component.constant).toEqual(AppConstants);
  });

  it(`orginalSummaryData has default value`, () => {
    expect(component.orginalSummaryData).toEqual([]);
  });

  it(`arrayOfApplicationsToBeAssigned has default value`, () => {
    expect(component.arrayOfApplicationsToBeAssigned).toEqual([]);
  });

  it(`filterLimit has default value`, () => {
    expect(component.filterLimit).toEqual(AppConstants.filterLimit);
  });

  it(`searchFieldsList has default value`, () => {
    expect(component.searchFieldsList).toEqual([]);
  });

  it(`advanceSearchEnable has default value`, () => {
    expect(component.advanceSearchEnable).toEqual(false);
  });

  it(`nationality has default value`, () => {
    expect(component.nationality).toEqual([]);
  });

  it(`visaType has default value`, () => {
    expect(component.visaType).toEqual([]);
  });

  it(`statusList has default value`, () => {
    expect(component.statusList).toEqual([]);
  });

  it(`advanceSearchAttempt has default value`, () => {
    expect(component.advanceSearchAttempt).toEqual(false);
  });

  it(`filteredCount has default value`, () => {
    expect(component.filteredCount).toEqual(0);
  });

  xdescribe('selectStatus', () => {
    it('makes expected calls', () => {
      const applicationStatusStub: ApplicationStatus = {} as any;
      spyOn(component, 'initSearchForm').and.callThrough();
      spyOn(component, 'resetData').and.callThrough();
      spyOn(component, 'getStatusCount').and.callThrough();
      component.selectStatus(applicationStatusStub);
      expect(component.initSearchForm).toHaveBeenCalled();
      expect(component.resetData).toHaveBeenCalled();
      expect(component.getStatusCount).toHaveBeenCalled();
    });
  });

  describe('checkboxLabel', () => {
    it('makes expected calls', () => {
      const workspaceListStub: WorkspaceList = {} as any;
      spyOn(component, 'isAllSelected').and.callThrough();
      component.checkboxLabel(workspaceListStub);
      expect(component.isAllSelected).not.toHaveBeenCalled();
    });
  });

  describe('sortData', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(UtilityService);
      const sortStub: Sort = {} as any;
      spyOn(utilityServiceStub, 'sortData').and.callThrough();
      component.sortData(sortStub);
      expect(utilityServiceStub.sortData).toHaveBeenCalled();
    });
  });

  xdescribe('ngOnInit', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(UtilityService);
      const permissionFilterServiceStub: PermissionFilterService = fixture.debugElement.injector.get(PermissionFilterService);
      spyOn(component, 'initAssignForm').and.callThrough();
      spyOn(component, 'initCustomFilterForm').and.callThrough();
      spyOn(component, 'initSearchForm').and.callThrough();
      spyOn(component, 'loadNationality').and.callThrough();
      spyOn(component, 'resetData').and.callThrough();
      spyOn(component, 'advanceSearch').and.callThrough();
      spyOn(component, 'getStatusCount').and.callThrough();
      spyOn(component, 'showStatus').and.callThrough();
      spyOn(component, 'searchApplication').and.callThrough();
      spyOn(component, 'getEmpoyeeRole').and.callThrough();
      spyOn(utilityServiceStub, 'splitSliceWithoutEnd').and.callThrough();
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      spyOn(utilityServiceStub, 'getStorageData').and.callThrough();
      spyOn(permissionFilterServiceStub, 'filterApi').and.callThrough();
      component.ngOnInit();
      expect(component.initAssignForm).toHaveBeenCalled();
      expect(component.initCustomFilterForm).toHaveBeenCalled();
      expect(component.initSearchForm).toHaveBeenCalled();
      expect(component.loadNationality).toHaveBeenCalled();
      expect(component.resetData).toHaveBeenCalled();
      expect(component.advanceSearch).toHaveBeenCalled();
      expect(component.getStatusCount).toHaveBeenCalled();
      expect(component.showStatus).toHaveBeenCalled();
      expect(component.searchApplication).toHaveBeenCalled();
      expect(component.getEmpoyeeRole).toHaveBeenCalled();
      expect(utilityServiceStub.splitSliceWithoutEnd).toHaveBeenCalled();
      expect(utilityServiceStub.compareValues).toHaveBeenCalled();
      expect(utilityServiceStub.getStorageData).toHaveBeenCalled();
      expect(permissionFilterServiceStub.filterApi).toHaveBeenCalled();
    });
  });

  xdescribe('initAssignForm', () => {
    it('makes expected calls', () => {
      const formBuilderStub: FormBuilder = fixture.debugElement.injector.get(FormBuilder);
      spyOn(component, 'setReassignOrderObject').and.callThrough();
      spyOn(formBuilderStub, 'group').and.callThrough();
      component.initAssignForm();
      expect(component.setReassignOrderObject).toHaveBeenCalled();
      expect(formBuilderStub.group).toHaveBeenCalled();
    });
  });

  xdescribe('initCustomFilterForm', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(UtilityService);
      const formBuilderStub: FormBuilder = fixture.debugElement.injector.get(FormBuilder);
      spyOn(component, 'changeCustomFilter').and.callThrough();
      spyOn(utilityServiceStub, 'reverseDate').and.callThrough();
      spyOn(utilityServiceStub, 'translationService').and.callThrough();
      spyOn(formBuilderStub, 'group').and.callThrough();
      component.initCustomFilterForm();
      expect(component.changeCustomFilter).toHaveBeenCalled();
      expect(utilityServiceStub.reverseDate).toHaveBeenCalled();
      expect(utilityServiceStub.translationService).toHaveBeenCalled();
      expect(formBuilderStub.group).toHaveBeenCalled();
    });
  });

  describe('initSearchForm', () => {
    it('makes expected calls', () => {
      const formBuilderStub: FormBuilder = fixture.debugElement.injector.get(FormBuilder);
      spyOn(formBuilderStub, 'group').and.callThrough();
      component.initSearchForm();
      expect(formBuilderStub.group).toHaveBeenCalled();
    });
  });

  xdescribe('searchApplication', () => {
    it('makes expected calls', () => {
      spyOn(component, 'setCustomFilter').and.callThrough();
      spyOn(component, 'resetData').and.callThrough();
      spyOn(component, 'getStatusCount').and.callThrough();
      component.searchApplication();
      expect(component.setCustomFilter).toHaveBeenCalled();
      expect(component.resetData).toHaveBeenCalled();
      expect(component.getStatusCount).toHaveBeenCalled();
    });
  });

  xdescribe('changeCustomFilter', () => {
    it('makes expected calls', () => {
      spyOn(component, 'setCustomFilter').and.callThrough();
      spyOn(component, 'getFilteredCount').and.callThrough();
      spyOn(component, 'getApplicationsList').and.callThrough();
      component.changeCustomFilter();
      expect(component.setCustomFilter).toHaveBeenCalled();
      expect(component.getFilteredCount).toHaveBeenCalled();
      expect(component.getApplicationsList).toHaveBeenCalled();
    });
  });

  describe('getFilteredCount', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(UtilityService);
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(MasterService);
      spyOn(utilityServiceStub, 'ifFormatedDate').and.callThrough();
      spyOn(masterServiceStub, 'getData').and.callThrough();
      component.getFilteredCount();
      expect(utilityServiceStub.ifFormatedDate).not.toHaveBeenCalled();
      expect(masterServiceStub.getData).not.toHaveBeenCalled();
    });
  });

  xdescribe('resetFilter', () => {
    it('makes expected calls', () => {
      spyOn(component, 'initCustomFilterForm').and.callThrough();
      spyOn(component, 'initSearchForm').and.callThrough();
      spyOn(component, 'resetData').and.callThrough();
      spyOn(component, 'getStatusCount').and.callThrough();
      component.resetFilter();
      expect(component.initCustomFilterForm).toHaveBeenCalled();
      expect(component.initSearchForm).toHaveBeenCalled();
      expect(component.resetData).toHaveBeenCalled();
      expect(component.getStatusCount).toHaveBeenCalled();
    });
  });

  describe('getApplicationsList', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(UtilityService);
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(MasterService);
      spyOn(component, 'getAppraisalList').and.callThrough();
      spyOn(utilityServiceStub, 'ifFormatedDate').and.callThrough();
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      spyOn(masterServiceStub, 'getData').and.callThrough();
      component.getApplicationsList();
      expect(component.getAppraisalList).not.toHaveBeenCalled();
      expect(utilityServiceStub.ifFormatedDate).not.toHaveBeenCalled();
      expect(utilityServiceStub.compareValues).not.toHaveBeenCalled();
      expect(masterServiceStub.getData).not.toHaveBeenCalled();
    });
  });

  describe('scrollEvent', () => {
    it('makes expected calls', () => {
      spyOn(component, 'advanceSearch').and.callThrough();
      spyOn(component, 'getApplicationsList').and.callThrough();
      component.scrollEvent();
      expect(component.advanceSearch).not.toHaveBeenCalled();
      expect(component.getApplicationsList).not.toHaveBeenCalled();
    });
  });

  xdescribe('getAppraisalList', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(MasterService);
      spyOn(masterServiceStub, 'getData').and.callThrough();
      component.getAppraisalList();
      expect(masterServiceStub.getData).toHaveBeenCalled();
    });
  });

  describe('getEmpoyeeRole', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(MasterService);
      spyOn(masterServiceStub, 'getMasters').and.callThrough();
      component.getEmpoyeeRole();
      expect(masterServiceStub.getMasters).toHaveBeenCalled();
    });
  });

  describe('assignApplication', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(UtilityService);
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(MasterService);
      spyOn(component, 'removeApplicantGroupFromArray').and.callThrough();
      spyOn(component, 'resetData').and.callThrough();
      spyOn(component, 'getStatusCount').and.callThrough();
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      spyOn(utilityServiceStub, 'toastDisplay').and.callThrough();
      spyOn(utilityServiceStub, 'translationService').and.callThrough();
      spyOn(masterServiceStub, 'postCall').and.callThrough();
      component.assignApplication();
      expect(component.removeApplicantGroupFromArray).not.toHaveBeenCalled();
      expect(component.resetData).not.toHaveBeenCalled();
      expect(component.getStatusCount).not.toHaveBeenCalled();
      expect(utilityServiceStub.compareValues).toHaveBeenCalled();
      expect(utilityServiceStub.toastDisplay).not.toHaveBeenCalled();
      expect(utilityServiceStub.translationService).toHaveBeenCalled();
      expect(masterServiceStub.postCall).not.toHaveBeenCalled();
    });
  });

  describe('loadNationality', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(MasterService);
      spyOn(masterServiceStub, 'getMasterData').and.callThrough();
      component.loadNationality();
      expect(masterServiceStub.getMasterData).toHaveBeenCalled();
    });
  });

  describe('filterAppraisalList', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(UtilityService);
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      component.filterAppraisalList();
      expect(utilityServiceStub.compareValues).not.toHaveBeenCalled();
    });
  });

  describe('isAllSelected', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(UtilityService);
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      component.isAllSelected();
      expect(utilityServiceStub.compareValues).toHaveBeenCalled();
    });
  });

  describe('masterToggle', () => {
    it('makes expected calls', () => {
      spyOn(component, 'isAllSelected').and.callThrough();
      component.masterToggle();
      expect(component.isAllSelected).toHaveBeenCalled();
    });
  });
});
