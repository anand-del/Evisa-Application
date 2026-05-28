import { NgxLoggerLevel } from 'ngx-logger';

export const environment = {
  production: true,
  environmentName: 'PRODUCTION',
  apiEndPoint: 'https://qataronline-api-app.vfsevisa.com/v1/api',
  defaultCultureCode: 'en-US',
  defaultLang: 'en',
  pageTitle: 'VFS Global',
  applicationType: 'online',
  mission: 'qat',
  setTimeout: 300, // 5 mins = 5 * 60 seconds
  sessionTime: 900, // 15 mins = 15 * 60 seconds
  captchaKey: '6LdFEd4ZAAAAAFEeTs_r1SCNt2tydG4zvoL0683w',
  disableConsoleLogging: true,
  serverLogLevel: NgxLoggerLevel.ERROR,
  allowSessionTermination: true,
  slotDaysEnabled: 180,
  rsaString: '-----BEGIN PUBLIC KEY-----\nMIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCpigN3/5Ti/WJk51pbPQdpCe96TPVoeMAk/cUlAPpYh8zGpr6zssbM11Je1SoQTiuipxIL+c0oGXti8vLzln3yfS+N56wuSh0Hyt1Z+waSx6IDFlfzImEtq8m1osS32B83HRiFZbeKB8QIRJhZil1pJSzMsg0Y0QmDyv1yR4FzIQIDAQAB\n-----END PUBLIC KEY-----'
};
