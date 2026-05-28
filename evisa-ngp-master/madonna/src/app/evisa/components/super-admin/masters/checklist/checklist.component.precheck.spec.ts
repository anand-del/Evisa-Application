import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { UtilityService } from '@shared-utility/services/utility.service';
import { Sort } from '@angular/material/sort';
import { MasterService } from '@services/master.service';
import { FormBuilder } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { ChecklistComponent } from './checklist.component';
import { TranslateModule } from '@ngx-translate/core';
import { RouterTestingModule } from '@angular/router/testing';

describe('ChecklistComponent', () => {
  let component: ChecklistComponent;
  let fixture: ComponentFixture<ChecklistComponent>;

  beforeEach(() => {
    const utilityServiceStub = () => ({
      toastDisplay: (string1, data) => ({}),
      sortData: (sort, data) => ({})
    });
    const masterServiceStub = () => ({
      getData: statusByTenant => ({ subscribe: f => f({}) }),
      postCall: (checklist, value) => ({ subscribe: f => f({}) })
    });
    const formBuilderStub = () => ({ group: object => ({}) });
    TestBed.configureTestingModule({
      imports: [FormsModule, TranslateModule.forRoot(), RouterTestingModule],
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [ChecklistComponent],
      providers: [
        { provide: UtilityService, useFactory: utilityServiceStub },
        { provide: MasterService, useFactory: masterServiceStub },
        { provide: FormBuilder, useFactory: formBuilderStub }
      ]
    });
    fixture = TestBed.createComponent(ChecklistComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`columnsToDisplay has default value`, () => {
    expect(component.columnsToDisplay).toEqual([]);
  });

  it(`tenantBasedStatusList has default value`, () => {
    expect(component.tenantBasedStatusList).toEqual([]);
  });

  it(`checklists has default value`, () => {
    expect(component.checklists).toEqual([]);
  });

  it(`editdisabled has default value`, () => {
    expect(component.editdisabled).toEqual(true);
  });

  it(`addnewRecord has default value`, () => {
    expect(component.addnewRecord).toEqual(false);
  });

  it(`saveAttempt has default value`, () => {
    expect(component.saveAttempt).toEqual(false);
  });

  describe('sortData', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      const sortStub: Sort = {} as any;
      spyOn(utilityServiceStub, 'sortData').and.callThrough();
      component.sortData(sortStub);
      expect(utilityServiceStub.sortData).toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    it('makes expected calls', () => {
      spyOn(component, 'getStatus').and.callThrough();
      component.ngOnInit();
      expect(component.getStatus).toHaveBeenCalled();
    });
  });

  describe('getStatus', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      spyOn(component, 'getCheckListByStatus').and.callThrough();
      spyOn(masterServiceStub, 'getData').and.callThrough();
      component.getStatus();
      expect(component.getCheckListByStatus).not.toHaveBeenCalled();
      expect(masterServiceStub.getData).toHaveBeenCalled();
    });
  });

  describe('getCheckListByStatus', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      spyOn(masterServiceStub, 'getData').and.callThrough();
      component.getCheckListByStatus();
      expect(masterServiceStub.getData).toHaveBeenCalled();
    });
  });

  describe('cancelButtonClick', () => {
    it('makes expected calls', () => {
      spyOn(component, 'getCheckListByStatus').and.callThrough();
      component.cancelButtonClick();
      expect(component.getCheckListByStatus).toHaveBeenCalled();
    });
  });
});
