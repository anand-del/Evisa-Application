import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatDialog } from '@angular/material/dialog';
import { AddOnServicesModalComponent } from './add-on-services-modal.component';
import { TranslateModule } from '@ngx-translate/core';

describe('AddOnServicesModalComponent', () => {
  let component: AddOnServicesModalComponent;
  let fixture: ComponentFixture<AddOnServicesModalComponent>;

  beforeEach(() => {
    const matDialogRefStub = () => ({ close: (applicantDetails) => ({}) });
    const matDialogStub = () => ({
      open: (commonDialogBoxComponent, dialogConfig) => ({
        afterClosed: () => ({ subscribe: (f) => f({}) })
      })
    });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [AddOnServicesModalComponent],
      imports: [TranslateModule.forRoot()],
      providers: [
        { provide: MatDialogRef, useFactory: matDialogRefStub },
        { provide: MatDialog, useFactory: matDialogStub },
        { provide: MAT_DIALOG_DATA, useValue: {} }
      ]
    });
    fixture = TestBed.createComponent(AddOnServicesModalComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`applicantService has default value`, () => {
    expect(component.applicantService).toEqual([]);
  });

  it(`allService has default value`, () => {
    expect(component.allService).toEqual([]);
  });

  describe('ngOnInit', () => {
    it('makes expected calls', () => {
      component.mstService = [];
      spyOn(component, 'formatServiceList').and.callThrough();
      component.ngOnInit();
      expect(component.formatServiceList).toHaveBeenCalled();
    });
  });

  describe('formatServiceList', () => {
    it('makes expected calls', () => {
      component.mstService = [];
      spyOn(component, 'compareServiceVisaTypeAndVisaCategory').and.callThrough();
      spyOn(component, 'compareVisaTypeAndVisaCategory').and.callThrough();
      component.formatServiceList();
      expect(component.compareServiceVisaTypeAndVisaCategory).not.toHaveBeenCalled();
      expect(component.compareVisaTypeAndVisaCategory).not.toHaveBeenCalled();
    });
  });

  describe('confirmUserVASselection', () => {
    it('makes expected calls', () => {
      const matDialogRefStub: MatDialogRef<AddOnServicesModalComponent> = fixture.debugElement.injector.get(MatDialogRef);
      spyOn(matDialogRefStub, 'close').and.callThrough();
      component.confirmUserVASselection();
      expect(matDialogRefStub.close).toHaveBeenCalled();
    });
  });

  describe('removeUserVASselection', () => {
    it('makes expected calls', () => {
      component.applicantDetails = { serviceArr: [] };
      component.mstService = [];
      const matDialogRefStub: MatDialogRef<AddOnServicesModalComponent> = fixture.debugElement.injector.get(MatDialogRef);
      spyOn(component, 'formatServiceList').and.callThrough();
      spyOn(matDialogRefStub, 'close').and.callThrough();
      component.removeUserVASselection();
      expect(component.formatServiceList).toHaveBeenCalled();
      expect(matDialogRefStub.close).toHaveBeenCalled();
    });
  });
});
