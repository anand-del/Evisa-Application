import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { HttpService } from '@utilities/services/http.service';
import { SessionService } from '@providers/services/session.service';
import { Constants } from '@models/constants';
import moment from 'moment';
import momentTimezone from 'moment-timezone';
import { Router, NavigationEnd } from '@angular/router';
import { filter, distinctUntilChanged } from 'rxjs/operators';
import * as pjson from 'package.json';
import { UnsubscribeOnDestroyAdapter } from '@utilities/subsink/unsubscribe-adapter';
import { NGXLogger } from 'ngx-logger';

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'footer',
  templateUrl: './footer.component.html'
})
export class FooterComponent extends UnsubscribeOnDestroyAdapter implements OnInit, OnDestroy {
  currentYear: number;
  currentTime: string;
  currentMonth: string;
  standard: string = null;
  clockInstance: any = null;
  clientName: string = null;
  timeZone: string = null;
  buildVersion: string = pjson.version;

  constructor(private httpService: HttpService, private sessionService: SessionService, public router: Router, private logger: NGXLogger) {
    super();
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.currentYear = moment().year();
    this.subscribeNavigationEnd();
  }

  /**
   * subscribe route navigation end
   */
  private subscribeNavigationEnd(): void {
    try {
      this.subs.sink = this.router.events
        .pipe(
          filter((e: any) => e instanceof NavigationEnd),
          distinctUntilChanged()
        )
        .subscribe((e: NavigationEnd) => {
          if (!this.sessionService.loginStatus && this.router.url !== '/') {
            this.setClock();
          }
        });
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will display the timezone value in footer based on client selected
   */
  async setClock(): Promise<void> {
    if (this.sessionService.getStorageValue('tenent')) {
      const response = await this.httpService
        .doGet(Constants.api.getClockConfig, new HttpParams().set('client', this.sessionService.getStorageValue('tenent')))
        .toPromise();
      if (response.timeStandard && response.timeZone && response.clientName) {
        this.standard = response.timeStandard;
        this.timeZone = response.timeZone;
        this.clientName = response.clientName;
        this.clockInstance = setInterval(() => {
          this.currentTime = momentTimezone()
            .tz(this.timeZone)
            .locale(this.sessionService.getStorageValue('app_culture_code'))
            .format('hh:mm:ss');
          this.currentMonth = momentTimezone()
            .tz(this.timeZone)
            .locale(this.sessionService.getStorageValue('app_culture_code'))
            .format('dddd, MMMM yy');
        }, 1000);
      }
    }
  }

  /**
   * Destroy the component
   */
  ngOnDestroy(): void {
    clearInterval(this.clockInstance);
  }
}
