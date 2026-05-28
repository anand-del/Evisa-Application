import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SuperAdminRoutingModule, superAdminRoutingComponents } from '@evisa-components/super-admin/super-admin-routing.module';
import { MastersComponent } from '@evisa-components/super-admin/masters/masters.component';
import { SharedModule } from '@shared/shared.module';
import { ChecklistComponent } from '@evisa-components/super-admin/masters/checklist/checklist.component';
import { LsttableComponent } from '@evisa-components/super-admin/masters/lsttable/lsttable.component';
import { ProductConfigurationComponent } from '@evisa-components/super-admin/masters/product-configuration/product-configuration.component';
import { EditTableRowComponent } from '@evisa-components/super-admin/masters/editTableRow/editTableRow.component';
import { CreateRouteComponent } from '@evisa-components/super-admin/masters/create-route/create-route.component';
import { UserManagementComponent } from '@evisa-components/super-admin/masters/user-management/user-management.component';
import { EmployeeHierarchyComponent } from '@evisa-components/super-admin/masters/employee-hierarchy/employee-hierarchy.component';
import { RolesHierarchyComponent } from '@evisa-components/super-admin/masters/roles-hierarchy/roles-hierarchy.component';

@NgModule({
  declarations: [
    superAdminRoutingComponents,
    MastersComponent,
    ChecklistComponent,
    LsttableComponent,
    ProductConfigurationComponent,
    EditTableRowComponent,
    CreateRouteComponent,
    UserManagementComponent,
    EmployeeHierarchyComponent,
    RolesHierarchyComponent
  ],
  imports: [CommonModule, SuperAdminRoutingModule, SharedModule]
})
export class SuperAdminModule {}
