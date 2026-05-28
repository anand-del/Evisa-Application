import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Sort } from '@angular/material/sort';
import { Router } from '@angular/router';
import { UtilityService } from '@shared-utility/services/utility.service';
import { DatashareService } from '@services/datashare.service';
import { PermissionFilterService } from '@shared-utility/services/permission-filter.service';
import { MasterService } from '@services/master.service';
import { AppConstants } from '@shared-models/constants';
import { FormsModule } from '@angular/forms';
import { ReportsComponent } from './reports.component';
import { TranslateModule } from '@ngx-translate/core';
import { RouterTestingModule } from '@angular/router/testing';

describe('ReportsComponent', () => {
  let component: ReportsComponent;
  let fixture: ComponentFixture<ReportsComponent>;

  beforeEach(() => {
    const formGroupStub = () => ({ get: (string1) => ({}), invalid: (string1) => ({}) });
    const formBuilderStub = () => ({ group: object => ({}) });
    const routerStub = () => ({
      url: {},
      events: { pipe: () => ({ subscribe: f => f({}) }) },
      navigate: array => ({})
    });
    const utilityServiceStub = () => ({
      getStorageData: permissions => ({}),
      splitSliceElement: (currentUrl, string1, number2, number1) => ({
        join: () => ({})
      }),
      compareValues: (routeUrl, sectionRoute) => ({}),
      splitSliceWithoutEnd: (url, string1, number1) => ({ join: () => ({}) }),
      ifFormatedDate: arg => ({}),
      translationService: (string2, string1) => ({}),
      sortData: (sort, tabledata) => ({})
    });
    const datashareServiceStub = () => ({
      threeMonthBackDate: {},
      currentMonthDate: {}
    });
    const permissionFilterServiceStub = () => ({
      filterApi: activeChild => ({})
    });
    const masterServiceStub = () => ({
      postCall: (arg, value) => ({}),
      getData: (arg, value) => ({ subscribe: f => f({}) }),
      getFile: (arg, value) => ({ subscribe: f => f({}) }),
      getMasterData: nationality => ({ subscribe: f => f({}) })
    });
    TestBed.configureTestingModule({
      imports: [FormsModule, TranslateModule.forRoot(), RouterTestingModule],
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [ReportsComponent],
      providers: [
        { provide: FormBuilder, useFactory: formBuilderStub },
        // { provide: Router, useFactory: routerStub },
        { provide: UtilityService, useFactory: utilityServiceStub },
        { provide: DatashareService, useFactory: datashareServiceStub },
        {
          provide: PermissionFilterService,
          useFactory: permissionFilterServiceStub
        },
        { provide: MasterService, useFactory: masterServiceStub },
        { provide: FormGroup, useFactory: formGroupStub }
      ]
    });
    spyOn(ReportsComponent.prototype, 'initCustomFilter');
    spyOn(ReportsComponent.prototype, 'listChild');
    fixture = TestBed.createComponent(ReportsComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`parentRoutes has default value`, () => {
    expect(component.parentRoutes).toEqual([]);
  });

  it(`childRoutes has default value`, () => {
    expect(component.childRoutes).toEqual([]);
  });

  it(`AppConstants has default value`, () => {
    expect(component.AppConstants).toEqual(AppConstants);
  });

  it(`nationality has default value`, () => {
    expect(component.nationality).toEqual([]);
  });

  it(`residency has default value`, () => {
    expect(component.residency).toEqual([]);
  });

  it(`visaType has default value`, () => {
    expect(component.visaType).toEqual([]);
  });

  it(`visaCategory has default value`, () => {
    expect(component.visaCategory).toEqual([]);
  });

  it(`status has default value`, () => {
    expect(component.status).toEqual([]);
  });

  it(`appraisalList has default value`, () => {
    expect(component.appraisalList).toEqual([]);
  });

  describe('sortData', () => {
    it('makes expected calls', () => {
      const sortStub: Sort = {} as any;
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      spyOn(utilityServiceStub, 'sortData').and.callThrough();
      component.sortData(sortStub);
      expect(utilityServiceStub.sortData).toHaveBeenCalled();
    });
  });

  describe('constructor', () => {
    it('makes expected calls', () => {
      expect(ReportsComponent.prototype.initCustomFilter).toHaveBeenCalled();
      expect(ReportsComponent.prototype.listChild).toHaveBeenCalled();
    });
  });

  describe('onScroll', () => {
    it('makes expected calls', () => {
      spyOn(component, 'reportApiRequest').and.callThrough();
      component.onScroll();
      expect(component.reportApiRequest).not.toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    it('makes expected calls', () => {
      ( component.listChild as jasmine.Spy ).calls.reset();
      spyOn(component, 'loadNationality').and.callThrough();
      spyOn(component, 'getAppraisalList').and.callThrough();
      component.ngOnInit();
      expect(component.listChild).not.toHaveBeenCalled();
      expect(component.loadNationality).toHaveBeenCalled();
      expect(component.getAppraisalList).toHaveBeenCalled();
    });
  });

  describe('initCustomFilter', () => {
    it('makes expected calls', () => {
      const formBuilderStub: FormBuilder = fixture.debugElement.injector.get(
        FormBuilder
      );
      spyOn(formBuilderStub, 'group').and.callThrough();
      (component.initCustomFilter as jasmine.Spy).and.callThrough();
      component.initCustomFilter();
      expect(formBuilderStub.group).toHaveBeenCalled();
    });
  });

  describe('reportApiRequest', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      spyOn(utilityServiceStub, 'ifFormatedDate').and.callThrough();
      spyOn(utilityServiceStub, 'translationService').and.callThrough();
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      spyOn(masterServiceStub, 'postCall').and.callThrough();
      spyOn(masterServiceStub, 'getData').and.callThrough();
      component.reportApiRequest();
      expect(utilityServiceStub.ifFormatedDate).not.toHaveBeenCalled();
      expect(utilityServiceStub.translationService).not.toHaveBeenCalled();
      expect(utilityServiceStub.compareValues).not.toHaveBeenCalled();
      expect(masterServiceStub.postCall).not.toHaveBeenCalled();
      expect(masterServiceStub.getData).not.toHaveBeenCalled();
    });
  });

  xdescribe('submitFilter', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      spyOn(component, 'reportApiRequest').and.callThrough();
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      component.submitFilter();
      expect(component.reportApiRequest).toHaveBeenCalled();
      expect(utilityServiceStub.compareValues).toHaveBeenCalled();
    });
  });

  describe('loadNationality', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      spyOn(masterServiceStub, 'getMasterData').and.callThrough();
      component.loadNationality();
      expect(masterServiceStub.getMasterData).toHaveBeenCalled();
    });
  });

  describe('getAppraisalList', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      spyOn(masterServiceStub, 'getData').and.callThrough();
      component.getAppraisalList();
      expect(masterServiceStub.getData).toHaveBeenCalled();
    });
  });
});
