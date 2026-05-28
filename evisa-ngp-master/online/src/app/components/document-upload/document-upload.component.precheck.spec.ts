import { ComponentFixture, TestBed, inject, fakeAsync, tick } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ChangeDetectorRef } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { DomSanitizer } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { UtilityService } from '@utilities/services/utility.service';
import { Constants } from '@models/constants';
import { ROUTE_NAMES } from '@models/constants';
import { DocumentUploadComponent } from './document-upload.component';
import { TranslateModule } from '@ngx-translate/core';
import { CommonService } from '@providers/services/common.service';

describe('DocumentUploadComponent', () => {
  let component: DocumentUploadComponent;
  let fixture: ComponentFixture<DocumentUploadComponent>;

  beforeEach(() => {
    const changeDetectorRefStub = () => ({ detectChanges: () => ({}) });
    const matDialogStub = () => ({
      open: (_commonDialogBoxComponent, _dialogConfig) => ({
        afterClosed: () => ({ subscribe: (f) => f({}) })
      })
    });
    const domSanitizerStub = () => ({});
    const routerStub = () => ({
      events: { pipe: () => ({ subscribe: (f) => f({}) }) }
    });
    const activatedRouteStub = () => ({ routeConfig: { path: {} } });
    const utilityServiceStub = () => ({
      strictCompare: (_path) => ({}),
      disableBrowswerBack: () => ({})
    });

    const commonServiceStub = () => ({
      primaryApplicantData$: () => ({})
    });

    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [DocumentUploadComponent],
      imports: [TranslateModule.forRoot()],
      providers: [
        { provide: ChangeDetectorRef, useFactory: changeDetectorRefStub },
        { provide: MatDialog, useFactory: matDialogStub },
        { provide: DomSanitizer, useFactory: domSanitizerStub },
        { provide: Router, useFactory: routerStub },
        { provide: ActivatedRoute, useFactory: activatedRouteStub },
        { provide: UtilityService, useFactory: utilityServiceStub },
        { provide: CommonService, useFactory: commonServiceStub }
      ]
    });
    fixture = TestBed.createComponent(DocumentUploadComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  xit(`files has default value`, () => {
    expect(component.files).toEqual([]);
  });

  xit(`documentList has default value`, () => {
    expect(component.documentList).toEqual([]);
  });

  xit(`CONSTANTS has default value`, () => {
    expect(component.CONSTANTS).toEqual(Constants);
  });

  xit(`showReplacePopup has default value`, () => {
    expect(component.showReplacePopup).toEqual(false);
  });

  it(`routeName has default value`, () => {
    expect(component.routeName).toEqual(ROUTE_NAMES);
  });

  it(`fileUploaded has default value`, () => {
    expect(component.fileUploaded).toEqual(false);
  });

  xit(`currentApplicantStatus has default value`, () => {
    expect(component.currentApplicantStatus).toEqual(true);
  });

  it(`primaryDocumentList has default value`, () => {
    expect(component.primaryDocumentList).toEqual([]);
  });

  describe('ngOnInit', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(UtilityService);
      spyOn(utilityServiceStub, 'disableBrowswerBack').and.callThrough();
      component.ngOnInit();
      expect(utilityServiceStub.disableBrowswerBack).toHaveBeenCalled();
    });
  });

  xdescribe('updateHeaderData', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(UtilityService);
      spyOn(utilityServiceStub, 'strictCompare').and.callThrough();
      component.updateHeaderData();
      expect(utilityServiceStub.strictCompare).toHaveBeenCalled();
    });
  });
});
