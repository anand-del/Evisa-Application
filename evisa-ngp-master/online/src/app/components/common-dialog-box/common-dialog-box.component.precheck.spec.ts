import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { CommonDialogBoxComponent } from './common-dialog-box.component';
import { TranslateModule } from '@ngx-translate/core';

describe('CommonDialogBoxComponent', () => {
  let component: CommonDialogBoxComponent;
  let fixture: ComponentFixture<CommonDialogBoxComponent>;

  beforeEach(() => {
    const matDialogRefStub = () => ({ close: (arg) => ({}) });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      imports: [TranslateModule.forRoot()],
      declarations: [CommonDialogBoxComponent],
      providers: [
        { provide: MatDialogRef, useFactory: matDialogRefStub },
        { provide: MAT_DIALOG_DATA, useValue: {} }
      ]
    });
    fixture = TestBed.createComponent(CommonDialogBoxComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  describe('onConfirmClick', () => {
    it('makes expected calls', () => {
      const matDialogRefStub: MatDialogRef<CommonDialogBoxComponent> = fixture.debugElement.injector.get(MatDialogRef);
      spyOn(matDialogRefStub, 'close').and.callThrough();
      component.onConfirmClick();
      expect(matDialogRefStub.close).toHaveBeenCalled();
    });
  });
});
