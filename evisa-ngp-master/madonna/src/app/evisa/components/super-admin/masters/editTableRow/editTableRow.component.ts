import { Component, OnInit, Inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MasterService } from '@services/master.service';
import { UtilityService } from '@shared-utility/services/utility.service';
import { MatTableDataSource } from '@angular/material/table';
import { AppConstants } from '@shared-models/constants';
import { Sort } from '@angular/material/sort';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
import { CommonStatusResponse } from '@shared-models/roles-hierarchy-product-config';
import { EmpFormControl } from '@shared-models/user-management';
import { MasterData } from '@shared-models/workspace';
import { NGXLogger } from 'ngx-logger';

@Component({
  selector: 'app-edit-table-row',
  templateUrl: './editTableRow.component.html'
})
export class EditTableRowComponent extends UnsubscribeOnDestroyAdapter implements OnInit {
  row: MasterData;
  formControls: Array<EmpFormControl> = [];
  masterDropdownList: any = {};
  parseError: boolean;
  saveAttempt: boolean;
  selectedMaster: string;
  masterTableForm: FormGroup;
  loadingComplete: boolean;
  dataToDisplay: string;
  dataSource: any = new MatTableDataSource<any>();
  columnsToDisplay: Array<string> = [];
  masterData: Array<any> = [];
  constants = AppConstants;
  passwordToogle: boolean;
  routeConfigId: any;
  operation: string;
  constructor(
    public dialogRef: MatDialogRef<EditTableRowComponent>,
    @Inject(MAT_DIALOG_DATA) public data,
    public utilityService: UtilityService,
    private masterService: MasterService,
    private logger: NGXLogger
  ) {
    super();
    this.row = data.rowData;
    this.formControls = data.controls;
    this.selectedMaster = data.master;
    this.dataToDisplay = data.dataToDisplay;
    this.saveAttempt = false;
    this.passwordToogle = true;
  }
  /**
   * initialize the component
   */
  ngOnInit(): void {
    this.loadingComplete = false;
    if (this.utilityService.compareValues(this.selectedMaster, 'LstRouteConfig')) {
      this.formControls = this.formControls.filter((cntrl: any) => !this.utilityService.compareValues(cntrl.key, 'addTax'));
    }
    if (this.utilityService.compareValues(this.dataToDisplay, 'form')) {
      this.initMasterForm(this.row);
      this.getDropdownList();
    }
    if (this.utilityService.compareValues(this.dataToDisplay, 'table')) {
      this.routeConfigId = this.row.id;
      this.getServiceMasterData();
    }
  }
  /**
   * method for close dialog
   */
  onNoClick(): void {
    this.dialogRef.close();
  }
  /**
   * Method for save
   * @param row data
   */
  saveButtonClick(): void {
    this.saveAttempt = true;
    this.manipulateData();
    if (this.masterTableForm.valid) {
      this.saveAttempt = false;
      if (this.selectedMaster !== 'LstRouteConfigTax') {
        this.dialogRef.close(this.masterTableForm.getRawValue());
      } else {
        this.insertUpdateData(this.masterTableForm.getRawValue());
      }
    }
  }
  /**
   * Method for manipulating the saved data
   * @param row data
   */
  manipulateData(): void {
    for (const field of this.formControls) {
      const modifiedValue = this.utilityService.compareValues(field.type, 'toggle')
        ? !this.masterTableForm.get(field.key).value
          ? 0
          : 1
        : this.masterTableForm.get(field.key)?.value;
      this.masterTableForm.get(field.key)?.setValue(modifiedValue);
      this.onChange(field.key, this.utilityService.compareValues(field.type, 'textarea') ? true : false);
    }
  }

