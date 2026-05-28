import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { SessionService } from '@providers/services/session.service';
import { FormGroup } from '@angular/forms';
import { FormBuilder } from '@angular/forms';
import { HttpService } from '@utilities/services/http.service';
import { UtilityService } from '@utilities/services/utility.service';
import { CoreSessionService } from '@vapnpm/vap-dynamic-form';
import { Constants } from '@models/constants';
import { ReviewApplicationComponent } from './review-application.component';
import { TranslateModule } from '@ngx-translate/core';

export class MockHttpService extends HttpService {}

describe('ReviewApplicationComponent', () => {
  let component: ReviewApplicationComponent;
  let fixture: ComponentFixture<ReviewApplicationComponent>;

  beforeEach(() => {
    const sessionServiceStub = () => ({
      applicantAplhaId: {},
      applicantGroupAplhaId: {}
    });
    const formBuilderStub = () => ({ group: (_object) => ({}) });
    const httpServiceStub = () => ({
      doGet: (_getEligibility, _arg) => ({
        toPromise: () => ({ catch: () => ({ then: () => ({}) }) })
      }),
      doPost: (_updateApplicant, _formDataObject) => ({
        toPromise: () => ({ then: () => ({ catch: () => ({}) }) })
      })
    });
    const formGroupStub = () => ({ get: (_string) => ({}) });
    const utilityServiceStub = () => ({
      disableBrowswerBack: () => ({}),
      strictCompare: (_arg, _arg1) => ({})
    });
    const coreSessionServiceStub = () => ({ getAllModulesSchema: () => ({}) });
    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [ReviewApplicationComponent],
      providers: [
        { provide: SessionService, useFactory: sessionServiceStub },
        { provide: FormBuilder, useFactory: formBuilderStub },
        { provide: FormGroup, useFactory: formGroupStub },
        { provide: HttpService, useFactory: httpServiceStub },
        { provide: UtilityService, useFactory: utilityServiceStub },
        { provide: CoreSessionService, useFactory: coreSessionServiceStub }
      ]
    });
    fixture = TestBed.createComponent(ReviewApplicationComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`constants has default value`, () => {
    expect(component.constants).toEqual(Constants);
  });

  it(`editable has default value`, () => {
    expect(component.editable).toEqual(false);
  });

  describe('ngOnInit', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(UtilityService);
      spyOn(component, 'createContactForm').and.callThrough();
      spyOn(component, 'getContactDetails').and.callThrough();
      spyOn(utilityServiceStub, 'disableBrowswerBack').and.callThrough();
      component.ngOnInit();
      expect(component.createContactForm).toHaveBeenCalled();
      expect(component.getContactDetails).toHaveBeenCalled();
      expect(utilityServiceStub.disableBrowswerBack).toHaveBeenCalled();
    });
  });

  describe('createContactForm', () => {
    it('makes expected calls', () => {
      const formBuilderStub: FormBuilder = fixture.debugElement.injector.get(FormBuilder);
      spyOn(formBuilderStub, 'group').and.callThrough();
      component.createContactForm();
      expect(formBuilderStub.group).toHaveBeenCalled();
    });
  });

  xdescribe('enableForm', () => {
    it('makes expected calls', () => {
      const formGroupStub: FormGroup = fixture.debugElement.injector.get(FormGroup);
      spyOn(formGroupStub, 'get').and.callThrough();
      spyOn(component, 'setFormDisableProp').and.callThrough();
      component.enableForm();
      expect(component.setFormDisableProp).toHaveBeenCalled();
    });
  });

  describe('getContactDetails', () => {
    it('makes expected calls', () => {
      const httpServiceStub: HttpService = fixture.debugElement.injector.get(HttpService);
      spyOn(httpServiceStub, 'doGet').and.callThrough();
      component.getContactDetails();
      expect(httpServiceStub.doGet).toHaveBeenCalled();
    });
  });
});
