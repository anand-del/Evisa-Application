import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { SimpleChanges } from '@angular/core';
import { ElementRef } from '@angular/core';
import { MasterService } from '@services/master.service';
import { FormGroup } from '@angular/forms';
import { FormBuilder } from '@angular/forms';
import { UtilityService } from '@shared-utility/services/utility.service';
import { SessionService } from '@services/session.service';
import { DatashareService } from '@services/datashare.service';
import { AppConstants } from '@shared-models/constants';
import { FormsModule } from '@angular/forms';
import { ApplicationDetailsComponent } from './application-details.component';

xdescribe('ApplicationDetailsComponent', () => {
  let component: ApplicationDetailsComponent;
  let fixture: ComponentFixture<ApplicationDetailsComponent>;

  beforeEach(() => {
    const elementRefStub = () => ({
      nativeElement: { querySelector: () => ({ scrollIntoView: () => ({}) }) }
    });
    const masterServiceStub = () => ({
      getData: apiURL => ({ subscribe: f => f({}) }),
      postCall: (apiURL, dataToSave) => ({ subscribe: f => f({}) }),
      getFile: (apiURL, dataToSend) => ({ subscribe: f => f({}) })
    });
    const formBuilderStub = () => ({ group: object => ({}) });
    const utilityServiceStub = () => ({
      compareValues: (val, arg) => ({}),
      removeStorageItem: expecteddeliverydate => ({}),
      setStorageData: (expecteddeliverydate, arg) => ({}),
      getStorageData: noofdays => ({}),
      onResponsesAlertBar: object => ({}),
      resetAllFormFields: form => ({}),
      validateAllFormFields: form => ({}),
      validateFileExtensionAndSize: (
        size,
        fileTypes,
        allowedMaxFileSize,
        name
      ) => ({ isValidEx: {}, isValidFs: {} }),
      translationService: (string2, string1, object) => ({})
    });
    const sessionServiceStub = () => ({});
    const datashareServiceStub = () => ({
      vafEditEnable: { subscribe: f => f({}), next: () => ({}) },
      saveVAF: { subscribe: f => f({}) }
    });
    const customValidatorStub = () => ({ removeError: (form, string1) => ({}) });
    const commonServiceStub = () => ({
      extractAndConstructParams: (params, form) => ({})
    });
    TestBed.configureTestingModule({
      imports: [FormsModule],
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [ApplicationDetailsComponent],
      providers: [
        { provide: ElementRef, useFactory: elementRefStub },
        { provide: MasterService, useFactory: masterServiceStub },
        { provide: FormBuilder, useFactory: formBuilderStub },
        { provide: UtilityService, useFactory: utilityServiceStub },
        { provide: SessionService, useFactory: sessionServiceStub },
        { provide: DatashareService, useFactory: datashareServiceStub }
      ]
    });
    spyOn(ApplicationDetailsComponent.prototype, 'initAssignForm');
    fixture = TestBed.createComponent(ApplicationDetailsComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`allDocuments has default value`, () => {
    expect(component.allDocuments).toEqual([]);
  });

  it(`schemaArray has default value`, () => {
    expect(component.schemaArray).toEqual([]);
  });

  it(`setOfForms has default value`, () => {
    expect(component.setOfForms).toEqual([]);
  });

  it(`fields has default value`, () => {
    expect(component.fields).toEqual([]);
  });

  it(`constant has default value`, () => {
    expect(component.constant).toEqual(AppConstants);
  });

  it(`filteredDocuments has default value`, () => {
    expect(component.filteredDocuments).toEqual([]);
  });

  it(`counter has default value`, () => {
    expect(component.counter).toEqual(0);
  });

  it(`documentFilteredTypeArray has default value`, () => {
    expect(component.documentFilteredTypeArray).toEqual([]);
  });

  describe('ngOnChanges', () => {
    it('makes expected calls', () => {
      const simpleChangesStub: SimpleChanges = {} as any;
      spyOn(component, 'getStatus').and.callThrough();
      spyOn(component, 'assignApplication').and.callThrough();
      spyOn(component, 'getApplicantDocumentsSummary').and.callThrough();
      component.ngOnChanges(simpleChangesStub);
      expect(component.getStatus).not.toHaveBeenCalled();
      expect(component.assignApplication).not.toHaveBeenCalled();
      expect(component.getApplicantDocumentsSummary).not.toHaveBeenCalled();
    });
  });

  describe('constructor', () => {
    it('makes expected calls', () => {
      expect(
        ApplicationDetailsComponent.prototype.initAssignForm
      ).toHaveBeenCalled();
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

  describe('getVafDetails', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      spyOn(masterServiceStub, 'getData').and.callThrough();
      component.getVafDetails();
      expect(masterServiceStub.getData).toHaveBeenCalled();
    });
  });

  describe('getValidationValues', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      spyOn(masterServiceStub, 'getData').and.callThrough();
      spyOn(utilityServiceStub, 'removeStorageItem').and.callThrough();
      spyOn(utilityServiceStub, 'setStorageData').and.callThrough();
      component.getValidationValues();
      expect(masterServiceStub.getData).toHaveBeenCalled();
      expect(utilityServiceStub.removeStorageItem).toHaveBeenCalled();
      expect(utilityServiceStub.setStorageData).toHaveBeenCalled();
    });
  });

  describe('assignApplication', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      spyOn(masterServiceStub, 'postCall').and.callThrough();
      component.assignApplication();
      expect(masterServiceStub.postCall).not.toHaveBeenCalled();
    });
  });

  describe('getApplicantDocumentsSummary', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      spyOn(component, 'getDocument').and.callThrough();
      spyOn(masterServiceStub, 'getData').and.callThrough();
      component.getApplicantDocumentsSummary();
      expect(component.getDocument).not.toHaveBeenCalled();
      expect(masterServiceStub.getData).toHaveBeenCalled();
    });
  });

  describe('downloadevisa', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      spyOn(masterServiceStub, 'getData').and.callThrough();
      component.downloadevisa();
      expect(masterServiceStub.getData).toHaveBeenCalled();
    });
  });

  describe('downloadAllDocuments', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      spyOn(masterServiceStub, 'getData').and.callThrough();
      component.downloadAllDocuments();
      expect(masterServiceStub.getData).toHaveBeenCalled();
    });
  });

  describe('deleteDocument', () => {
    it('makes expected calls', () => {
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      spyOn(component, 'getDocument').and.callThrough();
      spyOn(masterServiceStub, 'getData').and.callThrough();
      spyOn(utilityServiceStub, 'onResponsesAlertBar').and.callThrough();
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      component.deleteDocument();
      expect(component.getDocument).not.toHaveBeenCalled();
      expect(masterServiceStub.getData).not.toHaveBeenCalled();
      expect(utilityServiceStub.onResponsesAlertBar).not.toHaveBeenCalled();
      expect(utilityServiceStub.compareValues).not.toHaveBeenCalled();
    });
  });

  xdescribe('showHideDocumentUploadButton', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      component.showHideDocumentUploadButton();
      expect(utilityServiceStub.compareValues).toHaveBeenCalled();
    });
  });
});
