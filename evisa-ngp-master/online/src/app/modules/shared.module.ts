import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '@modules/material.module';
import { NgxFileDropModule } from 'ngx-file-drop';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import { TranslateModule } from '@ngx-translate/core';
import { ArrayTransformPipe } from '@utilities/pipes/array-transform.pipe';
import { LinkifyPipe } from '@utilities/pipes/linkify.pipe';
import { NgbModule, NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';
import { UppercaseDirective } from '@utilities/directives/uppercase.directive';
import { NgbDatePickerComponent } from '@vapnpm/vap-dynamic-form';
import { CommonSearchableDropdownComponent } from '@components/common-searchable-dropdown/common-searchable-dropdown.component';
import { LoggerModule, NgxLoggerLevel } from 'ngx-logger';
import { environment } from '@environments/environment';
const modules = [
  FormsModule,
  ReactiveFormsModule,
  CommonModule,
  MaterialModule,
  NgxFileDropModule,
  NgxMaterialTimepickerModule,
  NgxExtendedPdfViewerModule
];
const declaration = [CommonSearchableDropdownComponent, ArrayTransformPipe, LinkifyPipe, UppercaseDirective];

// export function createTranslateLoader(http: HttpClient) {
//   return new TranslateHttpLoader(http, './assets/i18n/', '.json');
// }

@NgModule({
  declarations: [...declaration],
  imports: [
    modules,
    TranslateModule.forChild(),
    NgbModule,
    LoggerModule.forRoot({
      // serverLoggingUrl: `${environment.apiEndPoint}/api/logs`,
      level: NgxLoggerLevel.ERROR,
      serverLogLevel: environment.serverLogLevel,
      disableConsoleLogging: environment.disableConsoleLogging
    })
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  exports: [...modules, ...declaration, TranslateModule],
  providers: [{ provide: NgbDateParserFormatter, useClass: NgbDatePickerComponent }]
})
export class SharedModule {}
