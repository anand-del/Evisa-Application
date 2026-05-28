import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LsttableComponent } from './lsttable.component';

describe('LsttableComponent', () => {
  let component: LsttableComponent;
  let fixture: ComponentFixture<LsttableComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ LsttableComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LsttableComponent);
    component = fixture.componentInstance;
  });

  xit('can load instance', () => {
    expect(component).toBeTruthy();
  });
});
