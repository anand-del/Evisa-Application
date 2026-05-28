import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { VisaSelectorComponent } from './visa-selector.component';
import { SessionService } from '@providers/services/session.service';

export class MockSessionService extends SessionService {
  // getStatus() {
  //   return true;
  // }
}

describe('VisaSelectorComponent', () => {
  let component: VisaSelectorComponent;
  let fixture: ComponentFixture<VisaSelectorComponent>;

  beforeEach(() => {
    const formBuilderStub = () => ({ group: (object) => ({}) });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [VisaSelectorComponent],
      providers: [
        { provide: FormBuilder, useFactory: formBuilderStub },
        { provide: SessionService, useClass: MockSessionService }
      ]
    });
    fixture = TestBed.createComponent(VisaSelectorComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`languageList has default value`, () => {
    expect(component.languageList).toEqual([
      {
        name: '--Select--',
        value: ''
      }
    ]);
  });

  it(`tenetObj has default value`, () => {
    expect(component.tenetObj).toEqual([
      {
        mission: 'Vietnam',
        value: 'vnm',
        languageList: [
          {
            name: '--Select--',
            value: ''
          },
          {
            name: 'English',
            value: 'en'
          },
          {
            name: 'Mandarin',
            value: 'zn'
          }
        ]
      },
      {
        mission: 'Indonesia',
        value: 'idn',
        languageList: [
          {
            name: '--Select--',
            value: ''
          },
          {
            name: 'English',
            value: 'en'
          }
        ]
      },
      {
        mission: 'Precheck',
        value: 'PreCheck',
        languageList: [
          {
            name: '--Select--',
            value: ''
          },
          {
            name: 'English',
            value: 'en'
          }
        ]
      }
    ]);
  });

  xdescribe('ngOnInit', () => {
    it('makes expected calls', () => {
      spyOn(component, 'createVisaForm').and.callThrough();
      component.ngOnInit();
      expect(component.createVisaForm).toHaveBeenCalled();
    });
  });

  describe('createVisaForm', () => {
    it('makes expected calls', () => {
      const formBuilderStub: FormBuilder = fixture.debugElement.injector.get(FormBuilder);
      spyOn(formBuilderStub, 'group').and.callThrough();
      component.createVisaForm();
      expect(formBuilderStub.group).toHaveBeenCalled();
    });
  });
});
