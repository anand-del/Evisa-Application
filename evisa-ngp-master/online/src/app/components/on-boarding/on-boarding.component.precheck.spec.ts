import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { VFS_GLOBAL_URL } from '@models/constants';
import { countries } from 'country-codes-list';
import { OnBoardingComponent } from './on-boarding.component';

describe('OnBoardingComponent', () => {
  let component: OnBoardingComponent;
  let fixture: ComponentFixture<OnBoardingComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [OnBoardingComponent]
    });
    fixture = TestBed.createComponent(OnBoardingComponent);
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
