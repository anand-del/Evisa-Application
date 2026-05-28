import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UploadDocumentListComponent } from './upload-document-list.component';

describe('UploadDocumentListComponent', () => {
  let component: UploadDocumentListComponent;
  let fixture: ComponentFixture<UploadDocumentListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ UploadDocumentListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UploadDocumentListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
