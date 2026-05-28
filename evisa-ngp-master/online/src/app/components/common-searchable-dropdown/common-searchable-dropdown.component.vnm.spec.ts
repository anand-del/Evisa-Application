import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpService } from '@utilities/services/http.service';
import { UtilityService } from '@utilities/services/utility.service';
import { CoreCommonService } from '@vapnpm/vap-dynamic-form';
import { CommonSearchableDropdownComponent } from './common-searchable-dropdown.component';
import { TranslateModule } from '@ngx-translate/core';
import { environment } from '@environments/environment';

describe('CommonSearchableDropdownComponent', () => {
  let component: CommonSearchableDropdownComponent;
  let fixture: ComponentFixture<CommonSearchableDropdownComponent>;

  beforeEach(() => {
    const httpServiceStub = () => ({
      doGet: (_arg, _params) => ({
        toPromise: () => ({ then: () => ({ catch: () => ({}) }) })
      }),
      doCheck: (_arg, _arg1, _constructedParam) => ({
        toPromise: () => ({ then: () => ({ catch: () => ({}) }) })
      })
    });
    const utilityServiceStub = () => ({
      strictCompare: (_length, _number) => ({})
    });
    const coreCommonServiceStub = () => ({
      extractApiAsPerDomain: (_arg) => ({ length: {} }),
      extractAndConstructParams: (_arg) => ({}),
      fetchDefaultValue: (_defaultValueLookup, _form) => ({})
    });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      imports: [TranslateModule.forRoot()],
      declarations: [CommonSearchableDropdownComponent],
      providers: [
        { provide: HttpService, useFactory: httpServiceStub },
        { provide: UtilityService, useFactory: utilityServiceStub },
        { provide: CoreCommonService, useFactory: coreCommonServiceStub }
      ]
    });
    fixture = TestBed.createComponent(CommonSearchableDropdownComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`subdomain has default value`, () => {
    expect(component.subdomain).toEqual(environment.applicationType);
  });

  it(`options has default value`, () => {
    expect(component.options).toEqual([]);
  });

  it(`optionscopy has default value`, () => {
    expect(component.optionscopy).toEqual([]);
  });
});
