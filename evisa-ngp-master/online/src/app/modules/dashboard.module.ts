import { NgModule } from '@angular/core';
import { SharedModule } from '@modules/shared.module';
import { DashboardRoutingModule } from '@modules/dashboard-routing.module';
import { MAT_DATE_LOCALE } from '@angular/material/core';

@NgModule({
  imports: [
    SharedModule,
    DashboardRoutingModule
    // ImageViewerModule
  ],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'en-GB' }], // Uncomment this line to format datepicker to DD-MM-YYYY
  exports: []
})
export class DashboardModule {}
