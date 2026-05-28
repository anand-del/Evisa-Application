import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BaseNonDynamicComponent } from './base-non-dynamic.component';

describe('BaseNonDynamicComponent', () => {
  let component: BaseNonDynamicComponent;
  let fixture: ComponentFixture<BaseNonDynamicComponent>;

  beforeEach(() => {
    const formGroupStub = () => ({ get: (_string) => ({}), invalid: (_string) => ({}), controls: (_string) => ({}) });

    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [BaseNonDynamicComponent],
      providers: [{ provide: FormGroup, useFactory: formGroupStub }]
    });
    fixture = TestBed.createComponent(BaseNonDynamicComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`applications has default value`, () => {
    expect(component.applications).toEqual([]);
  });

  describe('touchAllFields', () => {
    it('makes expected calls', () => {
      const formGroupStub: FormGroup = fixture.debugElement.injector.get(FormGroup);
      // spyOn(component, 'touchAllFields').and.callThrough();
      // spyOn(formGroupStub, 'get').and.callThrough();
      // component.touchAllFields(formGroupStub);
      // expect(component.touchAllFields).toHaveBeenCalled();
      // expect(formGroupStub.get).not.toHaveBeenCalled();
    });
  });
});
