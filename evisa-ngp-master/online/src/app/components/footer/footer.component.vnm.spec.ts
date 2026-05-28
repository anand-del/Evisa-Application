import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpService } from '@utilities/services/http.service';
import { SessionService } from '@providers/services/session.service';
import { Router } from '@angular/router';
import { FooterComponent } from './footer.component';
import { TranslateModule } from '@ngx-translate/core';

describe('FooterComponent', () => {
  let component: FooterComponent;
  let fixture: ComponentFixture<FooterComponent>;

  beforeEach(() => {
    const httpServiceStub = () => ({
      doGet: (_getClockConfig, _arg) => ({
        toPromise: () => ({ timeStandard: {}, timeZone: {}, clientName: {} })
      })
    });
    const sessionServiceStub = () => ({
      loginStatus: {},
      getStorageValue: (_string) => ({})
    });
    const routerStub = () => ({
      events: { pipe: () => ({ subscribe: (f) => f({}) }) },
      url: {}
    });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [FooterComponent],
      imports: [TranslateModule.forRoot()],
      providers: [
        { provide: HttpService, useFactory: httpServiceStub },
        { provide: SessionService, useFactory: sessionServiceStub },
        { provide: Router, useFactory: routerStub }
      ]
    });
    fixture = TestBed.createComponent(FooterComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  describe('setClock', () => {
    it('makes expected calls', () => {
      const httpServiceStub: HttpService = fixture.debugElement.injector.get(HttpService);
      const sessionServiceStub: SessionService = fixture.debugElement.injector.get(SessionService);
      spyOn(httpServiceStub, 'doGet').and.callThrough();
      spyOn(sessionServiceStub, 'getStorageValue').and.callThrough();
      component.setClock();
      expect(httpServiceStub.doGet).toHaveBeenCalled();
      expect(sessionServiceStub.getStorageValue).toHaveBeenCalled();
    });
  });
});
