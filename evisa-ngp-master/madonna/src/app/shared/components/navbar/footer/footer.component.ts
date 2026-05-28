import { Component } from '@angular/core';
import * as pjson from 'package.json';
import moment from 'moment';

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'footer',
  template: ``
})
export class FooterComponent {
  buildVersion: string = pjson.version;
  currentYear: number;
  constructor() {
    this.currentYear = moment().year();
  }
}
