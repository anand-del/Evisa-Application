import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { Router } from '@angular/router';
import { AccomodationDetailsComponent } from './accomodation-details.component';
import { TranslateModule } from '@ngx-translate/core';

describe('AccomodationDetailsComponent', () => {
  let component: AccomodationDetailsComponent;
  let fixture: ComponentFixture<AccomodationDetailsComponent>;

  beforeEach(() => {
    const routerStub = () => ({
      events: { pipe: () => ({ subscribe: (f) => f({}) }) }
    });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      imports: [TranslateModule.forRoot()],
      declarations: [AccomodationDetailsComponent],
      providers: [{ provide: Router, useFactory: routerStub }]
    });
    fixture = TestBed.createComponent(AccomodationDetailsComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`fieldsWithoutImg has default value`, () => {
    expect(component.fieldsWithoutImg).toEqual([]);
  });
});
