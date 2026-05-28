import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { OnBoardingComponent } from '@components/on-boarding/on-boarding.component';
import { LoginComponent } from '@components/login/login.component';
import { NotFoundComponent } from '@components/not-found/not-found.component';
import { ROUTE_NAMES } from '@models/constants';
import { AuthGuard } from '@utilities/auth.guard';
import { TrackStatusComponent } from '@components/track-status/track-status.component';
import { AirlinesTrackingComponent } from '@components/airlines-tracking/airlines-tracking.component';
import { environment } from '@environments/environment';
import { VisaSelectorComponent } from '@components/visa-selector/visa-selector.component';
import { NetworkAwarePreloadStrategy } from '@utilities/network-aware-preload-strategy.service';
import { GermanyFormsComponent } from '@components/germany-forms/germany-forms.component';

export const routes: Routes = [
  { path: '', component: VisaSelectorComponent },
  { path: '', redirectTo: '', pathMatch: 'full' },
  { path: 'forms/en/Germany/submitApplication', component: GermanyFormsComponent },
  { path: ':mission', redirectTo: `:mission/${environment.defaultLang}`, pathMatch: 'full' },
  {
    path: ':mission/:lang',
    children: [
      { path: ROUTE_NAMES.ON_BOARDING, component: OnBoardingComponent},
      { path: ROUTE_NAMES.LOGIN, component: LoginComponent },
      { path: ROUTE_NAMES.TRACK_STATUS, component: TrackStatusComponent },
      { path: ROUTE_NAMES.AIRLINES_TRACKING, component: AirlinesTrackingComponent },
      { path: ROUTE_NAMES.NOT_FOUND, component: NotFoundComponent },
      {
        path: ROUTE_NAMES.BASE_ROUTE,
        loadChildren: () => import('@modules/dashboard.module').then((m) => m.DashboardModule),
        canActivate: [AuthGuard],
        data: { preload: true }
      },
      { path: '', redirectTo: ROUTE_NAMES.LOGIN, pathMatch: 'full' },
      { path: '**', redirectTo: ROUTE_NAMES.NOT_FOUND, pathMatch: 'full' }
    ]
  }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      scrollPositionRestoration: 'top',
      useHash: false,
      onSameUrlNavigation: 'reload',
      preloadingStrategy: NetworkAwarePreloadStrategy
    })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}

export const routingComponents = [LoginComponent, TrackStatusComponent, NotFoundComponent, VisaSelectorComponent, GermanyFormsComponent,
  AirlinesTrackingComponent];
