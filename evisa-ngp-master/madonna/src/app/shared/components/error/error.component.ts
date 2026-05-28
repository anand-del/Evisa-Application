import { Component } from '@angular/core';
import { UtilityService } from '@shared-utility/services/utility.service';
import { Router } from '@angular/router';
import { AppConstants } from '@shared-models/constants';
import { ROUTE_NAMES } from '@shared-models/constants';

@Component({
  selector: 'app-error',
  templateUrl: './error.component.html'
})
export class ErrorComponent {
  constructor(private utilityService: UtilityService, private router: Router) {}

  /**
   * This method will navigate to login
   */
  goToLogin(): void {
    const mission = this.utilityService.getStorageData(AppConstants.sessionStorageKeys.mission) || AppConstants.DEFAULT_MISSION;
    const language = this.utilityService.getStorageData(AppConstants.sessionStorageKeys.languageCode) || AppConstants.DEFAULT_LANGUAGE;
    localStorage.clear();
    this.router.navigateByUrl(mission + '/' + language + '/' + ROUTE_NAMES.LOGIN);
  }
}
