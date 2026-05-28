import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ElementRef } from '@angular/core';
import { ChangeDetectorRef } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { UtilityService } from '@shared-utility/services/utility.service';
import { Idle } from '@ng-idle/core';
import { Keepalive } from '@ng-idle/keepalive';
import { DatashareService } from '@services/datashare.service';
import { MasterService } from '@services/master.service';
import { MatDialog } from '@angular/material/dialog';
import { Title } from '@angular/platform-browser';
import { AppComponent } from './app.component';
import { SessionService } from '@services/session.service';
import { BehaviorSubject } from 'rxjs';

export class MockSessionService extends DatashareService  {}

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;

  beforeEach(() => {
    const elementRefStub = () => ({ nativeElement: {} });
    const changeDetectorRefStub = () => ({ markForCheck: () => ({}) });
    const translateServiceStub = () => ({
      use: DEFAULT_LANGUAGE => ({}),
      setTranslation: (lang, data) => ({})
    });
    const routerStub = () => ({
      events: { pipe: () => ({ subscribe: f => f({}) }) },
      url: {},
      navigate: array => ({}),
      navigateByUrl: url => ({})
    });
    const utilityServiceStub = () => ({
      getStorageData: languageCode => ({}),
      extractDataFromURL: (url, mission, numbers) => ({}),
      setStorageData: (languageCode, defaultLang) => ({}),
      checkValidLanguageCode: (languages, languageCode) => ({}),
      compareValues: (count, numbers) => ({})
    });
    const idleStub = () => ({
      setIdle: sessionTime => ({}),
      setInterrupts: array => ({}),
      onIdleStart: { subscribe: f => f({}) },
      watch: () => ({}),
      isIdling: () => ({}),
      stop: () => ({}),
      ngOnDestroy: () => ({})
    });
    const keepaliveStub = () => ({ interval: numbers => ({}) });
    const datashareServiceStub = () => ({
      currentUrl: { next: () => ({}) },
      missionLanguage: { next: () => ({}) },
      isLoggedIn: new BehaviorSubject<any>(false).asObservable()
    });
    const masterServiceStub = () => ({
      getMasters: (languageWithoutToken, requestData) => ({ then: () => ({}) }),
      logout: () => ({})
    });
    const matDialogStub = () => ({
      open: (sessionManagementComponent, dialogConfig) => ({
        afterClosed: () => ({ subscribe: f => f({}) })
      })
    });
    const commonServiceStub = () => ({ transalte: strings => ({}) });
    const titleStub = () => ({ setTitle: pageTitle => ({}) });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [AppComponent],
      providers: [
        { provide: ElementRef, useFactory: elementRefStub },
        { provide: ChangeDetectorRef, useFactory: changeDetectorRefStub },
        { provide: TranslateService, useFactory: translateServiceStub },
        { provide: Router, useFactory: routerStub },
        { provide: UtilityService, useFactory: utilityServiceStub },
        { provide: Idle, useFactory: idleStub },
        { provide: Keepalive, useFactory: keepaliveStub },
        { provide: DatashareService, useFactory: datashareServiceStub },
        { provide: MasterService, useFactory: masterServiceStub },
        { provide: MatDialog, useFactory: matDialogStub },
        { provide: Title, useFactory: titleStub },
        { provide: SessionService, useClass: MockSessionService}
      ]
    });
    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`count has default value`, () => {
    expect(component.count).toEqual(0);
  });

  describe('ngOnInit', () => {
    it('makes expected calls', () => {
      const titleStub: Title = fixture.debugElement.injector.get(Title);
      spyOn(titleStub, 'setTitle').and.callThrough();
      component.ngOnInit();
      expect(titleStub.setTitle).toHaveBeenCalled();
    });
  });

  describe('sessionStarts', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      const idleStub: Idle = fixture.debugElement.injector.get(Idle);
      const keepaliveStub: Keepalive = fixture.debugElement.injector.get(
        Keepalive
      );
      spyOn(component, 'openProgressForm').and.callThrough();
      spyOn(component, 'reset').and.callThrough();
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      spyOn(utilityServiceStub, 'getStorageData').and.callThrough();
      spyOn(idleStub, 'setIdle').and.callThrough();
      spyOn(idleStub, 'setInterrupts').and.callThrough();
      spyOn(keepaliveStub, 'interval').and.callThrough();
      component.sessionStarts();
      expect(component.openProgressForm).toHaveBeenCalled();
      expect(component.reset).toHaveBeenCalled();
      expect(utilityServiceStub.compareValues).toHaveBeenCalled();
      expect(utilityServiceStub.getStorageData).toHaveBeenCalled();
      expect(idleStub.setIdle).toHaveBeenCalled();
      expect(idleStub.setInterrupts).toHaveBeenCalled();
      expect(keepaliveStub.interval).toHaveBeenCalled();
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

  describe('openProgressForm', () => {
    it('makes expected calls', () => {
      const changeDetectorRefStub: ChangeDetectorRef = fixture.debugElement.injector.get(
        ChangeDetectorRef
      );
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      const idleStub: Idle = fixture.debugElement.injector.get(Idle);
      const masterServiceStub: MasterService = fixture.debugElement.injector.get(
        MasterService
      );
      const matDialogStub: MatDialog = fixture.debugElement.injector.get(
        MatDialog
      );
      spyOn(component, 'reset').and.callThrough();
      spyOn(changeDetectorRefStub, 'markForCheck').and.callThrough();
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      spyOn(idleStub, 'stop').and.callThrough();
      spyOn(idleStub, 'ngOnDestroy').and.callThrough();
      spyOn(masterServiceStub, 'logout').and.callThrough();
      spyOn(matDialogStub, 'open').and.callThrough();
      component.openProgressForm();
      expect(component.reset).toHaveBeenCalled();
      // expect(changeDetectorRefStub.markForCheck).toHaveBeenCalled();
      expect(utilityServiceStub.compareValues).toHaveBeenCalled();
      // expect(idleStub.stop).toHaveBeenCalled();
      // expect(idleStub.ngOnDestroy).toHaveBeenCalled();
      // expect(masterServiceStub.logout).toHaveBeenCalled();
      expect(matDialogStub.open).toHaveBeenCalled();
    });
  });
});
