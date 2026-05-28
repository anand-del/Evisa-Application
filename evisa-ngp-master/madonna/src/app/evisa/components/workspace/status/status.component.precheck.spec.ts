import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { SimpleChanges } from '@angular/core';
import { MasterService } from '@services/master.service';
import { FormBuilder } from '@angular/forms';
import { UtilityService } from '@shared-utility/services/utility.service';
import { AppConstants } from '@shared-models/constants';
import { WorkspaceDetailStatusComponent } from './status.component';
import { TranslateModule } from '@ngx-translate/core';

export class MockMasterService extends MasterService {}

describe('WorkspaceDetailStatusComponent', () => {
  let component: WorkspaceDetailStatusComponent;
  let fixture: ComponentFixture<WorkspaceDetailStatusComponent>;

  beforeEach(() => {
    const masterServiceStub = () => ({
      getData: apiURL => ({ subscribe: f => f({}) }),
      postCall: (apiURL, value) => ({ subscribe: f => f({}) })
    });
    const formBuilderStub = () => ({
      group: object => ({}),
      array: array => ({}),
      control: string1 => ({})
    });
    const utilityServiceStub = () => ({
      onResponsesAlertBar: object => ({}),
      validateFileExtensionAndSize: (size, arg, arg2, name) => ({
        isValidEx: {},
        isValidFs: {}
      }),
      translationService: (string2, string1, object) => ({}),
      compareValues: (appraiserId, arg1) => ({})
    });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [WorkspaceDetailStatusComponent],
      imports: [TranslateModule.forRoot()],
      providers: [
        { provide: MasterService, useFactory: masterServiceStub },
        { provide: FormBuilder, useFactory: formBuilderStub },
        { provide: UtilityService, useFactory: utilityServiceStub }
      ]
    });
    spyOn(WorkspaceDetailStatusComponent.prototype, 'initForm');
    spyOn(WorkspaceDetailStatusComponent.prototype, 'initAssignForm');
    fixture = TestBed.createComponent(WorkspaceDetailStatusComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`checklists has default value`, () => {
    expect(component.checklists).toEqual([]);
  });

  it(`tenantBasedStatus has default value`, () => {
    expect(component.tenantBasedStatus).toEqual([]);
  });

  it(`checkList has default value`, () => {
    expect(component.checkList).toEqual([]);
  });

  it(`constant has default value`, () => {
    expect(component.constant).toEqual(AppConstants);
  });

  it(`hideUploadEvoa has default value`, () => {
    expect(component.hideUploadEvoa).toEqual(false);
  });

  it(`evoaUploaded has default value`, () => {
    expect(component.evoaUploaded).toEqual(false);
  });

  it(`checkListFormArray has default value`, () => {
    expect(component.checkListFormArray).toEqual([]);
  });

  describe('ngOnChanges', () => {
    it('makes expected calls', () => {
      const simpleChangesStub: SimpleChanges = {} as any;
      spyOn(component, 'getStatusSummary').and.callThrough();
      spyOn(component, 'getEvoa').and.callThrough();
      component.ngOnChanges(simpleChangesStub);
      expect(component.getStatusSummary).not.toHaveBeenCalled();
      expect(component.getEvoa).not.toHaveBeenCalled();
    });
  });

  describe('constructor', () => {
    it('makes expected calls', () => {
      expect(
        WorkspaceDetailStatusComponent.prototype.initForm
      ).toHaveBeenCalled();
      expect(
        WorkspaceDetailStatusComponent.prototype.initAssignForm
      ).toHaveBeenCalled();
    });
  });

  describe('initForm', () => {
    it('makes expected calls', () => {
      const formBuilderStub: FormBuilder = fixture.debugElement.injector.get(
        FormBuilder
      );
      spyOn(formBuilderStub, 'group').and.callThrough();
      spyOn(formBuilderStub, 'array').and.callThrough();
      (component.initForm as jasmine.Spy).and.callThrough();
      component.initForm();
      expect(formBuilderStub.group).toHaveBeenCalled();
      expect(formBuilderStub.array).toHaveBeenCalled();
    });
  });

  describe('initAssignForm', () => {
    it('makes expected calls', () => {
      const formBuilderStub: FormBuilder = fixture.debugElement.injector.get(
        FormBuilder
      );
      spyOn(formBuilderStub, 'group').and.callThrough();
      (component.initAssignForm as jasmine.Spy).and.callThrough();
      component.initAssignForm();
      expect(formBuilderStub.group).toHaveBeenCalled();
    });
  });

  describe('getStatusSummary', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      spyOn(component, 'getStatus').and.callThrough();
      spyOn(masterServiceStub, 'getData').and.callThrough();
      component.getStatusSummary();
      expect(component.getStatus).toHaveBeenCalled();
      expect(masterServiceStub.getData).toHaveBeenCalled();
    });
  });

  xdescribe('getStatus', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      spyOn(masterServiceStub, 'getData').and.callThrough();
      component.getStatus();
      expect(masterServiceStub.getData).toHaveBeenCalled();
    });
  });

  describe('statusSubmit', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      (component.initForm as jasmine.Spy).calls.reset();
      spyOn(masterServiceStub, 'getData').and.callThrough();
      component.statusSubmit();
      expect(component.initForm).toHaveBeenCalled();
      expect(masterServiceStub.getData).toHaveBeenCalled();
    });
  });

  describe('submitComment', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      const formBuilderStub: FormBuilder = fixture.debugElement.injector.get(
        FormBuilder
      );
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      spyOn(masterServiceStub, 'postCall').and.callThrough();
      spyOn(formBuilderStub, 'control').and.callThrough();
      spyOn(formBuilderStub, 'array').and.callThrough();
      spyOn(utilityServiceStub, 'onResponsesAlertBar').and.callThrough();
      component.submitComment();
      expect(masterServiceStub.postCall).not.toHaveBeenCalled();
      expect(formBuilderStub.control).not.toHaveBeenCalled();
      expect(formBuilderStub.array).not.toHaveBeenCalled();
      expect(utilityServiceStub.onResponsesAlertBar).not.toHaveBeenCalled();
    });
  });

  describe('assignApplication', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      spyOn(component, 'submitComment').and.callThrough();
      spyOn(masterServiceStub, 'postCall').and.callThrough();
      component.assignApplication();
      expect(component.submitComment).not.toHaveBeenCalled();
      expect(masterServiceStub.postCall).not.toHaveBeenCalled();
    });
  });

  xdescribe('getEvoa', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      spyOn(masterServiceStub, 'getData').and.callThrough();
      component.getEvoa();
      expect(masterServiceStub.getData).toHaveBeenCalled();
    });
  });

  xdescribe('showHideStattusDropdown', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      component.showHideStattusDropdown();
      expect(utilityServiceStub.compareValues).toHaveBeenCalled();
    });
  });

  xdescribe('disableSubmitButton', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      component.disableSubmitButton();
      expect(utilityServiceStub.compareValues).toHaveBeenCalled();
    });
  });

  xdescribe('showUploadEvoaButton', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      component.showUploadEvoaButton();
      expect(utilityServiceStub.compareValues).toHaveBeenCalled();
    });
  });
});
