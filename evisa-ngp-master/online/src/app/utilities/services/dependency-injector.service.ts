import { Injectable, Injector } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DependencyInjectorService {
  private static injector: Injector;

  /**
   * set injector
   * @param injector - instance
   */
  static setInjector(injector: Injector): void {
    DependencyInjectorService.injector = injector;
  }

  /**
   * Get injector
   */
  static getInjector(): Injector {
    return DependencyInjectorService.injector;
  }
}
