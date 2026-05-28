import { Component, OnInit, Inject, EventEmitter } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-upload-document-list',
  templateUrl: './upload-document-list.component.html'
})
export class UploadDocumentListComponent implements OnInit {
  actionEmitter: EventEmitter<any>;
  documentList: Array<any>;
  title: string;
  constructor(
    public dialogRef: MatDialogRef<UploadDocumentListComponent>,
    @Inject(MAT_DIALOG_DATA) public data
  ) {
    this.actionEmitter = data?.actionEmitter;
    this.title = data?.title;
    this.documentList = data?.documentList;
  }

/**
 * Initial call
 */
  ngOnInit(): void {}

/**
 * It will be called when the buttons
 */
  actionButtonClicked(type, document) {
    this.actionEmitter.emit({type, document});
  }

}
