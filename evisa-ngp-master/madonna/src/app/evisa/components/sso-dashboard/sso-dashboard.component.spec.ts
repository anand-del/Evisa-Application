import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SsoDashboardComponent } from './sso-dashboard.component';

describe('SsoDashboardComponent', () => {
  let component: SsoDashboardComponent;
  let fixture: ComponentFixture<SsoDashboardComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SsoDashboardComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SsoDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
