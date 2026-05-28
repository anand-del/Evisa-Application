import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardRoutingModule, dashboardRoutingComponents } from '@evisa-components/dashboard/dashboard-routing.module';
import { SharedModule } from '@shared/shared.module';
import { GoogleChartsModule } from 'angular-google-charts';

@NgModule({
  imports: [CommonModule, DashboardRoutingModule, SharedModule, GoogleChartsModule.forRoot()],
  declarations: [dashboardRoutingComponents]
})
export class DashboardModule {}
