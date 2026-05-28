import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { LeftPanelComponent } from './left-panel.component';
import { Constants } from '@models/constants';
import { TranslateModule } from '@ngx-translate/core';
import { RouterTestingModule } from '@angular/router/testing';

xdescribe('LeftPanelComponent', () => {
  let component: LeftPanelComponent;
  let fixture: ComponentFixture<LeftPanelComponent>;

  beforeEach(() => {
    const matDialogStub = () => ({
      open: (commonDialogBoxComponent, dialogConfig) => ({
        afterClosed: () => ({ subscribe: (f) => f({}) })
      })
    });
    TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      imports: [TranslateModule.forRoot(), RouterTestingModule],
      declarations: [LeftPanelComponent],
      providers: [{ provide: MatDialog, useFactory: matDialogStub }]
    });
    fixture = TestBed.createComponent(LeftPanelComponent);
    component = fixture.componentInstance;
  });

  it('can load instance', () => {
    expect(component).toBeTruthy();
  });

  it(`excludedUrl has default value`, () => {
    expect(component.excludedUrl).toEqual(Constants.LEFT_PANEL_EXCEPTION_LIST);
  });

  it(`allowLeftPanel has default value`, () => {
    expect(component.allowLeftPanel).toEqual(true);
  });
});
