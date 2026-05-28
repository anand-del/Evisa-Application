import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { MissionListComponent } from '@evisa-components/sso-dashboard/mission-list/mission-list.component';
import { SsoDashboardComponent } from '@evisa-components/sso-dashboard/sso-dashboard.component';
import { ROUTE_NAMES } from '@shared-models/constants';

const routes: Routes = [
  { path: '', component: SsoDashboardComponent },
  { path: ROUTE_NAMES.MISSIONLIST, component: MissionListComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SsoDashboardRoutingModule {}
