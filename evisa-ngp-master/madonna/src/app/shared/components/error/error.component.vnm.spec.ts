import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { MasterService } from '@services/master.service';
import { UtilityService } from '@shared-utility/services/utility.service';
import { Router } from '@angular/router';
import { ErrorComponent } from './error.component';
import { TranslateModule } from '@ngx-translate/core';

describe('ErrorComponent', () => {
  let component: ErrorComponent;
  let fixture: ComponentFixture<ErrorComponent>;

  beforeEach(() => {
    const masterServiceStub = () => ({});
    const utilityServiceStub = () => ({ getStorageData: mission => ({}) });
    const commonServiceStub = () => ({});
    const routerStub = () => ({ navigateByUrl: arg => ({}) });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [ErrorComponent],
      imports: [TranslateModule.forRoot()],
      providers: [
        { provide: MasterService, useFactory: masterServiceStub },
        { provide: UtilityService, useFactory: utilityServiceStub },
        { provide: Router, useFactory: routerStub }
      ]
    });
    fixture = TestBed.createComponent(ErrorComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  describe('goToLogin', () => {
    it('makes expected calls', () => {
      const utilityServiceStub: UtilityService = fixture.debugElement.injector.get(
        UtilityService
      );
      const routerStub: Router = fixture.debugElement.injector.get(Router);
      spyOn(utilityServiceStub, 'getStorageData').and.callThrough();
      spyOn(routerStub, 'navigateByUrl').and.callThrough();
      component.goToLogin();
      expect(utilityServiceStub.getStorageData).toHaveBeenCalled();
      expect(routerStub.navigateByUrl).toHaveBeenCalled();
    });
  });
});
