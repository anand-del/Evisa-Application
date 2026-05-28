import { Component, OnInit } from '@angular/core';
import { UtilityService } from '@shared-utility/services/utility.service';
import { Sort } from '@angular/material/sort';
import { MasterService } from '@services/master.service';
import { AppConstants } from '@shared-models/constants';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
import { NGXLogger } from 'ngx-logger';

@Component({
  selector: 'app-checklist',
  templateUrl: './checklist.component.html',
  styleUrls: ['./checklist.component.css']
})
export class ChecklistComponent extends UnsubscribeOnDestroyAdapter implements OnInit {
  columnsToDisplay: Array<string> = [];
  tenantBasedStatusList: Array<any> = [];
  tenantStatus: string;
  statusName: string;
  commentMode: boolean;
  checklists: Array<any> = [];
  checkListForm: FormGroup;
  addCheckListForm: FormGroup;
  editdisabled: boolean;
  editableRow: number;
  addnewRecord: boolean;
  dataSource: any = new MatTableDataSource<any>();
  description: any;
  saveAttempt: boolean;
  constructor(
    public utilityService: UtilityService,
    private masterService: MasterService,
    private formBuilder: FormBuilder,
    private logger: NGXLogger
  ) {
    super();
    this.editableRow = 0;
    this.saveAttempt = false;
    this.addnewRecord = false;
    this.editdisabled = true;
  }
  /**
   * Initialize component.
   */
  ngOnInit(): void {
    this.getStatus();
  }
  /**
   * Init check list form
   * @param checkList check list form values
   */
  initCheckListForm(checkList: any): void {
    this.checkListForm = this.formBuilder.group({
      description: [
        checkList.description,
        Validators.compose([
          Validators.pattern(AppConstants.PATTERN.statusUpdateDescription),
          Validators.minLength(1),
          Validators.maxLength(250)
        ])
      ],
      statusId: [this.tenantStatus],
      isActive: [!checkList.isActive ? 0 : 1],
      checklistMapId: [checkList.checkListMapId]
    });
  }
  /**
   * add Init check list form
   * @param checkList check list form values
   */
  initAddCheckListForm(checkList: any): void {
    this.addCheckListForm = this.formBuilder.group({
      description: [
        checkList.description,
        Validators.compose([Validators.pattern(AppConstants.PATTERN.freeTextPattern), Validators.minLength(1), Validators.maxLength(250)])
      ],
      statusId: [this.tenantStatus],
      isActive: [!checkList.isActive ? 0 : 1]
    });
  }
  /**
   * get status by tenent
   */
  getStatus(): void {
    try {
      this.subs.sink = this.masterService.getData(AppConstants.API_URL.statusByTenant).subscribe(
        (data: any) => {
          this.tenantBasedStatusList = data;
          this.tenantStatus = data[0]?.id;
          this.getCheckListByStatus();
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
   * this method change the tenantStatus
   * @param event event
   */
  statusChange(event: any): void {
    const target = event.source.selected._element.nativeElement;
    this.statusName = target.innerText.trim();
    this.commentMode = false;
    this.getCheckListByStatus();
  }
  /**
   * this method loads the checklist by tenant status
   */
  getCheckListByStatus(): void {
    try {
      if (this.tenantStatus) {
        this.commentMode = true;
        const tenantStatus = {
          statusId: this.tenantStatus
        };
        this.subs.sink = this.masterService.getData(AppConstants.API_URL.checklist, tenantStatus).subscribe(
          (data: any) => {
            this.checklists = data.checkList;
            this.dataSource.data = this.checklists;
            this.columnsToDisplay = data.checkListHeader;
            this.dataSource = new MatTableDataSource<any>(this.checklists);
          },
          (error) => {
            this.logger.error(error);
          }
        );
      }
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * function call for update/add checklist.
   * @param checkList checklist details
   */
  saveButtonClick(checkList: any): void {
    this.saveAttempt = true;
    try {
      if (checkList.description) {
        if (this.addnewRecord) {
          this.addnewCheckList(checkList);
        } else {
          this.editCheckList(checkList);
        }
      }
    } catch (error) {
      this.logger.error(error);
    }
  }
  /**
   * api call for add new check list
   * @param checkList check list data
   */
  addnewCheckList(checkList: any): any {
    this.initAddCheckListForm(checkList);

    if (this.addCheckListForm.invalid) {
      return;
    }
    this.subs.sink = this.masterService.postCall(AppConstants.API_URL.checklist, this.addCheckListForm.value).subscribe(
      (response: any) => {
        this.utilityService.toastDisplay('info', response.data);
        const newCheckList = {
          checkListMapId: response.newCheckList.checkListMapId,
          description: response.newCheckList.description,
          id: null,
          isActive: true,
          statusName: null
        };
        this.checklists.shift();
        this.checklists.push(newCheckList);
        this.dataSource.data = this.checklists;
        this.dataSource = new MatTableDataSource<any>(this.checklists);
        this.editdisabled = true;
        this.editableRow = 0;
        this.addnewRecord = false;
      },
      (error) => {
        this.logger.error(error);
      }
    );
    this.saveAttempt = false;
  }
  /**
   * api call for update check list.
   * @param checkList check list data
   */
  editCheckList(checkList: any): any {
    this.initCheckListForm(checkList);
    if (this.checkListForm.invalid) {
      return;
    }
    this.subs.sink = this.masterService.postCall(AppConstants.API_URL.updatechecklist, this.checkListForm.value).subscribe(
      (response: any) => {
        this.utilityService.toastDisplay('info', response);
        this.editdisabled = true;
        this.editableRow = 0;
        this.getCheckListByStatus();
      },
      (error) => {
        this.logger.error(error);
      }
    );
    this.saveAttempt = false;
  }
  /**
   * this method push blank data to checkLists array
   */
  addBlanckCheckList(): void {
    const data = {
      checkListMapId: 0,
      description: null,
      id: [],
      isActive: true,
      statusName: null
    };
    this.checklists.unshift(data);
    this.dataSource.data = this.checklists;
    this.dataSource = new MatTableDataSource<any>(this.checklists);
    this.editdisabled = false;
    this.editableRow = 0;
    this.addnewRecord = true;
  }
  /**
   * edit enable for check list
   * @param CheckList checkListMapId
   */
  editEnable(index): void {
    this.editdisabled = false;
    this.editableRow = index;
  }
  /**
   * cancel and reset the form
   */
  cancelButtonClick(): void {
    this.saveAttempt = false;
    if (this.addnewRecord) {
      this.checklists.shift();
      this.dataSource.data = this.checklists;
      this.dataSource = new MatTableDataSource<any>(this.checklists);
      this.addnewRecord = false;
    } else {
      this.editdisabled = true;
      this.editableRow = 0;
      this.getCheckListByStatus();
    }
  }
  /**
   * sort data
   * @param sort sort
   */
  sortData(sort: Sort): void {
    this.dataSource.data = this.utilityService.sortData(sort, this.dataSource.data);
  }

  /**
   * this method removes the spaces.
   */
  trimDescriptionValue(checkList: any): void {
    checkList.description = checkList.description.replace(/^\s+|\s+$/g, '');
  }
}