  /**
   * Init check list form
   * @param checkList check list form values
   */
  async initMasterForm(masterData?: any): Promise<void> {
    this.masterTableForm = await this.toFormGroup(this.formControls, masterData);
    if (this.selectedMaster) {
      const control: FormControl = new FormControl();
      control.setValue(this.selectedMaster);
      this.masterTableForm.addControl('masterName', control);
      if (this.utilityService.compareValues(this.selectedMaster, 'LstRouteConfigTax')) {
        const routeConfigId: FormControl = new FormControl();
        routeConfigId.setValue(this.routeConfigId);
        this.masterTableForm.addControl('routeConfigId', routeConfigId);
      }
    }
  }
  /**
   * Create form group
   * @param controls controls of fields
   */
  async toFormGroup(controls: Array<any> = [], data?: any): Promise<any> {
    const group: FormGroup = new FormGroup({});
    for (const field of controls) {
      const validatorsList: Array<any> = (await this.getValidatorsList(field)) || [];
      const controlDefaultValue = field.autoincrement && this.utilityService.compareValues(data[field.key], 0) ? null : data[field.key];
      const control: FormControl = new FormControl(controlDefaultValue, validatorsList);
      if (!!field.autoIncrement) {
        control.disable({ onlySelf: true });
      }
      group.addControl(field.key, control);
    }
    this.loadingComplete = true;
    return group;
  }
  /**
   * Create validation list
   * @param fieldObj field
   */
  private getValidatorsList(fieldObj: any): any {
    const validations = [];
    const regex = this.regexCheck(fieldObj);
    const mandatory = this.mandatoryCheck(fieldObj);
    const minLength = this.minLengthCheck(fieldObj);
    const maxLength = this.maxLengthCheck(fieldObj);
    validations.push(...regex, ...mandatory, ...minLength, ...maxLength);
    return validations.length > 1 ? Validators.compose(validations) : validations;
  }
  /**
   * Check for regex validation
   * @param fieldObj field
   */
  private regexCheck(field: object): Array<any> {
    const validations = [];
    if (!field || !field['regex']) {
      return validations;
    }
    const regex: RegExp = field['regex'].regex ? field['regex'] : undefined;
    if (regex) {
      validations.push(Validators.pattern(regex));
    }
    return validations;
  }
  /**
   * Check for mandatory validation
   * @param fieldObj field
   */
  private mandatoryCheck(field: object): Array<any> {
    const validations = [];
    if (!field || !field['required']) {
      return validations;
    }
    if (field['required']) {
      validations.push(Validators.required);
    }
    return validations;
  }
  /**
   * Check for minLength validation
   * @param fieldObj field
   */
  private minLengthCheck(field: object): Array<any> {
    const validations = [];
    if (!field || !field['minLength']) {
      return validations;
    }
    if (field['minLength'] && field['minLength'] >= 0) {
      validations.push(Validators.minLength(field['minLength']));
    }
    return validations;
  }
  /**
   * Check for maxLength validation
   * @param fieldObj field
   */
  private maxLengthCheck(field: object): Array<any> {
    const validations = [];
    if (!field || !field['maxLength']) {
      return validations;
    }
    if (field['maxLength'] && field['maxLength'] > 0) {
      validations.push(Validators.maxLength(field['maxLength']));
    }
    return validations;
  }

  /**
   * Check for required validation
   * @param fieldObj field
   */
  isRequired(field: any): boolean {
    const control = this.formControls.filter((cntrl: any) => this.utilityService.compareValues(cntrl.key, field))[0];
    return control.required;
  }
  /**
   * get master data for dropdown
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
   * set formated json.
   * @param data json data
   */
  validateAndFormatJson(data: any): any {
    try {
      const displayName = JSON.parse(data);
      this.parseError = false;
      return JSON.stringify(displayName, null, 2);
    } catch (error) {
      this.parseError = true;
      return data;
    }
  }

