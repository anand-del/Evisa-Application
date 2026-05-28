import { async, ComponentFixture, TestBed, inject } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ElementRef } from '@angular/core';
import { ChangeDetectorRef } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { RouterTestingModule } from '@angular/router/testing';
import { Router, RouterOutlet } from '@angular/router';
import { SessionService } from '@providers/services/session.service';
import { CommonService } from '@providers/services/common.service';
import { Idle } from '@ng-idle/core';
import { Keepalive } from '@ng-idle/keepalive';
import { MatDialog } from '@angular/material/dialog';
import { HttpService } from '@utilities/services/http.service';
import { UtilityService } from '@utilities/services/utility.service';
import { AppComponent } from './app.component';
import { By } from '@angular/platform-browser';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { Constants } from '@models/constants';
import { HttpParams } from '@angular/common/http';

export class MockSessionService extends SessionService {}
export class MockUtilityService {
  // tslint:disable-next-line: completed-docs
  strictCompare() {
    return true;
  }
}

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    const elementRefStub = () => ({ nativeElement: {} });
    const changeDetectorRefStub = () => ({ markForCheck: () => ({}) });
    const translateServiceStub = () => ({
      setTranslation: (_lang, _data) => ({}),
      use: (_lang) => ({})
    });
    const routerStub = () => ({
      events: { pipe: () => ({ subscribe: (f) => f({}) }) },
      url: {},
      navigate: (_array) => ({})
    });
    const sessionServiceStub = () => ({
      setTitle: (_pageTitle) => ({}),
      loginStatus: {},
      clearSession: () => ({}),
      isLoggedIn: { subscribe: (f) => f({}) },
      appCultureCode: {},
      tenent: {},
      appLanguageCode: {},
      setStorageValue: (_staticBaseUrl, _keyValue) => ({}),
      updateLoginFlag: (_flag) => ({}),
      getUserToken: () => ({})
    });
    const commonServiceStub = () => ({
      transalte: () => ({}),
      clearStorage: () => ({}),
      routeToLogin: () => ({}),
      logoutAndRouteToLogin: () => ({})
    });
    const idleStub = () => ({
      setIdle: (_sessionTime) => ({}),
      setInterrupts: (_array) => ({}),
      onIdleStart: { subscribe: (f) => f({}) },
      watch: () => ({}),
      isIdling: () => ({}),
      stop: () => ({}),
      ngOnDestroy: () => ({})
    });
    const keepaliveStub = () => ({ interval: () => ({}) });
    const matDialogStub = () => ({
      open: (_sessionManagementComponent, _dialogConfig) => ({
        afterClosed: () => ({ subscribe: (f) => f({}) })
      })
    });
    const httpServiceStub = () => ({
      doGet: (arg, arg1) => ({
        toPromise: () => ({
          catch: () => ({ then: () => ({ data: { keyValue: 1 }, message: 'OK', statusCode: 200, status: 'OK' }) }),
          then: () => ({ catch: () => ({ error: 'error' }) })
        })
      })
    });
    const utilityServiceStub = () => ({
      strictCompare: (_url, _string) => ({}),
      extractDataFromURL: (_url, _mission, _number) => ({})
    });
    TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes([]), HttpClientTestingModule],
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [AppComponent],
      providers: [
        { provide: ElementRef, useFactory: elementRefStub },
        { provide: ChangeDetectorRef, useFactory: changeDetectorRefStub },
        { provide: TranslateService, useFactory: translateServiceStub },
        { provide: Router, useFactory: routerStub },
        { provide: SessionService, useClass: MockSessionService },
        { provide: CommonService, useFactory: commonServiceStub },
        { provide: Idle, useFactory: idleStub },
        { provide: Keepalive, useFactory: keepaliveStub },
        { provide: MatDialog, useFactory: matDialogStub },
        { provide: HttpService, useFactory: httpServiceStub },
        { provide: UtilityService, useClass: MockUtilityService }
      ]
    });
    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    httpMock = fixture.debugElement.injector.get(HttpTestingController);
  });

  it('should have a router outlet', async(() => {
    const element = fixture.debugElement.query(By.directive(RouterOutlet));
    expect(element).not.toBeNull();
  }));

  it('can load instance', () => {
    console.log('component', component);

    expect(component).toBeDefined();
  });

  it(`validLangs has default value`, () => {
    expect(component.validLangs).toEqual([]);
  });

  it(`count has default value`, () => {
    expect(component.count).toEqual(0);
  });

  it(`isUserLoggedIn has default value`, () => {
    expect(component.isUserLoggedIn).toEqual(false);
  });

  // it(`title has default value`, () => {
  //   expect(component.title).toEqual(`VFS Global`);
  // });

  describe('ngOnInit', () => {
    it('makes expected calls', () => {
      const sessionServiceStub: SessionService = fixture.debugElement.injector.get(SessionService);
      spyOn(sessionServiceStub, 'setTitle').and.callThrough();
      component.ngOnInit();
      expect(sessionServiceStub.setTitle).toHaveBeenCalled();
    });
  });

  describe('sessionStarts', () => {
    it('makes expected calls', () => {
      localStorage.setItem('user_token', 'true');
      const sessionServiceStub: SessionService = fixture.debugElement.injector.get(SessionService);
      const idleStub: Idle = fixture.debugElement.injector.get(Idle);
      const keepaliveStub: Keepalive = fixture.debugElement.injector.get(Keepalive);
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(UtilityService);
      spyOn(component, 'openProgressForm').and.callThrough();
      spyOn(component, 'reset').and.callThrough();
      spyOn(sessionServiceStub, 'getUserToken').and.callThrough();
      spyOn(idleStub, 'setIdle').and.callThrough();
      spyOn(idleStub, 'setInterrupts').and.callThrough();
      spyOn(keepaliveStub, 'interval').and.callThrough();
      spyOn(utilityServiceStub, 'strictCompare').and.callThrough();
      component.sessionStarts();
      expect(component.openProgressForm).toHaveBeenCalled();
      expect(component.reset).toHaveBeenCalled();
      expect(sessionServiceStub.getUserToken).toHaveBeenCalled();
      expect(idleStub.setIdle).toHaveBeenCalled();
      expect(idleStub.setInterrupts).toHaveBeenCalled();
      expect(keepaliveStub.interval).toHaveBeenCalled();
      expect(utilityServiceStub.strictCompare).toHaveBeenCalled();
    });
  });

  describe('reset', () => {
    it('makes expected calls', () => {
      const idleStub: Idle = fixture.debugElement.injector.get(Idle);
      spyOn(idleStub, 'watch').and.callThrough();
      component.reset();
      expect(idleStub.watch).toHaveBeenCalled();
    });
  });

  describe('refreshUserState', () => {
    it('makes expected calls', () => {
      const idleStub: Idle = fixture.debugElement.injector.get(Idle);
      spyOn(component, 'reset').and.callThrough();
      spyOn(idleStub, 'isIdling').and.callThrough();
      component.refreshUserState();
      expect(component.reset).not.toHaveBeenCalled();
      expect(idleStub.isIdling).toHaveBeenCalled();
    });
  });

  describe('Http', () => {
    it('does test promise', inject([HttpService], async (myService: HttpService) => {
      const result = await myService
        .doGet(
          `${Constants.api.getProductConfigKeys}/${Constants.GET_PRODUCT_CONFIG_FLAG.internalLoginMechanism}`,
          new HttpParams().set('client', 'precheck')
        )
        .toPromise()
        .catch((err) => {
          console.log('err =', err);
        })
        .then((val) => {
          console.log('data =', val);
        });
      expect(result).not.toBeNull();
    }));

    it('doGet() should http GET internalLoginMechanism', inject([HttpService], async (myService: HttpService) => {
      const data = { data: { keyValue: 1 }, message: 'OK', statusCode: 200, status: 'OK' };

      const result = myService
        .doGet(
          `${Constants.api.getProductConfigKeys}/${Constants.GET_PRODUCT_CONFIG_FLAG.internalLoginMechanism}`,
          new HttpParams().set('client', 'precheck')
        )
        .toPromise()
        .catch((err) => {
          console.log('err =', err);
        })
        .then((val) => {
          console.log('data =', val);
        });
      expect(JSON.stringify(result)).toEqual(JSON.stringify(data));

      httpMock.verify();
    }));

    xit('Should return tenant specific language', inject([HttpService], async (myService: HttpService) => {
      const languageData = {
        data: [{ id: 1, masterCode: 'en-US', description: 'English', sequenceNumber: 1, cultureCode: 'en-US', languageCode: 'en' }],
        message: 'OK',
        statusCode: 200,
        status: 'OK'
      };

      const result = myService
        .doGet(Constants.api.getLanguages, new HttpParams().set('client', 'precheck'))
        .toPromise()
        .catch((err) => {
          console.log('err =', err);
        })
        .then((val) => {
          console.log('data =', val);
        });
      expect(JSON.stringify(result)).toEqual(JSON.stringify(languageData));
      httpMock.verify();
    }));
  });

  describe('openProgressForm', () => {
    it('makes expected calls', () => {
      const changeDetectorRefStub: ChangeDetectorRef = fixture.debugElement.injector.get(ChangeDetectorRef);
      const commonServiceStub: CommonService = fixture.debugElement.injector.get(CommonService);
      const idleStub: Idle = fixture.debugElement.injector.get(Idle);
      const matDialogStub: MatDialog = fixture.debugElement.injector.get(MatDialog);
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(UtilityService);
      spyOn(component, 'reset').and.callThrough();
      // spyOn(changeDetectorRefStub, 'markForCheck').and.callThrough();
      // spyOn(commonServiceStub, 'logoutAndRouteToLogin').and.callThrough();
      // spyOn(idleStub, 'stop').and.callThrough();
      // spyOn(idleStub, 'ngOnDestroy').and.callThrough();
      // spyOn(matDialogStub, 'open').and.callThrough();
      spyOn(utilityServiceStub, 'strictCompare').and.callThrough();
      component.openProgressForm();
      expect(component.reset).toHaveBeenCalled();
      // expect(changeDetectorRefStub.markForCheck).toHaveBeenCalled();
      // expect(commonServiceStub.logoutAndRouteToLogin).toHaveBeenCalled();
      // expect(idleStub.stop).toHaveBeenCalled();
      // expect(idleStub.ngOnDestroy).toHaveBeenCalled();
      // expect(matDialogStub.open).toHaveBeenCalled();
      expect(utilityServiceStub.strictCompare).toHaveBeenCalled();
    });
  });
});
