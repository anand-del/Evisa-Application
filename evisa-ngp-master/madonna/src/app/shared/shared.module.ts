import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '@shared/material.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { RouterModule } from '@angular/router';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { ToastrModule } from 'ngx-toastr';
import { Daterangepicker } from 'ng2-daterangepicker';
import { FooterComponent } from '@shared-component/navbar/footer/footer.component';
import { SidebarComponent } from '@shared-component/navbar/sidebar/sidebar.component';
import { SubenuItemComponent } from '@shared-component/navbar/submenu-item/submenu-item.component';
import { ObjPropertiesPipe } from '@shared-utility/pipes/obj-properties.pipe';
import { DateRangepickerComponent } from '@shared-component/date-rangepicker/date-wrapper.component';
import { Cache } from '@shared/http-cache-interceptors/cache';
import { CacheMapService } from '@shared/http-cache-interceptors/cache-map.service';
import { httpInterceptorProviders } from '@shared/http-cache-interceptors/index';
import { FilterDropdownComponent } from '@shared-component/filter-dropdown/index.component';
import { InfiniteScrollComponent } from '@shared-component/scroll-container/infinite-scroll.component';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';
import { UppercaseDirective } from '@shared-directive/uppercase/uppercase.directive';
import { NgbModule, NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { LoggerModule, NgxLoggerLevel } from 'ngx-logger';
import { environment } from '@environments/environment';
import { NgbDatePickerComponent } from '@vapnpm/vap-dynamic-form';

@NgModule({
  declarations: [
    FooterComponent,
    SidebarComponent,
    SubenuItemComponent,
    ObjPropertiesPipe,
    DateRangepickerComponent,
    FilterDropdownComponent,
    InfiniteScrollComponent,
    UppercaseDirective
  ],
  imports: [
    CommonModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    RouterModule,
    ToastrModule.forRoot(),
    NgxDaterangepickerMd.forRoot(),
    Daterangepicker,
    NgxExtendedPdfViewerModule,
    NgbModule,
    LoggerModule.forRoot({
      // serverLoggingUrl: `${environment.apiEndPoint}/api/logs`,
      level: NgxLoggerLevel.ERROR,
      serverLogLevel: environment.serverLogLevel,
      disableConsoleLogging: environment.disableConsoleLogging
    })
  ],
  exports: [
    CommonModule,
    MaterialModule,
    FooterComponent,
    SidebarComponent,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    SubenuItemComponent,
    NgxDaterangepickerMd,
    ObjPropertiesPipe,
    DateRangepickerComponent,
    FilterDropdownComponent,
    InfiniteScrollComponent,
    NgxExtendedPdfViewerModule,
    NgbModule,
    UppercaseDirective
  ],
  entryComponents: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [httpInterceptorProviders, CacheMapService, { provide: Cache, useClass: CacheMapService },
  { provide: NgbDateParserFormatter, useClass: NgbDatePickerComponent }]
})
export class SharedModule {}
