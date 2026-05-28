import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { VisaServiceModelComponent } from './visa-service-model.component';
import { TranslateModule } from '@ngx-translate/core';

// mock object with close method
const dialogMock = {
  close: () => {}
};

describe('VisaServiceModelComponent', () => {
  let component: VisaServiceModelComponent;
  let fixture: ComponentFixture<VisaServiceModelComponent>;

  beforeEach(() => {
    const matDialogRefStub = () => ({ close: (service) => ({}) });
    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [VisaServiceModelComponent],
      providers: [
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
    fixture = TestBed.createComponent(VisaServiceModelComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  describe('onAddClick', () => {
    it('makes expected calls', () => {
      const matDialogRefStub: MatDialogRef<any> = fixture.debugElement.injector.get(MatDialogRef);
      spyOn(matDialogRefStub, 'close').and.callThrough();
      component.onAddClick();
      expect(matDialogRefStub.close).toHaveBeenCalled();
    });
  });
});
