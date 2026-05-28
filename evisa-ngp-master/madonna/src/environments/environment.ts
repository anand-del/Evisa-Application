// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.
import { NgxLoggerLevel } from 'ngx-logger';

export const environment = {
  production: false,
  environmentName: 'LOCAL',
  setTimeout: 300, // 5 mins = 5 * 60 seconds
  sessionTime: 900, // 30 mins = 30 * 60 seconds
  apiEndPoint: 'http://localhost:8000/v1/api',
  recaptchaV3SiteKey: '6LdCKvMUAAAAAAqvNJOrDEEDBG9CPBw925vCywii',
  siteKey: '6LdCKvMUAAAAAD8e9zlp-G0fCQsz9MdmUlpPxd4e',
  defaultRoute: 'cze/en',
  pageTitle: 'VFS | VISA Application Management Platform',
  applicationType: 'backoffice',
  defaultLang: 'en',
  disableConsoleLogging: false,
  serverLogLevel: NgxLoggerLevel.DEBUG
};
/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
