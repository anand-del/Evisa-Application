import { NgxLoggerLevel } from 'ngx-logger';

export const environment = {
  production: true,
  environmentName: 'STAGING',
  setTimeout: 300, // 5 mins = 5 * 60 seconds
  sessionTime: 900, // 30 mins = 30 * 60 seconds
  apiEndPoint: 'https://staging-api-ops.vfsevisa.com/v1/api',
  recaptchaV3SiteKey: '6LdCKvMUAAAAAAqvNJOrDEEDBG9CPBw925vCywii',
  siteKey: '6LdCKvMUAAAAAD8e9zlp-G0fCQsz9MdmUlpPxd4e',
  defaultRoute: 'cze/en',
  pageTitle: 'VFS | VISA Application Management Platform',
  applicationType: 'backoffice',
  defaultLang: 'en',
  disableConsoleLogging: false,
  serverLogLevel: NgxLoggerLevel.INFO
};