  /**
   * this method for manipulation for input
   */
  addSlash(event: any): void {
    const numChars = event.target.value.length;
    // Don't consider backspace
    if (event.keyCode !== 8) {
      if (numChars === 2 || numChars === 5) {
        event.target.value += '/';
      }
    }
  }
  /**
   * this method for manipulation for input
   */
  onChange(fieldName: string, validateAndFormatJson?: any): void {
    if (this.masterTableForm.get(fieldName).value && validateAndFormatJson) {
      this.masterTableForm.get(fieldName).setValue(this.utilityService.trimValue(this.masterTableForm.get(fieldName).value));
      const value = this.validateAndFormatJson(this.masterTableForm.get(fieldName).value);
      this.masterTableForm.get(fieldName).setValue(value);
      if (this.parseError) {
        this.masterTableForm.get(fieldName).setErrors({ invalidJson: true });
      }
    }
  }
  /**
   * this method for comparing dropdown values
   */
  compareFunction(option: any, val: any): any {
    return option == val; // tslint:disable-line
  }
  /**
   * this method for uploading a file
   */
  fileInputChange(loadedEvent: any, key: any, keyName: string): void {
    const fileToLoad = loadedEvent.target.files[0];
    const control: FormControl = new FormControl();
    control.setValue(fileToLoad);
    this.masterTableForm.addControl('file', control);
    const keyNamecontrol: FormControl = new FormControl();
    keyNamecontrol.setValue(keyName);
    this.masterTableForm.addControl('fileName', keyNamecontrol);
  }
  /**
   * this method for uploading a file
   */
  fileInputClick(key: string): void {
    document.getElementById(key + '-fileInput').click();
  }
  /**
   * this method reset the master table
   */
  cancelButtonClick(): void {
    if (this.selectedMaster !== 'LstRouteConfigTax') {
      this.dialogRef.close();
    } else {
      this.dataToDisplay = 'table';
      this.getServiceMasterData();
    }
  }
  /**
   * get table data
   */
  getServiceMasterData(): void {
    try {
      this.dataSource.data = [];
      this.columnsToDisplay = [];
      this.masterDropdownList = {};
      const apiUrl = this.constants.API_URL.getTableData + this.selectedMaster;
      this.subs.sink = this.masterService.getData(apiUrl).subscribe(
        (response: any) => {
          this.masterData = response.data;
          this.masterData = this.masterData.filter((data: any) => data.routeConfigId === this.routeConfigId);
          this.formControls = response.controls;
          this.formControls = this.formControls.filter((el: any) => el.key !== 'routeConfigId');
          if (this.masterData && this.formControls.some((el: any) => el.key === 'displayName')) {
            for (const data of this.masterData) {
              data.displayName = JSON.stringify(JSON.parse(data.displayName), null, 2);
            }
          }
          this.dataSource.data = this.masterData;
          this.columnsToDisplay = response.columnsHeader;
          this.columnsToDisplay = this.columnsToDisplay.filter((item: any) => item !== 'routeConfigId');
          this.columnsToDisplay.push('Action');
          this.dataSource = new MatTableDataSource<any>(this.masterData);
          //  this.setDateFormat();
          this.getDropdownList();
        },
        (error) => {
          this.logger.error(error);
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
    this.loadingComplete = true;
  }
  /**
   * return field type
   * @param header - column
   */
  getFieldType(header: any): string {
    const type = this.formControls.filter((cntrl: EmpFormControl) => this.utilityService.compareValues(cntrl.key, header))[0].type;
    return type;
  }
  /**
   * It open blank form for add new record
   */
  addBlanckCheckList(): void {
    const data = {
      id: 0,
      isActive: true
    };
    this.row = data;
    this.dataToDisplay = 'form';
    this.initMasterForm(this.row);
    this.operation = 'insert';
    this.getDropdownList();
  }
  /**
   * Enables the user to edit a table data
   * @param row - row
   */
  editEnable(row: any): void {
    this.row = row;
    this.dataToDisplay = 'form';
    this.initMasterForm(this.row);
    this.operation = 'update';
    this.getDropdownList();
  }
  /**
   * Insert update operation
   * @param masterData - data
   */
  insertUpdateData(masterData: any): void {
    masterData.operation = this.operation;
    this.subs.sink = this.masterService.postCall(AppConstants.API_URL.inserOrUpdateTableData, masterData).subscribe(
      (response: CommonStatusResponse) => {
        this.utilityService.onResponsesAlertBar({ status: response.data.status, statusCode: response.data.code, isError: false });
        this.getServiceMasterData();
        this.dataToDisplay = 'table';
      },
      (error) => {
        this.logger.error(error);
      }
    );
  }
  /**
   * this method returns user role
   * @param row - row
   * @param column - column
   */
  setDropdownData(row: any, column: any): string {
    const getDropdownContrlMaster = this.formControls.filter((el: any) => this.utilityService.compareValues(el.key, column))[0].master;
    const userRole = getDropdownContrlMaster.filter((el: any) => el.id == row[column])[0].name; // tslint:disable-line
    return userRole;
  }
  /**
   * sort data
   * @param sort sort
   */
  sortData(sort: Sort): void {
    this.dataSource.data = this.utilityService.sortData(sort, this.dataSource.data);
  }
  /**
   * filter table data.
   * @param value filter string
   */
  public doFilter(event: any): any {
    this.dataSource.filter = this.utilityService.doFilter(event.target.value);
  }
}
