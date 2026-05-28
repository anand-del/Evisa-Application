import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CommonService } from '@providers/services/common.service';
import { CoreDataShareService } from '@vapnpm/vap-dynamic-form';
import { HeaderComponent } from './header.component';
import { SessionService } from '@providers/services/session.service';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;

  beforeEach(() => {
    const matDialogStub = () => ({
      open: (commonDialogBoxComponent, dialogConfig) => ({
        afterClosed: () => ({ subscribe: (f) => f({}) })
      })
    });
    const commonServiceStub = () => ({
      getApplicationStatus: () => ({}),
      autoSave: () => ({}),
      routeToPostLoginModule: (routeUrl) => ({}),
      logoutAndRouteToLogin: () => ({}),
      showAlertBar$: { subscribe: (f) => f({}) },
      routeToLogin: () => ({}),
      setSessionValues: (arg, arg1, arg2, arg3, arg4) => ({}),
      routeToDashboard: () => ({}),
      headerUpdate$: { subscribe: (f) => f({}) },
      updateLeftPanel: (object) => ({}),
      getStaticUrl: () => ({})
    });
    const sessionServiceStub = () => ({
      loginStatus: true
    });
    const coreDataShareServiceStub = () => ({
      formDataWithModuleName: {
        controls: {
          errors: {},
          setErrors: () => ({}),
          valid: {},
          status: {},
          value: {}
        },
        pristine: {},
        getRawValue: () => ({})
      }
    });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [HeaderComponent],
      providers: [
        { provide: MatDialog, useFactory: matDialogStub },
        { provide: CommonService, useFactory: commonServiceStub },
        { provide: SessionService, useFactory: sessionServiceStub },
        { provide: CoreDataShareService, useFactory: coreDataShareServiceStub }
      ]
    });
    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`showAlert has default value`, () => {
    expect(component.showAlert).toEqual(false);
  });

  it(`isUserLoggedIn has default value`, () => {
    expect(component.isUserLoggedIn).toEqual(false);
  });

  it(`headerData has default value`, () => {
    expect(component.headerData).toEqual([]);
  });

  it(`isDraftVisible has default value`, () => {
    expect(component.isDraftVisible).toEqual(false);
  });

  describe('logout', () => {
    it('makes expected calls', () => {
      const commonServiceStub: CommonService = fixture.debugElement.injector.get(CommonService);
      spyOn(commonServiceStub, 'logoutAndRouteToLogin').and.callThrough();
      component.logout();
      expect(commonServiceStub.logoutAndRouteToLogin).toHaveBeenCalled();
    });
  });

  xdescribe('saveApplicationAsDraft', () => {
    it('makes expected calls', () => {
      const matDialogStub: MatDialog = fixture.debugElement.injector.get(MatDialog);
      const commonServiceStub: CommonService = fixture.debugElement.injector.get(CommonService);
      spyOn(matDialogStub, 'open').and.callThrough();
      spyOn(commonServiceStub, 'updateLeftPanel').and.callThrough();
      component.saveApplicationAsDraft();
      expect(matDialogStub.open).toHaveBeenCalled();
      expect(commonServiceStub.updateLeftPanel).toHaveBeenCalled();
    });
  });

  xdescribe('routeToStaticWebsite', () => {
    it('makes expected calls', () => {
      const commonServiceStub: CommonService = fixture.debugElement.injector.get(CommonService);
      spyOn(commonServiceStub, 'getStaticUrl').and.callThrough();
      component.routeToStaticWebsite();
      expect(commonServiceStub.getStaticUrl).toHaveBeenCalled();
    });
  });
});
