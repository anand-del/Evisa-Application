import { Component, OnInit } from '@angular/core';
import { UrlObject } from '@shared-models/reports';
import { PermissionFilterService } from '@shared-utility/services/permission-filter.service';
import { UtilityService } from '@shared-utility/services/utility.service';
import { Sort } from '@angular/material/sort';
import { MasterService } from '@services/master.service';
import { NGXLogger } from 'ngx-logger';
import { AppConstants } from '@shared-models/constants';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-payment',
  templateUrl: './payment.component.html'
})
export class PaymentComponent implements OnInit {
  dataretrieveAPI: UrlObject;
  dataSource: Array<any> = [];
  columnsToDisplay: Array<string> = [];
  httpReq: boolean;
  constructor(
    private permissionService: PermissionFilterService,
    public utilityService: UtilityService,
    private masterService: MasterService,
    private logger: NGXLogger
  ) {
    this.dataretrieveAPI = this.permissionService.filterApi('payment');
    this.httpReq = false;
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.getPaymentList();
  }

  /**
   * This method sort the datasource
   * @param sort order passed
   */
  sortData(sort: Sort): void {
    this.dataSource = this.utilityService.sortData(sort, this.dataSource);
  }

  /**
   * This method call loads data for payment list
   */
  getPaymentList(): void {
    try {
      this.httpReq = true;
      this.masterService.getData(this.dataretrieveAPI['apiUrl']).subscribe(
        (data: any) => {
          this.columnsToDisplay = data.header;
          data.applicationSummary = data.applicationSummary.map((el) => {
            el.invalid = [];
            return el;
          });
          this.dataSource = data.applicationSummary;
          this.httpReq = false;
        },
        (error) => {
          this.logger.error(error);
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * Change the validation error messages
   * @param e change event object
   * @param objKey key value of object
   * @param index index value of data source
   */
  validateFields(index, objKey, validateRegex?): boolean {
    const invalidObj = this.dataSource[index]['invalid'];
    const fieldValue = this.dataSource[index][objKey];
    const valIndex = invalidObj.indexOf(objKey);

    // Validate for alpha numeric
    if (validateRegex === 'alphanumeric') {
      const patt = new RegExp(AppConstants.PATTERN.alphaNumericWithoutSpecialCharacters);
      const res = patt.test(fieldValue);
      if (!res) {
        if (valIndex < 0) {
          this.dataSource[index]['invalid'].push(objKey);
        }
        return false;
      } else if (valIndex > -1) {
        invalidObj.splice(valIndex, 1);
      }
    }

    if (!this.dataSource[index][objKey]) {
      if (valIndex < 0) {
        this.dataSource[index]['invalid'].push(objKey);
      }
      return false;
    } else if (valIndex > -1) {
      invalidObj.splice(valIndex, 1);
    }

    return true;

  }

  /**
   * This method will push the pending payment resords to ASAN api
   * @param sessionID - ASAN session id
   * @param index - index value of table row
   */
  callPushPayment(sessionID, index): boolean {
    try {
      const date = this.dataSource[index].dateValue;
      const trnNumberValue = this.dataSource[index].trnNumberValue;
      const visaFee = this.dataSource[index]['Visa Fee'];
      const isDateValid = this.validateFields(index, 'dateValue');
      const isTrnNumberValid = this.validateFields(index, 'trnNumberValue', 'alphanumeric');
      if (!isDateValid || !isTrnNumberValid || this.dataSource[index].invalid.length > 0) {
          return false;
      }
      const postObj = {
        sessionID,
        paymentDate: date.toString(),
        trnNumber: trnNumberValue,
        visaFee
      };
      this.masterService.postCall(AppConstants.API_URL.pusPayment, postObj).subscribe(
        (data: any) => {
          this.dataSource[index].isCompleted = true;
          this.utilityService.toastDisplay('info', data);
        },
        (error) => {
          this.logger.error(error);
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method would download report as type specified
   */
   downloadFile(type: string): void {
    try {
      this.masterService.getFile(this.dataretrieveAPI['apiUrl'] + '/' + type).subscribe(
        (data: any) => {
          const blob = new Blob([data], {
            type: this.utilityService.compareValues(type, 'pdf') ? AppConstants.PDFBLOBTYPE : AppConstants.XLSXBLOBTYPE
          });
          saveAs(blob, 'Pending_Payment_List');
        },
        (error) => {
          this.utilityService.translationService('boCommonSections.messages.apiErrorMessages.message1', 'error');
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }
}
