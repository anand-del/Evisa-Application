import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { UtilityService } from '@utilities/services/utility.service';
import { SessionService } from './session.service';

describe('SessionService', () => {
  let service: SessionService;

  beforeEach(() => {
    const titleStub = () => ({ setTitle: newTitle => ({}) });
    const utilityServiceStub = () => ({
      strictCompare: (key, countryCode) => ({})
    });
    TestBed.configureTestingModule({
      providers: [
        SessionService,
        { provide: Title, useFactory: titleStub },
        { provide: UtilityService, useFactory: utilityServiceStub }
      ]
    });
    spyOn(SessionService.prototype, 'updateLoginStatus');
    spyOn(SessionService.prototype, 'setCurrApplicantVisaCategory');
    service = TestBed.inject(SessionService);
  });

  it('can load instance', () => {
    expect(service).toBeTruthy();
  });

  describe('constructor', () => {
    it('makes expected calls', () => {
      expect(SessionService.prototype.updateLoginStatus).toHaveBeenCalled();
      expect(
        SessionService.prototype.setCurrApplicantVisaCategory
      ).toHaveBeenCalled();
    });
  });
});
