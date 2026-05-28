import { browser, by, element } from 'protractor';

export class AppPage {
  /**
   * Navigate to the home page of the app
   */
  navigateTo() {
    return browser.get(browser.baseUrl) as Promise<any>;
  }

  /**
   * Get the home page title element reference
   */
  getTitleText() {
    return element(by.css('app-root .content span')).getText() as Promise<string>;
  }
}
