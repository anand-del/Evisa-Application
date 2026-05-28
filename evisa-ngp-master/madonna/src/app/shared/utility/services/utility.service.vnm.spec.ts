import { TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { ValidationErrors } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Sort } from '@angular/material/sort';
import { DatashareService } from './../../services/datashare.service';
import { UtilityService } from './utility.service';

describe('UtilityService', () => {
  let service: UtilityService;

  beforeEach(() => {
    const toastrServiceStub = () => ({
      success: (message, string1, object) => ({}),
      error: (message, string1, object) => ({}),
      warning: (message, string1, object) => ({}),
      info: (message, string1, object) => ({})
    });
    const translateServiceStub = () => ({
      get: (key, optional) => ({ subscribe: (f) => f({}) })
    });
    const datashareServiceStub = () => ({
      missionLanguage: { subscribe: () => ({ unsubscribe: () => ({}) }) }
    });
    TestBed.configureTestingModule({
      providers: [
        UtilityService,
        { provide: ToastrService, useFactory: toastrServiceStub },
        { provide: TranslateService, useFactory: translateServiceStub },
        { provide: DatashareService, useFactory: datashareServiceStub }
      ]
    });
    service = TestBed.inject(UtilityService);
  });

  it('can load instance', () => {
    expect(service).toBeTruthy();
  });

  xdescribe('validateAllFormFields', () => {
    it('makes expected calls', () => {
      const formGroupStub: FormGroup = {} as any;
      // spyOn(component, 'validateAllFormFields').and.callThrough();
      spyOn(formGroupStub, 'get').and.callThrough();
      service.validateAllFormFields(formGroupStub);
      expect(service.validateAllFormFields).toHaveBeenCalled();
      expect(formGroupStub.get).toHaveBeenCalled();
    });
  });

  xdescribe('resetAllFormFields', () => {
    it('makes expected calls', () => {
      const formGroupStub: FormGroup = {} as any;
      // spyOn(component, 'validateAllFormFields').and.callThrough();
      spyOn(formGroupStub, 'get').and.callThrough();
      service.resetAllFormFields(formGroupStub);
      expect(service.validateAllFormFields).toHaveBeenCalled();
      expect(formGroupStub.get).toHaveBeenCalled();
    });
  });
});
