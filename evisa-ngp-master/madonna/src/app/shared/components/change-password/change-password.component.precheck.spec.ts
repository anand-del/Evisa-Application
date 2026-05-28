import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { DatashareService } from '@services/datashare.service';
import { FormBuilder } from '@angular/forms';
import { UtilityService } from '@shared-utility/services/utility.service';
import { MasterService } from '@services/master.service';
import { ChangePasswordComponent } from './change-password.component';
import { AppConstants } from '@shared-models/constants';

describe('ChangePasswordComponent', () => {
  let component: ChangePasswordComponent;
  let fixture: ComponentFixture<ChangePasswordComponent>;

  beforeEach(() => {
    const datashareServiceStub = () => ({
      changePassword: { subscribe: f => f({}), next: () => ({}) }
    });
    const formBuilderStub = () => ({ group: object => ({}) });
    const utilityServiceStub = () => ({
      patternValidator: (hasNumber, object) => ({}),
      compareValues: (newPassword, confirmPassword) => ({}),
      toastDisplay: (string1, response) => ({})
    });
    const masterServiceStub = () => ({
      postCall: (changePassword, value) => ({ subscribe: f => f({}) })
    });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [ChangePasswordComponent],
      providers: [
        { provide: DatashareService, useFactory: datashareServiceStub },
        { provide: FormBuilder, useFactory: formBuilderStub },
        { provide: UtilityService, useFactory: utilityServiceStub },
        { provide: MasterService, useFactory: masterServiceStub }
      ]
    });
    fixture = TestBed.createComponent(ChangePasswordComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`filterLimit has default value`, () => {
    expect(component.filterLimit).toEqual(AppConstants.filterLimit);
  });

  xdescribe('ngOnInit', () => {
    it('makes expected calls', () => {
      const formBuilderStub: FormBuilder = fixture.debugElement.injector.get(
        FormBuilder
      );
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      spyOn(formBuilderStub, 'group').and.callThrough();
      spyOn(utilityServiceStub, 'patternValidator').and.callThrough();
      component.ngOnInit();
      expect(formBuilderStub.group).toHaveBeenCalled();
      expect(utilityServiceStub.patternValidator).toHaveBeenCalled();
    });
  });

  describe('onSubmitForm', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      spyOn(component, 'closeFilter').and.callThrough();
      spyOn(component, 'resetForm').and.callThrough();
      spyOn(utilityServiceStub, 'toastDisplay').and.callThrough();
      spyOn(masterServiceStub, 'postCall').and.callThrough();
      component.onSubmitForm();
      expect(component.closeFilter).not.toHaveBeenCalled();
      expect(component.resetForm).not.toHaveBeenCalled();
      expect(utilityServiceStub.toastDisplay).not.toHaveBeenCalled();
      expect(masterServiceStub.postCall).not.toHaveBeenCalled();
    });
  });
});
