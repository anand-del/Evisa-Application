import { TestBed } from '@angular/core/testing';
import { DataShareService } from '@providers/services/data-share.service';
import { SessionService } from '@providers/services/session.service';
import { TranslationService } from './translation.service';

describe('TranslationService', () => {
  let service: TranslationService;

  beforeEach(() => {
    const dataShareServiceStub = () => ({ setTranslations: object => ({}) });
    const sessionServiceStub = () => ({ appCultureCode: {}, tenent: {} });
    TestBed.configureTestingModule({
      providers: [
        TranslationService,
        { provide: DataShareService, useFactory: dataShareServiceStub },
        { provide: SessionService, useFactory: sessionServiceStub }
      ]
    });
    service = TestBed.inject(TranslationService);
  });

  it('can load instance', () => {
    expect(service).toBeTruthy();
  });
});
