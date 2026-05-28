import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditTableRowComponent } from './editTableRow.component';

describe('EditTableRowComponent', () => {
  let component: EditTableRowComponent;
  let fixture: ComponentFixture<EditTableRowComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EditTableRowComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditTableRowComponent);
    component = fixture.componentInstance;
  });

  xit('can load instance', () => {
    expect(component).toBeTruthy();
  });
});
