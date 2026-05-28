import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { VFS_GLOBAL_URL } from '@models/constants';
import { GermanyFormsComponent } from './germany-forms.component';

describe('GermanyFormsComponent', () => {
  let component: GermanyFormsComponent;
  let fixture: ComponentFixture<GermanyFormsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [GermanyFormsComponent]
    });
    fixture = TestBed.createComponent(GermanyFormsComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`currentApplications has default value`, () => {
    expect(component.currentApplications).toEqual([]);
  });

  it(`url has default value`, () => {
    expect(component.url).toEqual(VFS_GLOBAL_URL);
  });
});
