import { BrowserModule } from '@angular/platform-browser';
import { NgModule, Injector } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AppRoutingModule, routingComponents } from '@app/app-routing.module';
import { AppComponent } from '@app/app.component';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { DependencyInjectorService } from '@utilities/services/dependency-injector.service';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { FakeBackendProvider } from '@utilities/services/fake-backend.service';
import { HeaderComponent } from '@components/header/header.component';
import { FooterComponent } from '@components/footer/footer.component';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '@providers/services/translation.service';
import { HttpInterceptorService } from '@utilities/services/http-interceptor.service';
import { NotificationComponent } from '@utilities/components/notification/notification.component';
import { NgxUiLoaderModule, NgxUiLoaderRouterModule, NgxUiLoaderHttpModule } from 'ngx-ui-loader';
import { ngxUiLoaderConfig } from '@app/ngx-ui.config';
import { NgIdleKeepaliveModule } from '@ng-idle/keepalive';
import { SessionManagementComponent } from '@components/session-management/session-management.component';
import { EvisaDynamicFormModule } from '@vapnpm/vap-dynamic-form';
import { OnBoardingComponent } from '@components/on-boarding/on-boarding.component';
import { dashboardRoutingComponents } from '@modules/dashboard-routing.module'; // need to check
import { SharedModule } from '@modules/shared.module';
import { RECAPTCHA_BASE_URL, RecaptchaModule } from 'ng-recaptcha';
import { coreNPMEnvConfig } from '@app/npm-env-config';
import { FullCalendarModule } from '@fullcalendar/angular';
import dayGridPlugin from '@fullcalendar/daygrid'; // a plugin
import interactionPlugin from '@fullcalendar/interaction';
import { ImageCropModalComponent } from './components/image-crop-modal/image-crop-modal.component'; // a plugin
FullCalendarModule.registerPlugins([dayGridPlugin, interactionPlugin]);
import { UnsubscribeOnDestroyAdapter} from '../app/utilities/subsink/unsubscribe-adapter';
import { BaseFormComponent } from '../app/components/base-form/base-form.component';
import { ImageCropperModule } from 'ngx-image-cropper';

@NgModule({
  declarations: [
    AppComponent,
    routingComponents,
    HeaderComponent,
    FooterComponent,
    NotificationComponent,
    SessionManagementComponent,
    OnBoardingComponent,
    dashboardRoutingComponents,
    UnsubscribeOnDestroyAdapter,
    BaseFormComponent,
    ImageCropModalComponent
  ],
  imports: [
    BrowserModule,
    FormsModule,
    ReactiveFormsModule,
    AppRoutingModule,
    NoopAnimationsModule,
    TranslateModule.forRoot(),
    SharedModule,
    HttpClientModule,
    RecaptchaModule,
    NgxUiLoaderModule.forRoot(ngxUiLoaderConfig),
    NgxUiLoaderRouterModule.forRoot({ showForeground: true }),
    NgxUiLoaderHttpModule.forRoot({ showForeground: true }),
    NgIdleKeepaliveModule.forRoot(),
    EvisaDynamicFormModule.forRoot(coreNPMEnvConfig),
    FullCalendarModule,
    ImageCropperModule
  ],
  providers: [
    FakeBackendProvider,
    TranslationService,
    // { provide: APP_INITIALIZER, useFactory: translationFactory, deps: [TranslationService], multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: HttpInterceptorService, multi: true },
    {
      provide: RECAPTCHA_BASE_URL,
      useValue: 'https://recaptcha.net/recaptcha/api.js'
    }
  ],
  exports: [TranslateModule], // modules, declaration],
  bootstrap: [AppComponent],
  entryComponents: [SessionManagementComponent]
})
export class AppModule {
  constructor(injector: Injector) {
    DependencyInjectorService.setInjector(injector);
  }
}
