import { Injectable } from '@angular/core';
import { Languages } from '@models/interfaces';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DataShareService {
  translations$: any = new BehaviorSubject<ITranslation>(null);
  private appliedServiceList: any = new BehaviorSubject<any>([]);
  appliedServiceList$: any = this.appliedServiceList.asObservable();
  private formData: any = {};
  private temporaryRouteId: number;
  public missionLanguages = new BehaviorSubject<any>(null); // has current language and all language data

  /**
   * This method will set translations
   * @param data - data
   */
  setTranslations(data: ITranslation): void {
    this.translations$.next(data);
  }

  /**
   * observable to set applied services
   * @param values - values
   */
  setAppliedServices(values: Array<any>): void {
    this.appliedServiceList.next(values);
  }

  /**
   * observable to get applied services
   */
  getAppliedServices(): any {
    return this.appliedServiceList.value;
  }

  // public get formDataWithModuleName() {
  //   return this.formData;
  // }

  // public set formDataWithModuleName(formData) {
  //   this.formData = formData;
  // }

  get tempRouteId(): number {
    return this.temporaryRouteId;
  }

  set tempRouteId(routeId: number) {
    this.temporaryRouteId = routeId;
  }
}

export interface ITranslation {
  lang: string;
  data: object;
}
