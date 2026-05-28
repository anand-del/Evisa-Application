import { NgxLoggerLevel } from 'ngx-logger';

export const environment = {
  production: true,
  environmentName: 'STAGING',
  apiEndPoint: 'https://staging-api-app.vfsevisa.com/v1/api',
  defaultCultureCode: 'en-US',
  defaultLang: 'en',
  pageTitle: 'VFS Global',
  applicationType: 'online',
  mission: 'vnm',
  setTimeout: 300, // 5 mins = 5 * 60 seconds
  sessionTime: 900, // 15 mins = 15 * 60 seconds
  captchaKey: '6LdFEd4ZAAAAAFEeTs_r1SCNt2tydG4zvoL0683w',
  disableConsoleLogging: false,
  serverLogLevel: NgxLoggerLevel.DEBUG,
  allowSessionTermination: true
};
