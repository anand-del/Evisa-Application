import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { BaseNonDynamicComponent } from '@components/base-non-dynamic/base-non-dynamic.component';

@Component({
  selector: 'app-common-dialog-box',
  templateUrl: './common-dialog-box.component.html'
})
export class CommonDialogBoxComponent extends BaseNonDynamicComponent {
  body: any;
  rightButton: any;
  leftButton: any;
  hasCloseButton: any;
  header: any;
  dialogDisplay: any;
  data: any;

  constructor(@Inject(MAT_DIALOG_DATA) private info: any, private dialogRef: MatDialogRef<CommonDialogBoxComponent>) {
    super();
    this.data = info;
    this.dialogDisplay = info.dialogDisplay;
    this.hasCloseButton = info.closeButton;
    this.header = info.header;
    this.body = info.body;
    this.rightButton = info.rightButton;
    this.leftButton = info.leftButton;
  }

  /**
   * This method will be called on confirmation of dialog box
   */
  onConfirmClick(): void {
    this.dialogRef.close(true);
  }

  /**
   * This method will send response to dialog reference
   * @param value - value received on click
   */
  onClick(value: any): void {
    this.dialogRef.close(value);
  }
}
