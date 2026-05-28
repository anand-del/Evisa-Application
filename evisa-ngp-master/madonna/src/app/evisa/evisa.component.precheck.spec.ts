import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { UtilityService } from '@shared-utility/services/utility.service';
import { EvisaComponent } from './evisa.component';

describe('EvisaComponent', () => {
  let component: EvisaComponent;
  let fixture: ComponentFixture<EvisaComponent>;

  beforeEach(() => {
    const utilityServiceStub = () => ({});
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [EvisaComponent],
      providers: [{ provide: UtilityService, useFactory: utilityServiceStub }]
    });
    fixture = TestBed.createComponent(EvisaComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });
});
