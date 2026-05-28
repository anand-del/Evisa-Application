import { BrowserModule } from '@angular/platform-browser';
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { NgxUiLoaderModule, NgxUiLoaderRouterModule, NgxUiLoaderHttpModule } from 'ngx-ui-loader';
import { RECAPTCHA_V3_SITE_KEY, RecaptchaV3Module } from 'ng-recaptcha';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NgIdleKeepaliveModule } from '@ng-idle/keepalive';
import { AppRoutingModule, routingComponents } from '@app/app-routing.module';
import { AppComponent } from '@app/app.component';
import { SharedModule } from '@app/shared/shared.module';
import { SessionManagementComponent } from '@shared-component/session-management/session-management.component';
import { HttpInterceptorService } from '@services/http-interceptor.service';
import { environment } from '@environments/environment';
import { ngxUiLoaderConfig } from '@app/ngx-ui.config';
import { EvisaDynamicFormModule } from '@vapnpm/vap-dynamic-form';
import { evisaRoutingComponents } from '@app/evisa/evisa-routing.module';
import { ChangePasswordComponent } from '@shared-component/change-password/change-password.component';
import { coreNPMEnvConfig } from '@app/npm-env-config';
import { ConfirmDialogComponent } from '@shared-component/confirm-dialog/confirm-dialog.component';
import { ImageCropModalComponent } from './evisa/components/workspace/image-crop-modal/image-crop-modal.component';
import { ImageCropperModule } from 'ngx-image-cropper';
@NgModule({
  declarations: [
    AppComponent,
    routingComponents,
    SessionManagementComponent,
    evisaRoutingComponents,
    ChangePasswordComponent,
    ConfirmDialogComponent,
    ImageCropModalComponent
  ],
  imports: [
    BrowserModule,
    RecaptchaV3Module,
    AppRoutingModule,
    HttpClientModule,
    BrowserAnimationsModule,
    SharedModule,
    EvisaDynamicFormModule.forRoot(coreNPMEnvConfig),
    TranslateModule.forRoot({}),
    NgIdleKeepaliveModule.forRoot(),
    NgxUiLoaderModule.forRoot(ngxUiLoaderConfig),
    NgxUiLoaderRouterModule.forRoot({ showForeground: true }),
    NgxUiLoaderHttpModule.forRoot({ showForeground: true }),
    ImageCropperModule
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptorService,
      multi: true
    },
    { provide: RECAPTCHA_V3_SITE_KEY, useValue: environment.siteKey }
  ],
  bootstrap: [AppComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  entryComponents: [SessionManagementComponent, ChangePasswordComponent, ConfirmDialogComponent]
})
export class AppModule {}
