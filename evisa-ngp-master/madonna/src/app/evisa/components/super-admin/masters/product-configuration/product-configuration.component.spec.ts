import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductConfigurationComponent } from './product-configuration.component';

describe('ProductConfigurationComponent', () => {
  let component: ProductConfigurationComponent;
  let fixture: ComponentFixture<ProductConfigurationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProductConfigurationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProductConfigurationComponent);
    component = fixture.componentInstance;
  });

  xit('can load instance', () => {
    expect(component).toBeTruthy();
  });
});
