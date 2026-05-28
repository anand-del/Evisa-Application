import { ComponentFixture, TestBed, fakeAsync } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { FormBuilder, Validators, FormGroup, FormControl } from '@angular/forms';
import { Constants, VALIDATIONS } from '@models/constants';
import FieldsSchema from './fieldsSchema.json';
import { TrackStatusComponent } from './track-status.component';

describe('TrackStatusComponent', () => {
  let component: TrackStatusComponent;
  let fixture: ComponentFixture<TrackStatusComponent>;
  const trackstatus = new FormGroup({
    webRefNo: new FormControl('', Validators.compose([Validators.required, Validators.pattern(VALIDATIONS.webrefno)])),
    passportNo: new FormControl('', Validators.compose([Validators.required, Validators.pattern(VALIDATIONS.passportNo)])),
    dateOfBirth: new FormControl(null)
  });
  beforeEach(() => {
    const formBuilderStub = () => ({ group: (object) => ({}) });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [TrackStatusComponent],
      providers: [{ provide: FormBuilder, useFactory: formBuilderStub }]
    });
    fixture = TestBed.createComponent(TrackStatusComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`trackStatus has default value`, () => {
    expect(component.trackStatus).toEqual(false);
  });

  it(`CONSTANTS has default value`, () => {
    expect(component.CONSTANTS).toEqual(Constants);
  });

  it(`schema has default value`, () => {
    expect(component.schema).toEqual(FieldsSchema);
  });

  xdescribe('ngOnInit', () => {
    it('makes expected calls', () => {
      const formBuilderStub: FormBuilder = fixture.debugElement.injector.get(FormBuilder);
      spyOn(formBuilderStub, 'group').and.callThrough();
      component.ngOnInit();
      expect(formBuilderStub.group).toHaveBeenCalled();
    });
  });

  describe('dateOfBirth', () => {
    it('dateOfBirth Check - should check user dateOfBirth is invalid', fakeAsync(() => {
      const dateOfBirth = trackstatus.controls['dateOfBirth'];
      expect(dateOfBirth.invalid).toBeFalsy();
    }));

    it('dateOfBirth Check - should check user dateOfBirth is valid', fakeAsync(() => {
      const dateOfBirth = trackstatus.controls['dateOfBirth'];
      dateOfBirth.setValue('23/01/2020');
      expect(dateOfBirth.valid).toBeTruthy();
      trackstatus.reset();
    }));

    it('dateOfBirth Check - should check error to be null', fakeAsync(() => {
      const dateOfBirth = trackstatus.controls['dateOfBirth'];
      dateOfBirth.setValue('23/01/2020');
      expect(dateOfBirth.errors).toBeNull();
      trackstatus.reset();
    }));
  });

  describe('passportNo', () => {
    it('passportNo Check - should check user passportNo is invalid', fakeAsync(() => {
      const passportNo = trackstatus.controls['passportNo'];
      expect(passportNo.valid).toBeFalsy();
    }));

    it('passportNo Check - should check user passportNo is valid', fakeAsync(() => {
      const passportNo = trackstatus.controls['passportNo'];
      passportNo.setValue('qwerty');
      expect(passportNo.valid).toBeTruthy();
      trackstatus.reset();
    }));

    it('passportNo Check - should check user passportNo is invalid(passportNo patteren does not match)', fakeAsync(() => {
      const passportNo = trackstatus.controls['passportNo'];
      passportNo.setValue('');
      expect(passportNo.valid).toBeFalsy();
      trackstatus.reset();
    }));

    it('passportNo Check - should check error to be null', fakeAsync(() => {
      const passportNo = trackstatus.controls['passportNo'];
      passportNo.setValue('qwerty');
      expect(passportNo.errors).toBeNull();
      trackstatus.reset();
    }));
  });

  describe('webRefNo', () => {
    it('webRefNo Check - should check user webRefNo is invalid', fakeAsync(() => {
      const webRefNo = trackstatus.controls['webRefNo'];
      expect(webRefNo.valid).toBeFalsy();
    }));

    it('webRefNo Check - should check user webRefNo is invalid(webRefNo patteren does not match)', fakeAsync(() => {
      const webRefNo = trackstatus.controls['webRefNo'];
      webRefNo.setValue('122');
      expect(webRefNo.valid).toBeFalsy();
    }));

    it('webRefNo Check - should check user webRefNo is valid', fakeAsync(() => {
      const webRefNo = trackstatus.controls['webRefNo'];

      webRefNo.setValue('W10223817031046');
      expect(webRefNo.valid).toBeTruthy();
      trackstatus.reset();
    }));

    it('webRefNo Check - should check error to be bull', fakeAsync(() => {
      const webRefNo = trackstatus.controls['webRefNo'];
      webRefNo.setValue('W10223817031046');
      expect(webRefNo.errors).toBeNull();
      trackstatus.reset();
    }));
  });
});
