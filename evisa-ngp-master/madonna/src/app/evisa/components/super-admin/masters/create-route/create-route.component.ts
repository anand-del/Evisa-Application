import { Component, OnInit } from '@angular/core';
import { UtilityService } from '@shared-utility/services/utility.service';
import { Sort } from '@angular/material/sort';
import { MasterService } from '@services/master.service';
import { AppConstants } from '@shared-models/constants';
import { FormGroup } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { PermissionFilterService } from '@shared-utility/services/permission-filter.service';
import { MatDialog } from '@angular/material/dialog';
import { EditTableRowComponent } from '@evisa-components/super-admin/masters/editTableRow/editTableRow.component';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
import { EmpFormControl, EmpRoles } from '@shared-models/user-management';
import { MasterData } from '@shared-models/workspace';
import { CommonStatusResponse } from '@shared-models/roles-hierarchy-product-config';
import { NGXLogger } from 'ngx-logger';

@Component({
  selector: 'app-create-route',
  templateUrl: './create-route.component.html'
})
export class CreateRouteComponent extends UnsubscribeOnDestroyAdapter implements OnInit {
  columnsToDisplay: Array<string> = [];
  statusName: string;
  masterData: Array<MasterData> = [];
  masterTableForm: FormGroup;
  addCheckListForm: FormGroup;
  editdisabled: boolean;
  editableRow: number;
  addnewRecord: boolean;
  dataSource: any = new MatTableDataSource<any>();
  saveAttempt: boolean;
  parseError: boolean;
  formControls: Array<EmpFormControl> = [];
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
    this.editdisabled = true;
    this.saveAttempt = false;
    this.addnewRecord = false;
  }
  /**
   * initialise page
   */
  ngOnInit(): void {
    this.getTableData();
  }

  /**
   * This method loads the create route table data
   */
  getTableData(): void {
    this.activeChild = this.utilityService.splitSliceWithoutEnd(this.router.url, '/', 3).join('/');
    this.urlObject = this.permissionService.filterApi(this.activeChild);
    try {
      this.dataSource.data = [];
      this.columnsToDisplay = [];
      this.masterDropdownList = {};
      this.subs.sink = this.masterService.getData(this.urlObject['apiUrl']).subscribe(
        (response: any) => {
          this.masterData = response.data;
          this.formControls = response.controls;
          if (this.masterData && this.formControls.some((el: EmpFormControl) => el.key === 'displayName')) {
            for (const data of this.masterData) {
              data.displayName = JSON.stringify(JSON.parse(data.displayName), null, 2);
            }
          }
          this.dataSource.data = this.masterData;
          this.columnsToDisplay = response.columnsHeader;
          this.columnsToDisplay.push('Action');
          if (
            this.utilityService.compareValues(
              this.utilityService.splitSliceWithoutEnd(this.urlObject['apiUrl'], '/', 2).join('/'),
              'LstRouteConfig'
            )
          ) {
            this.columnsToDisplay.push('addTax');
            this.formControls.push({ autoIncrement: false, key: 'addTax', label: 'addTax', maxLength: '', required: false, type: 'link' });
          }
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
    const dropdownControlCheck = this.formControls.some((el: EmpFormControl) => this.utilityService.compareValues(el.type, 'dropdown'));
    if (dropdownControlCheck) {
      const getDropdownControl = this.formControls.filter((cntrl: EmpFormControl) =>
        this.utilityService.compareValues(cntrl.type, 'dropdown')
      );
      for (const cntrl of getDropdownControl) {
        this.masterDropdownList[cntrl.key] = cntrl.master;
      }
    }
  }
  /**
   * this method returns the field type
   * @param header json data
   */
  getFieldType(header: any): string {
    const type = this.formControls.filter((cntrl: EmpFormControl) => this.utilityService.compareValues(cntrl.key, header))[0].type;
    return type;
  }
  /**
   * this method returns the user role
   */
  setDropdownData(row: any, column: any): string {
    const getDropdownContrlMaster = this.formControls.filter((el: EmpFormControl) => this.utilityService.compareValues(el.key, column))[0]
      .master;
    const userRole = getDropdownContrlMaster.filter((el: MasterData) => el.id == row[column])[0].name; // tslint:disable-line
    return userRole;
  }
  /**
   * set formated date.
   */
  setDateFormat(): void {
    const dateControlCheck = this.formControls.some((el: EmpFormControl) => this.utilityService.compareValues(el.type, 'datepicker'));
    if (dateControlCheck) {
      const getDateControl = this.formControls.filter((cntrl: EmpFormControl) =>
        this.utilityService.compareValues(cntrl.type, 'datepicker')
      );
      for (const cntrl of getDateControl) {
        for (const iterator of this.masterData) {
          const pickDate = new Date(iterator[cntrl['key']]);
          iterator[cntrl['key']] = pickDate.getDate() + '/' + (pickDate.getUTCMonth() + 1) + '/' + pickDate.getUTCFullYear();
        }
      }
    }
  }
  /**
   * function call for update/add route.
   * @param data checklist details
   */
  async saveButtonClick(data: any): Promise<void> {
    try {
      this.insertUpdateData(data);
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * api call for update mastertable.
   * @param masterData master data
   */
  insertUpdateData(masterData: any): void {
    this.subs.sink = this.masterService.postCall(AppConstants.API_URL.inserOrUpdateTableData, masterData).subscribe(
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
   * this method push blank data array to master table.
   */
  async addBlanckCheckList(): Promise<void> {
    const data = {
      id: 0,
      isActive: true
    };
    const dialogRef = this.dialog.open(EditTableRowComponent, {
      width: '1000px',
      disableClose: true,
      data: {
        rowData: data,
        controls: this.formControls,
        master: this.utilityService.splitSliceWithoutEnd(this.urlObject['apiUrl'], '/', 2).join('/'),
        dataToDisplay: 'form'
      }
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
   * edit enable for check list
   * @param CheckList checkListMapId
   */
  async editEnable(rowDetails: any): Promise<void> {
    const row = this.modifyDateData(Object.assign({}, rowDetails));
    const masterName = this.utilityService.splitSliceWithoutEnd(this.urlObject['apiUrl'], '/', 2).join('/');
    const dialogRef = this.dialog.open(EditTableRowComponent, {
      width: '1000px',
      disableClose: true,
      data: {
        rowData: row,
        controls: this.formControls,
        master: masterName,
        dataToDisplay: 'form'
      }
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
   * add tax against routeConfig service
   * @param row row
   */
  async addTax(row: any): Promise<void> {
    this.modifyDateData(row);
    const masterName = this.utilityService.splitSliceWithoutEnd(this.urlObject['apiUrl'], '/', 2).join('/');
    const dialogRef = this.dialog.open(EditTableRowComponent, {
      width: '1000px',
      disableClose: true,
      data: {
        rowData: row,
        controls: null,
        master: 'LstRouteConfigTax',
        dataToDisplay: 'table'
      }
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
  modifyDateData(row: any): any {
    const dateControlCheck = this.formControls.some((el: EmpFormControl) => this.utilityService.compareValues(el.type, 'datepicker'));
    if (dateControlCheck) {
      const getDateControl = this.formControls.filter((cntrl: EmpFormControl) =>
        this.utilityService.compareValues(cntrl.type, 'datepicker')
      );
      for (const cntrl of getDateControl) {
        const pickDate = new Date(row[cntrl['key']]);
        row[cntrl['key']] = this.utilityService.parse(row[cntrl['key']]);
      }
    }
    return row;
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
   * filter table data.
   * @param value filter string
   */
  public doFilter(event: any): any {
    this.dataSource.filter = this.utilityService.doFilter(event.target.value);
  }
}
