import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { SessionService } from '@providers/services/session.service';
import { CommonService } from '@providers/services/common.service';
import { CoreBaseFormService, CoreSessionService } from '@vapnpm/vap-dynamic-form';
import { Constants, ROUTE_NAMES } from '@models/constants';
import { HttpParams } from '@angular/common/http';
import { HttpService } from '@utilities/services/http.service';
import { UtilityService } from '@utilities/services/utility.service';
import { NGXLogger } from 'ngx-logger';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  // TODO: this.sessionService.loggedInUsingEmail used to check whether user has logged in
  // from email link or by using log in facility, to stop email users being redirected twice
  // (check post login base component). find better solution

  constructor(
    private sessionService: SessionService,
    private commonService: CommonService,
    protected coreBaseFormService: CoreBaseFormService,
    private http: HttpService,
    private router: Router,
    private utilityService: UtilityService,
    private coreSessionService: CoreSessionService,
    private logger: NGXLogger
  ) {}

  /**
   * this method will decide if a specified route can be activated or not
   * @param next - Contains the information about a route associated with a component loaded in an outlet at a particular moment in time
   * @param state - Represents the state of the router at a moment in time
   */
  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    if (state.url.includes('additional-document?key')) {
      return this.handleUploadDocumentRoute(state.url, 'link');
      // https://github.com/angular/angular/issues/16710
    } else {
      const loginStatus = this.sessionService.loginStatus && this.coreSessionService.containsAppSchema;
      this.sessionService.loggedInUsingEmail = false;
      if (!this.sessionService.loginStatus) {
        if (this.sessionService.tenent) {
          this.router.navigate([this.sessionService.tenent, this.sessionService.appLanguageCode, ROUTE_NAMES.LOGIN]);
        } else {
          this.router.navigate(['/']);
        }
      }
      return loginStatus;
    }
  }

  /**
   * This method will handle upload document route
   * @param url - url
   * @param source - source
   */
  async handleUploadDocumentRoute(url: any, source: any) {
    try {
      // let ip = localStorage.getItem('ip');
      let token = null;
      if (this.utilityService.strictCompare(source, 'link')) {
        token = url.substring(url.indexOf('=') + 1);
        localStorage.setItem('user_token', token);
        // localStorage.setItem('ip', ip);
      }
      if (!!token) {
        this.sessionService.loggedInUsingEmail = false;
        const tokenData = this.commonService.getDecodedAccessToken(token);
        const applicationAlphId = !!tokenData.user.applicationAlphId
          ? tokenData.user.applicationAlphId
          : this.sessionService.applicantAplhaId;
        const applicantGroupAlphId = !!tokenData.user.applicantGroupAlphId
          ? tokenData.user.applicantGroupAlphId
          : this.sessionService.applicantGroupAplhaId;
        if (!!applicationAlphId && !!applicantGroupAlphId) {
          this.sessionService.updateTokenOnRegistration(token);
          const appSchema = await this.commonService.loadApplicationSchema(this.coreBaseFormService);
          await this.coreSessionService.saveApplicationSchemaInBrowser(appSchema);
          const applicationStatus = await this.http
            .doGet(
              Constants.api.applicantStatus,
              new HttpParams().set('applicantGroupAlphId', applicantGroupAlphId).set('applicationAlphId', applicationAlphId)
            )
            .toPromise()
            .catch((err) => {
              throw err;
            });
          if (this.utilityService.strictCompare(applicationStatus.statusName.toLowerCase(), Constants.status.VFSHold.toLowerCase())
              || this.utilityService.strictCompare(applicationStatus.statusName.toLowerCase(),
              Constants.status.AdditionalDocuments.toLowerCase())
              || (this.sessionService.tenent=="qat" && this.utilityService.strictCompare(applicationStatus.statusName.toLowerCase(),
              Constants.status.MissingDocuments.toLowerCase()))) {
            this.sessionService.loggedInUsingEmail = true;
            this.sessionService.setApplicantAplhaId(applicationAlphId);
            this.sessionService.setApplicantGroupAplhaId(applicantGroupAlphId);
            return true;
          } else {
            this.commonService.onResponsesAlertBar({
              status: 'LINK_EXPIRED',
              statusCode: 440,
              isError: true
            });
            this.commonService.logoutAndRouteToLogin();
            return false;
          }
        } else {
          return false;
        }
      } else {
        return false;
      }
    } catch (error) {
      this.logger.error(`Error Status: ${error.status}\nMessage: ${error.message}`);
    }
  }
}
