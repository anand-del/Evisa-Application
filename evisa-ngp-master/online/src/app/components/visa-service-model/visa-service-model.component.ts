import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { BaseNonDynamicComponent } from '@components/base-non-dynamic/base-non-dynamic.component';

@Component({
  selector: 'app-express-visa-service-model',
  templateUrl: './visa-service-model.component.html'
})

export class VisaServiceModelComponent extends BaseNonDynamicComponent {
  service: any;
  currency: any;

  constructor(@Inject(MAT_DIALOG_DATA) data,
    private dialogRef: MatDialogRef<VisaServiceModelComponent>) {
    super();
    this.service = data.service;
    this.currency = data.currency;
  }

  /**
   * This method will add the service and pass data to parent component
   */
  onAddClick(): void {
    this.dialogRef.close(this.service);
  }
}
