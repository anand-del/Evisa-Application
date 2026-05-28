// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

import { NgxLoggerLevel } from 'ngx-logger';

export const environment = {
  production: false,
  environmentName: 'LOCAL',
  apiEndPoint: 'http://localhost:8001/v1/api',
  defaultCultureCode: 'en-US',
  defaultLang: 'en',
  pageTitle: 'Jusour',
  applicationType: 'online',
  mission: 'vnm',
  setTimeout: 300, // 5 mins = 5 * 60 seconds
  sessionTime: 900, // 15 mins = 15 * 60 seconds
  captchaKey: '6LdFEd4ZAAAAAFEeTs_r1SCNt2tydG4zvoL0683w',
  disableConsoleLogging: false,
  serverLogLevel: NgxLoggerLevel.DEBUG,
  allowSessionTermination: true,
  slotDaysEnabled: 180,
  rsaString: '-----BEGIN PUBLIC KEY-----\nMIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCpigN3/5Ti/WJk51pbPQdpCe96TPVoeMAk/cUlAPpYh8zGpr6zssbM11Je1SoQTiuipxIL+c0oGXti8vLzln3yfS+N56wuSh0Hyt1Z+waSx6IDFlfzImEtq8m1osS32B83HRiFZbeKB8QIRJhZil1pJSzMsg0Y0QmDyv1yR4FzIQIDAQAB\n-----END PUBLIC KEY-----'
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
