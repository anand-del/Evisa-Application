import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { MasterService } from '@services/master.service';
import { AppConstants } from '@shared-models/constants';
import { CommonStatusResponse, Control, FileDownload } from '@shared-models/roles-hierarchy-product-config';
import { EmpFormControl } from '@shared-models/user-management';
import { PermissionFilterService } from '@shared-utility/services/permission-filter.service';
import { UtilityService } from '@shared-utility/services/utility.service';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
import { EditTableRowComponent } from '@evisa-components/super-admin/masters/editTableRow/editTableRow.component';
import { NGXLogger } from 'ngx-logger';

@Component({
  selector: 'app-product-configuration',
  templateUrl: './product-configuration.component.html'
})
export class ProductConfigurationComponent extends UnsubscribeOnDestroyAdapter implements OnInit {
  columnsToDisplay: Array<string> = [];
  masterTableList: Array<any> = [];
  selectedMaster: string;
  statusName: string;
  masterData: Array<any> = [];
  editableCheckList: any;
  masterTableForm: FormGroup;
  addCheckListForm: FormGroup;
  editdisabled = true;
  editableRow: number;
  addnewRecord = false;
  dataSource = new MatTableDataSource<any>();
  description: any;
  saveAttempt = false;
  parseError: boolean;
  formControls: Array<Control> = [];
  masterDropdownList: any = {};
  activeChild: string;
  urlObject: object;

  constructor(
    public utilityService: UtilityService,
    private masterService: MasterService,
    public dialog: MatDialog,
    private router: Router,
    private permissionService: PermissionFilterService,
    private logger: NGXLogger
  ) {
    super();
    this.editableRow = 0;
  }
  /**
   * initialise page
   */
  ngOnInit(): void {
    this.getTableData();
  }

