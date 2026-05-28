import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { PreviewUploadDocumentModalComponent } from './preview-upload-document-modal.component';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

describe('PreviewUploadDocumentModalComponent', () => {
  let component: PreviewUploadDocumentModalComponent;
  let fixture: ComponentFixture<PreviewUploadDocumentModalComponent>;

  beforeEach(() => {
    const domSanitizerStub = () => ({});
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [PreviewUploadDocumentModalComponent],
      providers: [
        {
          provide: MatDialogRef,
          useValue: {}
        },
        {
          provide: MAT_DIALOG_DATA,
          useValue: {} // Add any data you wish to test if it is passed/used correctly
        },
        { provide: DomSanitizer, useFactory: domSanitizerStub }
      ]
    });
    fixture = TestBed.createComponent(PreviewUploadDocumentModalComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });
});
