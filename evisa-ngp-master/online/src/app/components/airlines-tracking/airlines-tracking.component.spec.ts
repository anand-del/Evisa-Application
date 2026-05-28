import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AirlinesTrackingComponent } from './airlines-tracking.component';

describe('AirlinesTrackingComponent', () => {
  let component: AirlinesTrackingComponent;
  let fixture: ComponentFixture<AirlinesTrackingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AirlinesTrackingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AirlinesTrackingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
