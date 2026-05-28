import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LoginComponent } from '@app/login/login.component';
import { ErrorComponent } from '@shared-component/error/error.component';
import { NetworkAwarePreloadStrategy } from '@shared-authorization/network-aware-preload-strategy.service';
import { ResetPasswordComponent } from '@app/reset-password/reset-password.component';
import { environment } from '@environments/environment';
import { ROUTE_NAMES } from '@shared-models/constants';
export const routes: Routes = [
  { path: '', redirectTo: environment.defaultRoute, pathMatch: 'full' },
  // { path: '', component: VisaSelectorComponent },
  // { path: '', redirectTo: '', pathMatch: 'full' },
  // { path: ':mission', redirectTo: `:mission/${environment.defaultLang}`, pathMatch: 'full' },
  {
    path: ':mission/:language',
    children: [
      { path: ROUTE_NAMES.LOGIN, component: LoginComponent },
      { path: ROUTE_NAMES.RESET_PASSWORD, component: ResetPasswordComponent },
      { path: ROUTE_NAMES.ERROR, component: ErrorComponent },
      { path: '', loadChildren: () => import('./evisa/evisa.module').then((m) => m.EvisaModule), data: { preload: true } },
      { path: '**', redirectTo: ROUTE_NAMES.ERROR, pathMatch: 'full' }
    ]
  },
  { path: ROUTE_NAMES.ERROR, component: ErrorComponent },
  { path: '**', redirectTo: ROUTE_NAMES.ERROR, pathMatch: 'full' }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      preloadingStrategy: NetworkAwarePreloadStrategy,
      scrollOffset: [0, 0],
      scrollPositionRestoration: 'top'
      // enableTracing: true
    })
  ],
  exports: [RouterModule],
  declarations: []
})
export class AppRoutingModule {}

export const routingComponents = [LoginComponent, ErrorComponent, ResetPasswordComponent];
