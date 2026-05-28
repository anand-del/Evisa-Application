import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RolesHierarchyComponent } from './roles-hierarchy.component';

describe('EmployeeHierarchyComponent', () => {
  let component: RolesHierarchyComponent;
  let fixture: ComponentFixture<RolesHierarchyComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RolesHierarchyComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RolesHierarchyComponent);
    component = fixture.componentInstance;
  });

  xit('can load instance', () => {
    expect(component).toBeTruthy();
  });
});