  /**
   * This method loads the product config data
   */
  getTableData(): void {
    try {
      this.dataSource.data = [];
      this.columnsToDisplay = [];
      this.masterDropdownList = {};
      this.activeChild = this.utilityService.splitSliceWithoutEnd(this.router.url, '/', 3).join('/');
      this.urlObject = this.permissionService.filterApi(this.activeChild);
      this.subs.sink = this.masterService.getData(this.urlObject['apiUrl']).subscribe(
        (response: any) => {
          this.masterData = response.data;
          this.formControls = response.controls;
          this.dataSource.data = this.masterData;
          this.columnsToDisplay = response.columnHeaders;
          this.columnsToDisplay.push('Action');
          this.dataSource = new MatTableDataSource<any>(this.masterData);
          this.setDateFormat();
          this.getDropdownList();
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
   * get master data
   */
  async getDropdownList(): Promise<void> {
    for (const iterator of this.formControls) {
      const dropdownControlCheck = iterator.formControls.some((el: EmpFormControl) =>
        this.utilityService.compareValues(el.type, 'dropdown')
      );
      if (dropdownControlCheck) {
        const getDropdownControl = iterator.formControls.filter((cntrl: any) => this.utilityService.compareValues(cntrl.type, 'dropdown'));
        for (const cntrl of getDropdownControl) {
          this.masterDropdownList[cntrl.key] = cntrl.master;
        }
      }
    }
  }
  /**
   * This method returns the type of the field
   * @param header json data
   */
  getFieldType(header: any, data: any): string {
    const control = this.formControls.filter((cntrl: Control) => this.utilityService.compareValues(cntrl.controlName, data['keyName']))[0]
      .formControls;
    const type = control.filter((cntrl: EmpFormControl) => this.utilityService.compareValues(cntrl.key, header))[0].type;
    return type;
  }
  /**
   * This method returns the userrole
   */
  setDropdownData(row: any, column: any): string {
    const getColumnControl = this.formControls.filter((cntrl: Control) =>
      this.utilityService.compareValues(cntrl.controlName, row['keyName'])
    )[0].formControls;
    const getDropdownContrlMaster = getColumnControl.filter((el: any) => this.utilityService.compareValues(el.key, column))[0].master;
    const userRole = getDropdownContrlMaster.filter((el: any) => this.utilityService.compareValues(el.id, row[column]))[0].name;
    return userRole;
  }
  /**
   * set formated date.
   */
  setDateFormat(): void {
    for (const control of this.formControls) {
      const dateControlCheck = control.formControls.some((el: EmpFormControl) => this.utilityService.compareValues(el.type, 'datepicker'));
      if (dateControlCheck) {
        const getDateControl = control.formControls.filter((cntrl: any) => this.utilityService.compareValues(cntrl.type, 'datepicker'));
        for (const cntrl of getDateControl) {
          const getRowData = this.masterData.filter((cntl: any) => this.utilityService.compareValues(cntl.keyName, control.controlName))[0];
          const pickDate = new Date(getRowData[cntrl['key']]);
          getRowData[cntrl['key']] = pickDate.getDate() + '/' + (pickDate.getMonth() + 1) + '/' + pickDate.getFullYear();
        }
      }
    }
  }
  /**
   * function call for update/add checklist.
   * @param data checklist details
   */
  async saveButtonClick(data: any): Promise<void> {
    try {
      const getControl = this.formControls.filter((cntrl: Control) =>
        this.utilityService.compareValues(cntrl.controlName, data['keyName'])
      )[0].formControls;
      const fileControlCheck = getControl.some((el: EmpFormControl) => this.utilityService.compareValues(el.type, 'file'));
      if (fileControlCheck) {
        this.updateFileData(data);
      } else {
        this.updateData(data);
      }
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * api call for update file.
   * @param aata data to send
   */
  updateFileData(data: any): void {
    const formData = new FormData();
    formData.append('keyName', data['fileName']);
    formData.append('file', data['file']);
    this.subs.sink = this.masterService
      .postCall(AppConstants.API_URL.uploadFileProductConfig, formData)
      .subscribe((response: CommonStatusResponse) => {
        this.utilityService.onResponsesAlertBar({ status: response.data.status, statusCode: response.data.code, isError: false });
        this.getTableData();
      });
  }

  /**
   * api call for update mastertable.
   * @param masterData master data
   */
  updateData(masterData: any): void {
    this.subs.sink = this.masterService.postCall(AppConstants.API_URL.saveProductConfig, masterData).subscribe(
      (response: CommonStatusResponse) => {
        this.utilityService.onResponsesAlertBar({ status: response.data.status, statusCode: response.data.code, isError: false });
        this.editdisabled = true;
        this.editableRow = 0;
        this.getTableData();
        this.addnewRecord = false;
      },
      (error) => {
        this.logger.error(error);
      }
    );
  }
  /**
   * edit enable for product configuration
   * @param CheckList checkListMapId
   */
  async editEnable(row: any): Promise<void> {
    this.modifyDateData(row);
    const getControl = this.formControls.filter((cntrl: Control) => this.utilityService.compareValues(cntrl.controlName, row['keyName']))[0]
      .formControls;
    const dialogRef = this.dialog.open(EditTableRowComponent, {
      width: '1000px',
      disableClose: true,
      data: { rowData: row, controls: getControl, dataToDisplay: 'form' }
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        this.saveButtonClick(result);
      } else {
        this.cancelButtonClick();
      }
    });
  }
  /**
   * edit enable for modify date if any
   * @param row record data
   */
  modifyDateData(row: any): void {
    const getControl = this.formControls.filter((cntrl: Control) => this.utilityService.compareValues(cntrl.controlName, row['keyName']))[0]
      .formControls;
    const dateControlCheck = getControl.some((el: EmpFormControl) => this.utilityService.compareValues(el.type, 'datepicker'));
    if (dateControlCheck) {
      const getDateControl = this.formControls.filter((cntrl: any) => this.utilityService.compareValues(cntrl.type, 'datepicker'));
      for (const cntrl of getDateControl) {
        const pickDate = new Date(row[cntrl['key']]);
        row[cntrl['key']] = this.utilityService.parse(row[cntrl['key']]);
      }
    }
  }

  /**
   * this method reset the master table
   */
  cancelButtonClick(): void {
    this.getTableData();
  }
  /**
   * sort data
   * @param sort sort
   */
  sortData(sort: Sort): void {
    this.dataSource.data = this.utilityService.sortData(sort, this.dataSource.data);
  }
  /**
   * this method for toggle date picker
   */
  closeOtherDatePicker(datePickerReference: any, logicalName: any): void {
    datePickerReference.toggle();
  }
  /**
   * this method for downloading file
   */
  downloadFile(row: any, column: any): void {
    const getControl = this.formControls.filter((cntrl: Control) => this.utilityService.compareValues(cntrl.controlName, row['keyName']))[0]
      .formControls;
    const fileName = getControl.filter((el: EmpFormControl) => this.utilityService.compareValues(el.key, column))[0].fileName;
    const apiUrl = AppConstants.API_URL.getConfigTableData + row['keyName'] + '&isDownloaded=true';
    this.subs.sink = this.masterService.getData(apiUrl).subscribe((response: FileDownload) => {
      const data = response;
      const element = document.createElement('a');
      element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(JSON.stringify(data)));
      element.setAttribute('download', fileName);
      element.style.display = 'none';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    });
  }
  /**
   * filter table data.
   * @param value filter string
   */
  public doFilter(event: any): any {
    this.dataSource.filter = this.utilityService.doFilter(event.target.value);
  }
}
