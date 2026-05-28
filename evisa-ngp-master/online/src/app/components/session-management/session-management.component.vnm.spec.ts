import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ChangeDetectorRef } from '@angular/core';
import { Idle } from '@ng-idle/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatDialog } from '@angular/material/dialog';
import { SessionManagementComponent } from './session-management.component';
import { TranslateModule } from '@ngx-translate/core';
import { UtilityService } from '@utilities/services/utility.service';

// export class MockUtilityService extends UtilityService {
//   strictCompare() {
//     return true;
//   }
// }

// mock object with close method
const dialogMock = {
  close: () => {}
};

describe('SessionManagementComponent', () => {
  let component: SessionManagementComponent;
  let fixture: ComponentFixture<SessionManagementComponent>;

  beforeEach(() => {
    const changeDetectorRefStub = () => ({});
    const idleStub = () => ({
      setTimeout: (setTimeout) => ({}),
      onTimeout: { subscribe: (f) => f({}) }
    });
    const matDialogRefStub = () => ({ close: (arg) => ({}) });
    const matDialogStub = () => ({});
    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [SessionManagementComponent],
      providers: [
        { provide: ChangeDetectorRef, useFactory: changeDetectorRefStub },
        { provide: Idle, useFactory: idleStub },
        { provide: MatDialogRef, useFactory: matDialogRefStub },
        { provide: MatDialog, useFactory: matDialogStub },
        {
          provide: MatDialogRef,
          useValue: dialogMock
        },
        {
          provide: MAT_DIALOG_DATA,
          useValue: {} // Add any data you wish to test if it is passed/used correctly
        }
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
      const matDialogRefStub: MatDialogRef<SessionManagementComponent> = fixture.debugElement.injector.get(MatDialogRef);
      spyOn(idleStub, 'setTimeout').and.callThrough();
      spyOn(matDialogRefStub, 'close').and.callThrough();
      component.ngOnInit();
      expect(idleStub.setTimeout).toHaveBeenCalled();
      expect(matDialogRefStub.close).toHaveBeenCalled();
    });
  });
});
