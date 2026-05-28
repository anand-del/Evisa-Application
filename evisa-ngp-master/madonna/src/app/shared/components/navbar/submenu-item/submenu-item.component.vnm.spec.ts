import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { Router } from '@angular/router';
import { DatashareService } from '@services/datashare.service';
import { UtilityService } from '@shared-utility/services/utility.service';
import { SubenuItemComponent } from './submenu-item.component';

describe('SubenuItemComponent', () => {
  let component: SubenuItemComponent;
  let fixture: ComponentFixture<SubenuItemComponent>;

  beforeEach(() => {
    const routerStub = () => ({ url: {}, navigate: array => ({}) });
    const datashareServiceStub = () => ({ selectedMenu: {} });
    const utilityServiceStub = () => ({
      compareValues: (depth, undefined0) => ({}),
      splitSliceElement: (url, string1, number2, number1) => ({
        join: () => ({})
      })
    });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [SubenuItemComponent],
      providers: [
        { provide: Router, useFactory: routerStub },
        { provide: DatashareService, useFactory: datashareServiceStub },
        { provide: UtilityService, useFactory: utilityServiceStub }
      ]
    });
    fixture = TestBed.createComponent(SubenuItemComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });
});
