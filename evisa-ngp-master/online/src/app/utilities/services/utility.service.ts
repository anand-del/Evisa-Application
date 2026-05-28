import { Injectable } from '@angular/core';

import moment from 'moment';

@Injectable({
  providedIn: 'root'
})
export class UtilityService {
  /**
   * This methid will set the number to decimal
   * @param number The number whose decimal need to be set
   */
  setDecimal(value: any): string {
    return parseFloat(value).toFixed(2);
  }

  /**
   * This methid will set the comma to number
   * @param number The number whose comma need to be set
   */
  setComma(value: any): string {
    return parseFloat(value).toLocaleString();
  }

  /**
   * Strict compare function
   * @param val1 - value 1
   * @param val2 - value 2
   */
  strictCompare(val1: any, val2: any, strictMode: boolean = true): boolean {
    try {
      let result: boolean;
      if (strictMode) {
        result = val1.toString().toLowerCase() === val2.toString().toLowerCase();
        // tslint:disable-next-line: triple-equals
      } else {
        // tslint:disable-next-line: triple-equals
        result = val1.toString().toLowerCase() == val2.toString().toLowerCase();
      }
      return result;
    } catch (error) {
      throw error;
    }
  }

  /**
   * This function converts date Obj in date format
   * @param  dateObj: This is the date object
   */
  convertJSONInDate(dateObj: any): string {
    return ('0' + dateObj.day).slice(-2) + '/' + ('0' + dateObj.month).slice(-2) + '/' + dateObj.year;
  }

  /**
   * This function is used to disable the browser back button
   */
  disableBrowswerBack(): void {
    history.pushState(null, null, location.href);
    window.onpopstate = () => {
      history.go(1);
    };
  }

  /**
   * This function will extract required information from browser URL
   * @param url - router url
   * @param compareObj - compare url data to predefined object
   * @param index - index from which we need to extract required data
   */
  extractDataFromURL(url: string, compareObj: any, index: number): string {
    const urlValue = url.split('/')[index];
    if (compareObj) {
      return compareObj.hasOwnProperty(urlValue?.toUpperCase()) ? compareObj[urlValue.toUpperCase()] : null;
    }
    return urlValue;
  }

  /**
   * Converts file size from KB to MB,
   * returns MB if >= 1024 else original size in KB
   * @param size - size in KB
   */
  kbTomb(size: any): number {
    const i = Math.floor(Math.log(size) / Math.log(1024));
    return Math.round(size / Math.pow(1024, i));
  }

  /**
   *  Returns moment instance with user specific timezone set
   *  @param date - default date to be set
   *  @param format - format of date passed as 1st param
   */
    momentInstance(date?: moment.MomentInput, format?: moment.MomentFormatSpecification): moment.Moment {
      try {
        let resp: moment.Moment;
        if (date && format) {
          resp = moment(date, format).tz(Intl.DateTimeFormat().resolvedOptions().timeZone);
        } else {
          resp = date
            ? moment(date).tz(Intl.DateTimeFormat().resolvedOptions().timeZone)
            : moment().tz(Intl.DateTimeFormat().resolvedOptions().timeZone);
        }
        return resp;
      } catch (error) {
        console.log(error);
        throw error;
      }
    }
}
