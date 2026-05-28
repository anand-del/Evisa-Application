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
import { EmployeeHierarchyComponent } from '@evisa-components/super-admin/masters/employee-hierarchy/employee-hierarchy.component';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
import { EmpFormControl, EmpRoleHierarchy, EmpRoles, EmpRoleStatus } from '@shared-models/user-management';
import { MasterData } from '@shared-models/workspace';
import { NGXLogger } from 'ngx-logger';

@Component({
  selector: 'app-user-management',
  templateUrl: './user-management.component.html'
})
export class UserManagementComponent extends UnsubscribeOnDestroyAdapter implements OnInit {
  columnsToDisplay: Array<string> = [];
  masterTableList: Array<any> = [];
  selectedMaster: string;
  statusName: string;
  masterData: Array<MasterData> = [];
  masterTableForm: FormGroup;
  addCheckListForm: FormGroup;
  editdisabled: boolean;
  editableRow: number;
  addnewRecord: boolean;
  dataSource = new MatTableDataSource<any>();
  saveAttempt: boolean;
  parseError: boolean;
  formControls: Array<EmpFormControl> = [];
  masterDropdownList: object = {};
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
    this.addnewRecord = false;
    this.saveAttempt = false;
  }
  /**
   * initialise component
   */
  ngOnInit(): void {
    this.getTableData();
  }

  /**
   * This method loads the create role page table data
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
          if (this.utilityService.compareValues(this.urlObject['apiUrl'], 'employees')) {
            this.formControls.push({
              key: 'password',
              label: 'password',
              required: false,
              maxLength: 128,
              autoIncrement: false,
              type: 'password'
            });
          }
          if (this.masterData && this.formControls.some((el: EmpFormControl) => this.utilityService.compareValues(el.key, 'displayName'))) {
            for (const data of this.masterData) {
              data.displayName = JSON.stringify(JSON.parse(data.displayName), null, 2);
            }
          }
          this.dataSource.data = this.masterData;
          this.columnsToDisplay = response.columnsHeader;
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
    const dropdownControlCheck = this.formControls.some((el: EmpFormControl) => this.utilityService.compareValues(el.type, 'dropdown'));
    if (dropdownControlCheck) {
      const getDropdownControl = this.formControls.filter((cntrl: any) => this.utilityService.compareValues(cntrl.type, 'dropdown'));
      for (const cntrl of getDropdownControl) {
        this.masterDropdownList[cntrl.key] = cntrl.master;
      }
    }
  }
  /**
   * This method returns the type of field
   * @param header data
   */
  getFieldType(header: any): string {
    const type = this.formControls.filter((cntrl: EmpFormControl) => this.utilityService.compareValues(cntrl.key, header))[0].type;
    return type;
  }
  /**
   * This method returns username
   */
  setDropdownData(row: any, column: any): void {
    const getDropdownContrlMaster = this.formControls.filter((el: EmpFormControl) => this.utilityService.compareValues(el.key, column))[0]
      .master;
    const userRole = getDropdownContrlMaster.filter((el: MasterData) => this.utilityService.compareValues(el.id, row[column]))[0].name;
    return userRole;
  }
  /**
   * set formated date.
   */
  setDateFormat(): void {
    const dateControlCheck = this.formControls.some((el: EmpFormControl) => this.utilityService.compareValues(el.type, 'datepicker'));
    if (dateControlCheck) {
      const getDateControl = this.formControls.filter((cntrl: any) => this.utilityService.compareValues(cntrl.type, 'datepicker'));
      for (const cntrl of getDateControl) {
        for (const iterator of this.masterData) {
          const pickDate = new Date(iterator[cntrl['key']]);
          iterator[cntrl['key']] = pickDate.getDate() + '/' + (pickDate.getMonth() + 1) + '/' + pickDate.getFullYear();
        }
      }
    }
  }
  /**
   * function call for update/add user.
   * @param data user details
   */
  async saveButtonClick(data: any): Promise<void> {
    try {
      const fileControlCheck = this.formControls.some((el: EmpFormControl) => this.utilityService.compareValues(el.type, 'file'));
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
    formData.append('file', data['file']);
    formData.append('keyName', data['fileName']);
    this.subs.sink = this.masterService.postCall(AppConstants.API_URL.uploadFileProductConfig, formData).subscribe((response: any) => {
      this.utilityService.onResponsesAlertBar({ status: response.data.status, statusCode: response.data.code, isError: false });
      this.getTableData();
    });
  }

  /**
   * api call for update mastertable.
   * @param masterData master data
   */
  updateData(masterData: MasterData): void {
    this.subs.sink = this.masterService.postCall(this.urlObject['apiUrl'], masterData).subscribe(
      (response: any) => {
        this.utilityService.onResponsesAlertBar({ status: response.data.status, statusCode: response.data.code, isError: false });
        this.getTableData();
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
      password: null
    };
    const dialogRef = this.dialog.open(EditTableRowComponent, {
      width: '1000px',
      disableClose: true,
      data: {
        rowData: data,
        controls: this.formControls.filter((cntrl: EmpFormControl) => !this.utilityService.compareValues(cntrl.key, 'empId')),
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
  async editEnable(row: MasterData): Promise<void> {
    this.modifyDateData(row);
    row['password'] = null;
    const dialogRef = this.dialog.open(EditTableRowComponent, {
      width: '1000px',
      disableClose: true,
      data: { rowData: row, controls: this.formControls, dataToDisplay: 'form' }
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
  modifyDateData(row: MasterData): void {
    const dateControlCheck = this.formControls.some((el: EmpFormControl) => this.utilityService.compareValues(el.type, 'datepicker'));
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
   * This method handles role assign
   */
  assign(row: MasterData): void {
    this.subs.sink = this.masterService
      .getData(AppConstants.API_URL.getEmployeeRolesHierarchy + row.id)
      .subscribe((response: EmpRoleHierarchy) => {
        const dialogRef = this.dialog.open(EmployeeHierarchyComponent, {
          width: '320px',
          minHeight: '320px',
          maxHeight: '500px',
          disableClose: true,
          data: { rowData: response.permissions, type: 'role' }
        });
        dialogRef.afterClosed().subscribe((result: any) => {
          if (result) {
            this.masterService
              .postCall(AppConstants.API_URL.getEmployeeRolesHierarchy + row.id, {
                applicationHierarchyIDs: result
              })
              .subscribe((resp: any) => {
                this.utilityService.onResponsesAlertBar({ status: resp.data.status, statusCode: resp.data.code, isError: false });
              });
          }
        });
      });
  }
  /**
   * This method will open a pop-up to assign status
   */
  assignStatus(row: MasterData): void {
    this.subs.sink = this.masterService
      .getData(AppConstants.API_URL.getEmployeeRoles + row.id + AppConstants.API_URL.getStatus)
      .subscribe((response: EmpRoleStatus) => {
        const dialogRef = this.dialog.open(EmployeeHierarchyComponent, {
          width: '320px',
          minHeight: '320px',
          maxHeight: '500px',
          disableClose: true,
          data: { rowData: response, type: 'status' }
        });
        dialogRef.afterClosed().subscribe((result: any) => {
          if (result) {
            this.masterService
              .postCall(AppConstants.API_URL.getEmployeeRoles + row.id + AppConstants.API_URL.getStatus, {
                statusMappings: result
              })
              .subscribe((resp: any) => {
                this.utilityService.onResponsesAlertBar({ status: resp.data.status, statusCode: resp.data.code, isError: false });
              });
          }
        });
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
