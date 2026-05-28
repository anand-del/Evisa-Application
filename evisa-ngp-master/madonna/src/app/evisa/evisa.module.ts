import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EvisaRoutingModule } from '@app/evisa/evisa-routing.module';
import { HttpClientModule } from '@angular/common/http';
import { SharedModule } from '@shared/shared.module';
import { NgxFileDropModule } from 'ngx-file-drop';
import { InfiniteScrollModule } from 'ngx-infinite-scroll';
import { SuperAdminModule } from '@evisa-components/super-admin/super-admin.module';
import { SuperAdminComponent } from '@evisa-components/super-admin/super-admin.component';
import { SsoDashboardComponent } from '@evisa-components/sso-dashboard/sso-dashboard.component';
import { UploadDocumentListComponent } from '@evisa-components/workspace/upload-document-list/upload-document-list.component';
import { AdminportalComponent } from './components/workspace/adminportal/adminportal.component';

@NgModule({
  declarations: [SuperAdminComponent, SsoDashboardComponent, UploadDocumentListComponent, AdminportalComponent],
  imports: [CommonModule, EvisaRoutingModule, HttpClientModule, SharedModule, NgxFileDropModule, InfiniteScrollModule, SuperAdminModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class EvisaModule {}
