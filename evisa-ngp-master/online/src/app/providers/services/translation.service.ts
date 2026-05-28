import { Injectable } from '@angular/core';
import { environment } from '@environments/environment';
import { DataShareService } from '@providers/services/data-share.service';
import { ERRORS, Constants } from '@models/constants';
import { SessionService } from '@providers/services/session.service';
import { NGXLogger } from 'ngx-logger';

@Injectable({
  providedIn: 'root'
})
export class TranslationService {
  constructor(private sessionService: SessionService, private dataShare: DataShareService, private logger: NGXLogger) {}

  /**
   * Load curr language in app
   * @param language - value
   */
  async load(language?: string): Promise<any> {
    const languageCode = language ? language : environment.defaultLang;
    const fileNameWithPath = this.getTranslationFullPath(languageCode);
    const translation = await this.localeInitializer(fileNameWithPath);
    await this.setTranslation(languageCode, translation);
    return translation;
  }

  /**
   * Get translation file full path
   * @param languageCode - code
   */
  private getTranslationFullPath(languageCode: string): string {
    try {
      const fileName = this.sessionService.appCultureCode + Constants.JSON_FILE_FORMAT;
      const tenent = this.sessionService.tenent;
      return `${tenent}/${fileName}`;
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * set translation
   */
  private setTranslation(lang: string, data: object): boolean {
    try {
      this.dataShare.setTranslations({ lang, data });
    } catch (error) {
      this.logger.error(ERRORS.TRANSLATION_INIT_FAILED, error);
    }
    return true;
  }

  // https://medium.com/angular-in-depth/dynamic-import-of-locales-in-angular-b994d3c07197
  /**
   * load file from assets
   * @param fileName - filename
   */
  private async localeInitializer(fileName: string): Promise<any> {
    try {
      const data = await import('src/assets/i18n/' + fileName);
      return data.default;
    } catch (error) {
      this.logger.error(error);
    }
  }
}

/**
 * Factory required for transaltion, Required to init via app.module.ts
 * @param provider - instance
 */
export function translationFactory(provider: TranslationService): any {
  return () => provider.load();
}
