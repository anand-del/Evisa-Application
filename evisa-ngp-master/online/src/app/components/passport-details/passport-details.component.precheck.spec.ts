import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { Router } from '@angular/router';
import { PassportDetailsComponent } from './passport-details.component';
import { TranslateModule } from '@ngx-translate/core';

describe('PassportDetailsComponent', () => {
  let component: PassportDetailsComponent;
  let fixture: ComponentFixture<PassportDetailsComponent>;

  beforeEach(() => {
    const routerStub = () => ({
      events: { pipe: () => ({ subscribe: (f) => f({}) }) }
    });
    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [PassportDetailsComponent],
      providers: [{ provide: Router, useFactory: routerStub }]
    });
    fixture = TestBed.createComponent(PassportDetailsComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`fieldsWithoutImg has default value`, () => {
    expect(component.fieldsWithoutImg).toEqual([]);
  });
});
