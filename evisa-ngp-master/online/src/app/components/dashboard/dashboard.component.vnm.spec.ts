import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatTabChangeEvent } from '@angular/material/tabs';
import { Constants } from '@models/constants';
import { DASHBOAR_TAB_KEYS } from '@models/constants';
import { DashboardComponent } from './dashboard.component';
import { TranslateModule } from '@ngx-translate/core';
import { UtilityService } from '@utilities/services/utility.service';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;

  beforeEach(() => {
    const matDialogStub = () => ({
      open: (commonDialogBoxComponent, dialogConfig) => ({
        afterClosed: () => ({ subscribe: (f) => f({}) })
      })
    });
    const utilityServiceStub = () => ({
      disableBrowswerBack: () => ({}),
      strictCompare: (arg, arg1) => ({})
    });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      imports: [TranslateModule.forRoot()],
      declarations: [DashboardComponent],
      providers: [
        { provide: MatDialog, useFactory: matDialogStub },
        { provide: UtilityService, useFactory: utilityServiceStub }
      ]
    });
    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`currentApplications has default value`, () => {
    expect(component.currentApplications).toEqual([]);
  });

  it(`activeApplications has default value`, () => {
    expect(component.activeApplications).toEqual([]);
  });

  it(`CONSTANTS has default value`, () => {
    expect(component.CONSTANTS).toEqual(Constants);
  });

  it(`apiCounter has default value`, () => {
    expect(component.apiCounter).toEqual(0);
  });

  it(`applicationStatus has default value`, () => {
    expect(component.applicationStatus).toEqual(DASHBOAR_TAB_KEYS);
  });

  xdescribe('tabChanged', () => {
    it('makes expected calls', () => {
      const matTabChangeEventStub: MatTabChangeEvent = {} as any;
      spyOn(component, 'getAllApplications').and.callThrough();
      component.tabChanged(matTabChangeEventStub);
      expect(component.getAllApplications).toHaveBeenCalled();
    });
  });

  xdescribe('applyNow', () => {
    it('makes expected calls', () => {
      const matDialogStub: MatDialog = fixture.debugElement.injector.get(MatDialog);
      spyOn(component, 'setSecondaryStorageValues').and.callThrough();
      spyOn(component, 'resetPrimaryApplicantData').and.callThrough();
      spyOn(matDialogStub, 'open').and.callThrough();
      component.applyNow();
      expect(component.setSecondaryStorageValues).toHaveBeenCalled();
      expect(component.resetPrimaryApplicantData).toHaveBeenCalled();
      expect(matDialogStub.open).toHaveBeenCalled();
    });
  });
});
