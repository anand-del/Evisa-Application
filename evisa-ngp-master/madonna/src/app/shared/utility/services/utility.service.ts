import { Injectable } from '@angular/core';
import * as jwt_decode from 'jwt-decode';
import { AbstractControl, FormGroup, FormControl, FormArray, ValidationErrors, ValidatorFn } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { AppConstants, PATHS } from '@shared-models/constants';
import { TranslateService } from '@ngx-translate/core';
import { Sort } from '@angular/material/sort';
import moment from 'moment';
import messages from '@shared-json/message.json';
import { DatashareService } from '@services/datashare.service';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { Observable, Subject } from 'rxjs';
import { NGXLogger } from 'ngx-logger';

@Injectable({
  providedIn: 'root'
})
export class UtilityService {
  private permissionSub = new Subject<any>();
  constructor(
    private toastService: ToastrService,
    private translate: TranslateService,
    private dataService: DatashareService,
    private logger: NGXLogger
  ) {}

  /**
   * This method will decode the received token and return the data associated with that token
   * @param token - token received for active session
   */
  getDecodedToken(token: string): object {
    let tokenData;
    try {
      tokenData = jwt_decode(token);
      return tokenData;
    } catch (err) {
      this.logger.error(err);
      return null;
    }
  }

  /**
   * This function will etract required information from browser URL
   * @param url - router url
   * @param compareObj - compare url data to predefined object
   * @param index - index from which we need to extract required data
   */
  extractDataFromURL(url, compareObj, index): string {
    try {
      const urlValue = url.split('/')[index];
      if (compareObj) {
        return compareObj.hasOwnProperty(urlValue.toUpperCase()) ? compareObj[urlValue.toUpperCase()] : null;
      }
      return urlValue;
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method return boolean if error for required
   * @param form formgroup
   * @param field specifi field
   * @param formSubmitAttempt boolean flag
   * @param errorType = string for error type
   */
  hasError(form: FormGroup, field: string, formSubmitAttempt: boolean, errorType: string): boolean {
    if (this.compareValues(typeof field, 'number')) {
      field = String(field);
    }
    return form.get(field).hasError(errorType) && formSubmitAttempt;
  }

  /**
   * This method will validate the whole form
   * @param formGroup - form
   */
  validateAllFormFields(formGroup: FormGroup): boolean {
    try {
      Object.keys(formGroup?.controls).forEach((controlName: string) => {
        const control = formGroup.get(controlName);
        if (control instanceof FormControl) {
          control.markAsTouched({ onlySelf: true });
        } else if (control instanceof FormGroup) {
          this.validateAllFormFields(control);
        } else if (control instanceof FormArray) {
          control?.controls.forEach((form) => {
            if (form instanceof FormGroup) {
              this.validateAllFormFields(form);
            }
          });
        }
      });
      return true;
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will mark form as pristine
   * @param formGroup - form
   */
  resetAllFormFields(formGroup: FormGroup): boolean {
    try {
      Object.keys(formGroup?.controls).forEach((controlName: string) => {
        const control = formGroup.get(controlName);
        if (control instanceof FormControl) {
          control.markAsPristine();
        } else if (control instanceof FormGroup) {
          this.validateAllFormFields(control);
        } else if (control instanceof FormArray) {
          control?.controls.forEach((form) => {
            if (form instanceof FormGroup) {
              this.validateAllFormFields(form);
            }
          });
        }
      });
      return true;
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method return data as query string if method is get
   */
  convertParam(method: string = 'post', data: object = {}): any {
    try {
      if (this.compareValues(method, 'post')) {
        return data;
      } else {
        if (this.compareValues(Object.keys(data).length, 0)) {
          return '';
        }
        return this.compareValues(typeof data, 'string')
          ? '?' + data
          : '?' +
              Object.keys(data)
                .map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(data[k]))
                .join('&');
      }
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * This method compares two string.
   */
  compareValues(value1: any, value2: any): boolean {
    try {
      if (typeof value1 === 'boolean' || typeof value2 === 'boolean') {
        return value1 === value2 ? true : false;
      } else if (typeof value1 === 'number' || typeof value2 === 'number') {
        return value1 === value2 ? true : false;
      } else {
        if (!!value1 && !!value2) {
          return value1.toLowerCase() === value2.toLowerCase() ? true : false;
        }
      }
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * This method checks the password pattern on change.
   * @param regex - regex
   * @param error -error
   */
  patternValidator(regex: RegExp, error: ValidationErrors): ValidatorFn {
    try {
      return (control: AbstractControl): { [key: string]: any } => {
        if (!control.value) {
          // if control is empty return no error
          return null;
        }
        // test the value of the control against the regexp supplied
        const valid = regex.test(control.value);
        // if true, return no error (no error), else return error passed in the second parameter
        return valid ? null : error;
      };
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * this method validates the document size and extension.
   * @param fileSize - fileSize
   * @param allowedExtension -fileSize
   * @param allowedMaxSize -fileSize
   * @param fileName -fileSize
   */
  validateFileExtensionAndSize(fileSize, allowedExtension, allowedMaxSize, fileName, fileNameLength?): any {
    try {
      let isValidEx = false;
      let isValidFs = false;
      let isValidName = true;
      const extension = fileName.substr(fileName.lastIndexOf('.') + 0);
      if (!!extension && allowedExtension.indexOf(extension) > -1) {
        isValidEx = true;
      }
      if (fileSize / 1024 <= allowedMaxSize) {
        isValidFs = true;
      }
      if ( fileNameLength && fileName.length > fileNameLength ) {
        isValidName = false;
      }
      return {
        isValidEx,
        isValidFs,
        isValidName
      };
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method checks if language code is present in object
   */
  checkValidLanguageCode(languages, languageCode): any {
    try {
      const filtered = languages.filter((lang) => {
        return this.compareValues(lang.name, languageCode);
      });
      return filtered.length;
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method return true if passed value is date
   */
  ifDate(val): any {
    try {
      if (!/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z/.test(val)) {
        return;
      }
      const d = new Date(val);
      return val;
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * this methed returns true if date format is not DD-MM-YYYY
   * @param val - date
   */
  ifFormatedDate(val): boolean {
    try {
      return !/\d{2}-\d{2}-\d{4}/.test(val);
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * This method display toast based on status
   * @param status: string
   * @param message: string
   */
  toastDisplay(status: string, message: string, timeout: number = 5000): void {
    try {
      switch (status) {
        case AppConstants.TOAST_STATUS.success:
          this.toastService.success(message, '', {
            timeOut: timeout,
            progressBar: true
          });
          break;
        case AppConstants.TOAST_STATUS.error:
          this.toastService.error(message, '', {
            timeOut: timeout,
            progressBar: true
          });
          break;
        case AppConstants.TOAST_STATUS.warning:
          this.toastService.warning(message, '', {
            timeOut: timeout,
            progressBar: true
          });
          break;
        case AppConstants.TOAST_STATUS.info:
          this.toastService.info(message, '', {
            timeOut: timeout,
            progressBar: true
          });
          break;
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will call show alert msgs
   * @param response contain statusCode, status, isError
   */
  onResponsesAlertBar({ statusCode, status, isError, errors = null }): void {
    try {
      let errorMessage = 'Something went wrong';
      this.dataService.missionLanguage
        .subscribe((res) => {
          if (res) {
            res = JSON.parse(res);
            const currentLanguage = res['currentLanguage'];
            if (messages && messages[statusCode] && messages[statusCode][status] && messages[statusCode][status][currentLanguage]) {
              errorMessage = messages[statusCode][status][currentLanguage];
            }
            if (errors && errors.length > 0 && errors[0]?.message?.displayError) {
              errorMessage = errors[0]?.message?.value;
            }
            // appLanguageCode
            if (isError) {
              this.toastDisplay('error', ` Message: ${errorMessage} | Code:${statusCode} |  Status: ${status}`);
            } else {
              this.toastDisplay('info', errorMessage);
            }
          } else {
            if (messages && messages[statusCode] && messages[statusCode][status]) {
              const message = `Message: ${messages[statusCode][status]['en']} | Code:${statusCode} | Status: ${status}`;
              this.toastDisplay('error', message);
            } else {
              this.toastDisplay('error', errorMessage);
            }
          }
        })
        .unsubscribe();
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method gets Data from cookies
   * @param key string
   */
  getStorageData(key: string): any {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method set Data in storage
   * @param name     Cookie name
   * @param value    Cookie value
   */
  // tslint:disable-next-line:max-line-length
  setStorageData(name: string, value: string): void {
    try {
      localStorage.setItem(name, value);
      if (this.compareValues(name, AppConstants.localStorageKeys.permissions)) {
        this.permissionSub.next('changedPermission');
      }
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * This method removed specified key data
   * @param key - key
   */
  removeStorageItem(key: string): void {
    try {
      localStorage.removeItem(key);
      if (this.compareValues(key, AppConstants.localStorageKeys.permissions)) {
        this.permissionSub.next('changedPermission');
      }
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * this founction monitor the permissions value in localstorage
   */
  monitorStorage(): Observable<any> {
    try {
      return this.permissionSub.asObservable();
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * getter function to fetch global images
   */
  get globalImagePath(): string {
    try {
      return AppConstants.ASSETS_PATH[0];
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method slice the elements starting at the given start argument
   */
  splitSliceElement(arrayVal, splitBy: string, start: number, end: number): Array<any> {
    try {
      return arrayVal.split(splitBy).splice(start, end);
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method split and splice array without end argument
   * @param arrayVal Array
   * @param splitBy string
   * @param start number
   */
  splitSliceWithoutEnd(arrayVal, splitBy: string, start: number): Array<any> {
    try {
      return arrayVal.split(splitBy).splice(start);
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * this method returns translated data
   */
  translationService(key, toasterkey, optional?): void {
    try {
      this.translate.get(key, optional).subscribe((text: string) => {
        this.toastDisplay(toasterkey, text);
      });
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * Format date in specific format
   * @param date - date
   */
  formatDate(date: Date): string {
    try {
      return moment(date).format('YYYY-MM-DD');
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * This return the sorted data for tables
   * @param sort sort contains all sort params
   */
  sortData(sort: Sort, tabledata): any {
    try {
      const data = tabledata.slice();
      if (!sort.active || this.compareValues(sort.direction, '')) {
        return (tabledata = data);
      }

      return (tabledata = data.sort((a, b) => {
        const isAsc = this.compareValues(sort.direction, 'asc');
        return ([sort.active] < b[sort.active] ? -1 : 1) * (isAsc ? 1 : -1);
      }));
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * this method reverse the date format dd-mm-yyyy to yyyy-mm-dd
   * @param date input date
   */
  reverseDate(date): Date {
    try {
      return new Date(date.split('-').reverse().join('-'));
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * this method removes the spaces.
   */
  trimValue(value): any {
    try {
      return value.replace(/^\s+|\s+$/g, '');
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * Parses the given string to an NgbDateStruct
   */
  parse(value: string): NgbDateStruct {
    try {
      if (value) {
        const dateParts = value.trim().split('/');
        if (dateParts.length === 1 && this.isNumber(dateParts[0])) {
          return { year: this.toInteger(dateParts[0]), month: null, day: null };
        } else if (dateParts.length === 2 && this.isNumber(dateParts[0]) && this.isNumber(dateParts[1])) {
          return { year: this.toInteger(dateParts[0]), month: this.toInteger(dateParts[1]), day: null };
        } else if (dateParts.length === 3 && this.isNumber(dateParts[0]) && this.isNumber(dateParts[1]) && this.isNumber(dateParts[2])) {
          return { day: this.toInteger(dateParts[0]), month: this.toInteger(dateParts[1]), year: this.toInteger(dateParts[2]) };
        }
      }
      return null;
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * Formats the given NgbDateStruct to a string
   */
  format(date: NgbDateStruct): string {
    try {
      return date
        ? `${this.isNumber(date.day) ? this.padNumber(date.day) : ''}/${this.isNumber(date.month) ? this.padNumber(date.month) : ''}/${
            date.year
          }`
        : '';
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * this method is for checking not a number
   */
  isNumber(value: any): value is number {
    try {
      return !isNaN(this.toInteger(value));
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * this method is for checking not a integer
   */
  toInteger(value: any): number {
    try {
      return parseInt(`${value}`, 10);
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * this method is for manipulating a value
   */
  padNumber(value: number): any {
    try {
      if (this.isNumber(value)) {
        return `0${value}`.slice(-2);
      } else {
        return '';
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * filter table data.
   * @param value filter string
   */
  doFilter(value: string): any {
    try {
      return value.trim().toLocaleLowerCase();
    } catch (error) {
      this.logger.error(error);
    }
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

  /**
   * getter function to generate the logo link
   */
  get getLogoLink(): any {
    try {
      const path = String(PATHS.assets.images).replace('$TENENT', this.getStorageData(AppConstants.sessionStorageKeys.mission));
      return path;
    } catch (error) {
      this.logger.error(error);
      return false;
    }
  }
}
