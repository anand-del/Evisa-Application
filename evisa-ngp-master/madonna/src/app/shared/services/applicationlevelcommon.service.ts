import { Injectable } from '@angular/core';
import { AbstractControl, FormGroup, FormControl } from '@angular/forms';
import { ERRORS } from '@shared-models/constants';
import { TranslateService } from '@ngx-translate/core';
import { ApiParamsSchema, ParamsType } from '@shared-models/workspace';
import { throwError } from 'rxjs';
import { SessionService } from '@services/session.service';
import { NGXLogger } from 'ngx-logger';

@Injectable({
  providedIn: 'root'
})
export class ApplicationLevelCommonServices {
  constructor(private translate: TranslateService, private sessionService: SessionService, private logger: NGXLogger) {}

  /**
   * This method is used for translation
   * @param msg - The msg to be translated
   */
  transalte(msg): string {
    try {
      let val = '';
      this.translate.get(msg).subscribe((text: string) => {
        val = text;
      });
      return val;
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * This method will remove error from form control
   * @param control - control details
   * @param errorName - error name
   */
  removeError(control: FormControl | AbstractControl, errorName: string): boolean {
    const err = control.errors; // get control errors
    if (err) {
      delete err[errorName];
    } // delete your own error
    if (err && !Object.keys(err).length) {
      // if no errors left
      control.setErrors(null); // set control errors to null making it VALID
    } else {
      control.setErrors(err);
    }
    return true;
  }
  /**
   * This method will extract and construct params
   * @param params - param
   * @param form - form
   * @param responseValue - response value
   * @param scopes - scopes
   */
  extractAndConstructParams(params: Array<ApiParamsSchema>, form?: FormGroup, responseValue?: any, ...scopes: any): any {
    try {
      // const params = apiSchema.params;
      if (params.length === 0) {
        return null;
      }
      const newParam = {};
      for (const param of params) {
        let value;
        switch (param.type) {
          case ParamsType.FORM_VALUE:
            value = form.get(param.value).value;
            break;
          case ParamsType.STATIC:
            value = param.value;
            break;
          case ParamsType.SESSION:
            value = this.sessionService.getValue(param.value, param.mandatory);
            break;
          case ParamsType.RESPONSE:
            value = responseValue[param.value];
            break;
          case ParamsType.FUNCTION:
            value = this.callFunctionByName(param.value, null, scopes);
            break;
          default:
            break;
        }
        if (!value && param.mandatory) {
          throw new Error(`fetch_param_value_failed`);
        }
        newParam[param.key] = value;
      }
      return newParam;
    } catch (error) {
      this.logger.error(error);
      throw error;
    }
  }

  /**
   * This method will call the schema functions by name
   */
  callFunctionByName(fnName: string, param: any, scopes: any): any {
    try {
      let counter = 0;
      let value: any;
      for (const scope of scopes) {
        if (scope[fnName]) {
          counter++;
          // params ? scope[fnName]() : scope[fnName]();
          value = param ? scope[fnName](param) : scope[fnName]();
          break;
        }
      }
      if (counter === 0) {
        throw new Error(`${ERRORS.FUNCTION_NOT_FOUND}: ${fnName}`);
      }
      return value;
    } catch (error) {
      this.logger.error(error);
      throwError(`${ERRORS.FUNCTION_CALL_FAILED}: ${error}`);
    }
    return true;
  }
}
