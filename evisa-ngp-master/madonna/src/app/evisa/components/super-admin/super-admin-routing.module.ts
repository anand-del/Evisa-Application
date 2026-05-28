import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { MastersComponent } from '@evisa-components/super-admin/masters/masters.component';
import { ChecklistComponent } from '@evisa-components/super-admin/masters/checklist/checklist.component';
import { AppConstants } from '@shared-models/constants';
import { LsttableComponent } from '@evisa-components/super-admin/masters/lsttable/lsttable.component';
import { ProductConfigurationComponent } from '@evisa-components/super-admin/masters/product-configuration/product-configuration.component';
import { CreateRouteComponent } from '@evisa-components/super-admin/masters/create-route/create-route.component';
import { UserManagementComponent } from '@evisa-components/super-admin/masters/user-management/user-management.component';
import { EmployeeHierarchyComponent } from '@evisa-components/super-admin/masters/employee-hierarchy/employee-hierarchy.component';
import { RolesHierarchyComponent } from '@evisa-components/super-admin/masters/roles-hierarchy/roles-hierarchy.component';

const routes: Routes = [
  {
    path: AppConstants.superAdminRoutes.masters,
    component: MastersComponent,
    children: [
      { path: AppConstants.superAdminRoutes.checklist, component: ChecklistComponent },
      { path: AppConstants.superAdminRoutes.msttables, component: LsttableComponent },
      { path: AppConstants.superAdminRoutes.lsttables, component: LsttableComponent }
    ]
  },
  {
    path: AppConstants.superAdminRoutes.productconfiguration,
    component: MastersComponent,
    children: [{ path: AppConstants.superAdminRoutes.configuration, component: ProductConfigurationComponent }]
  },
  {
    path: AppConstants.superAdminRoutes.routeConfiguration,
    component: MastersComponent,
    children: [
      { path: AppConstants.superAdminRoutes.createroute, component: CreateRouteComponent },
      { path: AppConstants.superAdminRoutes.routeservicemapping, component: CreateRouteComponent },
      { path: AppConstants.superAdminRoutes.routedocumentmapping, component: CreateRouteComponent }
    ]
  },
  {
    path: AppConstants.superAdminRoutes.usermanagement,
    component: MastersComponent,
    children: [
      { path: AppConstants.superAdminRoutes.createrole, component: UserManagementComponent },
      { path: AppConstants.superAdminRoutes.createemployee, component: UserManagementComponent },
      { path: AppConstants.superAdminRoutes.employeehierarchyaccess, component: EmployeeHierarchyComponent }
    ]
  },
  {
    path: AppConstants.superAdminRoutes.roleshierarchy,
    component: MastersComponent,
    children: [{ path: AppConstants.superAdminRoutes.rolehierarchyaccess, component: RolesHierarchyComponent }]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SuperAdminRoutingModule {}
export const superAdminRoutingComponents = [MastersComponent];
