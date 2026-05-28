import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { DateRangepickerComponent } from './date-wrapper.component';

describe('DateRangepickerComponent', () => {
  let component: DateRangepickerComponent;
  let fixture: ComponentFixture<DateRangepickerComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [DateRangepickerComponent]
    });
    fixture = TestBed.createComponent(DateRangepickerComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });
});
