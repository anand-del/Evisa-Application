import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SsoDashboardRoutingModule } from '@evisa-components/sso-dashboard/sso-dashboard-routing.module';
import { MissionListComponent } from '@evisa-components/sso-dashboard/mission-list/mission-list.component';

import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [MissionListComponent],
  imports: [CommonModule, SsoDashboardRoutingModule, SharedModule]
})
export class SsoDashboardModule {}
