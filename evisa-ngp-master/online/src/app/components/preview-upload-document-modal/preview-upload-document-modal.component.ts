import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { DomSanitizer } from '@angular/platform-browser';
import { BaseNonDynamicComponent } from '@components/base-non-dynamic/base-non-dynamic.component';

@Component({
  selector: 'app-preview-upload-document-modal',
  templateUrl: './preview-upload-document-modal.component.html'
})
export class PreviewUploadDocumentModalComponent extends BaseNonDynamicComponent {
  constructor(@Inject(MAT_DIALOG_DATA) public data: any, private domSanitizer: DomSanitizer) {
    super();
  }

  get sanitizedContent(): any {
    return this.domSanitizer.bypassSecurityTrustResourceUrl(this.data?.data);
  }
}
