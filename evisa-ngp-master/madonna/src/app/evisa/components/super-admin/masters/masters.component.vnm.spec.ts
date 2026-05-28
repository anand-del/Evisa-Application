import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { Router } from '@angular/router';
import { UtilityService } from '@shared-utility/services/utility.service';
import { FormsModule } from '@angular/forms';
import { MastersComponent } from './masters.component';
import { TranslateModule } from '@ngx-translate/core';
import { RouterTestingModule } from '@angular/router/testing';

describe('MastersComponent', () => {
  let component: MastersComponent;
  let fixture: ComponentFixture<MastersComponent>;

  beforeEach(() => {
    const routerStub = () => ({ url: {}, navigate: array => ({}) });
    const utilityServiceStub = () => ({
      getStorageData: permissions => ({}),
      splitSliceElement: (currentUrl, string1, number2, number1) => ({
        join: () => ({})
      }),
      compareValues: (routeUrl, sectionRoute) => ({}),
      splitSliceWithoutEnd: (url, string1, number1) => ({ join: () => ({}) })
    });
    TestBed.configureTestingModule({
      imports: [FormsModule, TranslateModule.forRoot(), RouterTestingModule],
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [MastersComponent],
      providers: [
        { provide: Router, useFactory: routerStub },
        { provide: UtilityService, useFactory: utilityServiceStub }
      ]
    });
    spyOn(MastersComponent.prototype, 'listChild');
    fixture = TestBed.createComponent(MastersComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`parentRoutes has default value`, () => {
    expect(component.parentRoutes).toEqual([]);
  });

  it(`childRoutes has default value`, () => {
    expect(component.childRoutes).toEqual([]);
  });

  describe('constructor', () => {
    it('makes expected calls', () => {
      expect(MastersComponent.prototype.listChild).toHaveBeenCalled();
    });
  });
});
