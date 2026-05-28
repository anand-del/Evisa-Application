import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { PermissionFilterService } from '@shared-utility/services/permission-filter.service';
import { MasterService } from '@services/master.service';
import { UtilityService } from '@shared-utility/services/utility.service';
import { FormBuilder } from '@angular/forms';
import { DatashareService } from '@services/datashare.service';
import { GraphComponent } from './graph.component';
import { RouterTestingModule } from '@angular/router/testing';

describe('GraphComponent', () => {
  let component: GraphComponent;
  let fixture: ComponentFixture<GraphComponent>;

  beforeEach(() => {
    const permissionFilterServiceStub = () => ({ filterApi: () => ({}) });
    const masterServiceStub = () => ({
      getData: (arg, value) => ({ subscribe: f => f({}) })
    });
    const utilityServiceStub = () => ({
      reverseDate: arg => ({}),
      translationService: (sstring1, string2) => ({})
    });
    const formBuilderStub = () => ({ group: object => ({}) });
    const datashareServiceStub = () => ({
      threeMonthBackDate: {},
      currentMonthDate: {}
    });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [GraphComponent],
      imports: [RouterTestingModule],
      providers: [
        {
          provide: PermissionFilterService,
          useFactory: permissionFilterServiceStub
        },
        { provide: MasterService, useFactory: masterServiceStub },
        { provide: UtilityService, useFactory: utilityServiceStub },
        { provide: FormBuilder, useFactory: formBuilderStub },
        { provide: DatashareService, useFactory: datashareServiceStub }
      ]
    });
    fixture = TestBed.createComponent(GraphComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`responseObj has default value`, () => {
    expect(component.responseObj).toEqual([]);
  });

  xdescribe('ngOnInit', () => {
    it('makes expected calls', () => {
      spyOn(component, 'initForm').and.callThrough();
      spyOn(component, 'graphApiRequest').and.callThrough();
      component.ngOnInit();
      expect(component.initForm).toHaveBeenCalled();
      expect(component.graphApiRequest).toHaveBeenCalled();
    });
  });

  xdescribe('initForm', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      const formBuilderStub: FormBuilder = fixture.debugElement.injector.get(
        FormBuilder
      );
      spyOn(component, 'graphApiRequest').and.callThrough();
      spyOn(utilityServiceStub, 'reverseDate').and.callThrough();
      spyOn(utilityServiceStub, 'translationService').and.callThrough();
      spyOn(formBuilderStub, 'group').and.callThrough();
      component.initForm();
      expect(component.graphApiRequest).toHaveBeenCalled();
      expect(utilityServiceStub.reverseDate).toHaveBeenCalled();
      expect(utilityServiceStub.translationService).toHaveBeenCalled();
      expect(formBuilderStub.group).toHaveBeenCalled();
    });
  });

  describe('graphApiRequest', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      spyOn(masterServiceStub, 'getData').and.callThrough();
      component.graphApiRequest();
      expect(masterServiceStub.getData).not.toHaveBeenCalled();
    });
  });
});
