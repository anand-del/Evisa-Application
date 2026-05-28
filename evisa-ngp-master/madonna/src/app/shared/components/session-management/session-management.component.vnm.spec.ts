import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { Idle } from '@ng-idle/core';
import { MasterService } from '@services/master.service';
import { UtilityService } from '@shared-utility/services/utility.service';
import { SessionManagementComponent } from './session-management.component';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslateModule } from '@ngx-translate/core';

describe('SessionManagementComponent', () => {
  let component: SessionManagementComponent;
  let fixture: ComponentFixture<SessionManagementComponent>;

  beforeEach(() => {
    const changeDetectorRefStub = () => ({});
    const routerStub = () => ({});
    const idleStub = () => ({
      setTimeout: setTimeout => ({}),
      onTimeout: { subscribe: f => f({}) }
    });
    const masterServiceStub = () => ({ logout: () => ({}) });
    const matDialogRefStub = () => ({ close: arg => ({}) });
    const matDialogStub = () => ({});
    const utilityServiceStub = () => ({
      compareValues: (timeoutCount, number1) => ({})
    });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [SessionManagementComponent],
      imports: [RouterTestingModule, TranslateModule.forRoot()],
      providers: [
        { provide: ChangeDetectorRef, useFactory: changeDetectorRefStub },
        { provide: Router, useFactory: routerStub },
        { provide: Idle, useFactory: idleStub },
        { provide: MasterService, useFactory: masterServiceStub },
        { provide: MatDialogRef, useValue: {} },
        { provide: MatDialog, useFactory: matDialogStub },
        { provide: UtilityService, useFactory: utilityServiceStub },
        { provide: MAT_DIALOG_DATA, useValue: {} }
      ]
    });
    fixture = TestBed.createComponent(SessionManagementComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`showCancel has default value`, () => {
    expect(component.showCancel).toEqual(false);
  });

  xdescribe('ngOnInit', () => {
    it('makes expected calls', () => {
      const idleStub: Idle = fixture.debugElement.injector.get(Idle);
      const matDialogRefStub: MatDialogRef<SessionManagementComponent> = fixture.debugElement.injector.get(
        MatDialogRef
      );
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      spyOn(idleStub, 'setTimeout').and.callThrough();
      spyOn(matDialogRefStub, 'close').and.callThrough();
      spyOn(utilityServiceStub, 'compareValues').and.callThrough();
      component.ngOnInit();
      expect(idleStub.setTimeout).toHaveBeenCalled();
      expect(matDialogRefStub.close).toHaveBeenCalled();
      expect(utilityServiceStub.compareValues).toHaveBeenCalled();
    });
  });
});
