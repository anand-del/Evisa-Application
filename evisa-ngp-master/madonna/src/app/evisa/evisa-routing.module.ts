import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { WorkspaceComponent } from '@evisa-components/workspace/workspace.component';
import { ReportsComponent } from '@evisa-components/reports/reports.component';
import { ApplicationDetailsComponent } from '@evisa-components/workspace/application-details/application-details.component';
import { AuthGuard } from '@shared-authorization/auth.guard';
import { EvisaComponent } from '@app/evisa/evisa.component';
import { WorkspaceDetailLayoutComponent } from '@evisa-components/workspace/detail-layout/detail-layout.component';
import { WorkspaceDetailStatusComponent } from '@evisa-components/workspace/status/status.component';
import { WorkspaceDetailEventHistoryComponent } from '@evisa-components/workspace/event-history/event-history.component';
import { ROUTE_NAMES } from '@shared-models/constants';
import { WorkspaceDetailFieldHistoryComponent } from '@evisa-components/workspace/field-history/field-history.component';
import { PaymentComponent } from '@evisa-components/payment/payment.component';
import { AdminportalComponent } from './components/workspace/adminportal/adminportal.component';

const evisaRoutes: Routes = [
  {
    path: '',
    component: EvisaComponent,
    children: [
      // tslint:disable-next-line:max-line-length
      {
        path: ROUTE_NAMES.DASHBOARD,
        loadChildren: () => import('@evisa-components/dashboard/dashboard.module').then((m) => m.DashboardModule)
      },
      { path: '', redirectTo: ROUTE_NAMES.WORKSPACE, pathMatch: 'full' },
      { path: ROUTE_NAMES.WORKSPACE, component: WorkspaceComponent },
      {
        path: ROUTE_NAMES.REPORTS,
        children: [{ path: '**', component: ReportsComponent }]
      },
      {
        path: ROUTE_NAMES.SUPERADMIN,
        loadChildren: () => import('@evisa-components/super-admin/super-admin.module').then((m) => m.SuperAdminModule)
      },
      {
        path: ROUTE_NAMES.SSODASHBOARD,
        loadChildren: () => import('@evisa-components/sso-dashboard/sso-dashboard.module').then((m) => m.SsoDashboardModule)
      },
      { path: ROUTE_NAMES.PAYMENT, component: PaymentComponent },
      { path: ROUTE_NAMES.ADMIN, component: AdminportalComponent }
    ],
    canActivate: [AuthGuard]
  }
];

@NgModule({
  imports: [RouterModule.forChild(evisaRoutes)],
  exports: [RouterModule]
})
export class EvisaRoutingModule {}

export const evisaRoutingComponents = [
  EvisaComponent,
  WorkspaceComponent,
  PaymentComponent,
  ReportsComponent,
  ApplicationDetailsComponent,
  WorkspaceDetailLayoutComponent,
  WorkspaceDetailStatusComponent,
  WorkspaceDetailEventHistoryComponent,
  WorkspaceDetailFieldHistoryComponent
];
