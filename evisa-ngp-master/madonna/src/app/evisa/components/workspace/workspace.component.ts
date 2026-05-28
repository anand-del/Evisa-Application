import { Component, OnInit } from '@angular/core';
import { SelectionModel } from '@angular/cdk/collections';
import { Router } from '@angular/router';
import {
  AdvanceSearch,
  ApplicationStatus,
  ApplnStatusDataCount,
  AppraisersList,
  MasterData,
  ResidencyCountriesList,
  VisaDetails,
  WorkspaceList
} from '@shared-models/workspace';
import { UserDetails, Permission } from '@shared-models/userToken';
import { DatashareService } from '@services/datashare.service';
import { UtilityService } from '@shared-utility/services/utility.service';
import { AppConstants } from '@shared-models/constants';
import { MasterService } from '@services/master.service';
import { Sort } from '@angular/material/sort';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { PermissionFilterService } from '@shared-utility/services/permission-filter.service';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
import { ProductConfigs } from '@shared-models/common';
import { NGXLogger } from 'ngx-logger';
import ConstantData from '@shared-json/constants.json';


@Component({
  selector: 'app-workspace',
  templateUrl: './workspace.component.html'
})
export class WorkspaceComponent extends UnsubscribeOnDestroyAdapter implements OnInit {
  selection: any = new SelectionModel<WorkspaceList>(true, []);
  dataSource: Array<any> = [];
  columnsToDisplay: Array<string> = [];
  applicationStatusList: Array<ApplicationStatus> = [];
  userDetails: UserDetails;
  permissions: Array<Permission>;
  summaryResponse: Array<WorkspaceList> = [];
  showApplicationDetails: boolean;
  currentApplication: VisaDetails;
  currentStatus: ApplicationStatus;
  appraisalList: Array<AppraisersList> = [];
  empRoleList: Array<MasterData> = [];
  visaOrderDataArrayToBeAssign: Array<string> = [];
  constant = AppConstants;
  totalSelectedAppllication: number;
  httpReq: boolean;
  orginalSummaryData: Array<object> = [];
  arrayOfApplicationsToBeAssigned: Array<string> = [];
  filterLimit: Array<any> = AppConstants.filterLimit;
  customFilter: FormGroup;
  lastFetchedRecords: number;
  assignForm: FormGroup;
  searchFieldsList: Array<any> = [];
  searchForm: FormGroup;
  allocateslotform: FormGroup;
  applicationCall: boolean;
  advanceSearchEnable: boolean;
  nationality: Array<ResidencyCountriesList> = [];
  visaType: Array<MasterData> = [];
  visaGroup: Array<MasterData> = [];
  visaCategory: Array<MasterData> = [];
  statusList: Array<MasterData> = [];
  advanceSearchAttempt: boolean;
  currentStatusPermissions: Array<ProductConfigs> = [];
  filteredCount: number;
  filteredAppraisalList: Array<AppraisersList> = [];
  adminAllocateSlot: boolean;
  dateValue: any;
  isVisaExpress: Array<MasterData> = [];
  tenent: boolean = false
  brazilTenent:boolean = false
  constructor(
    private router: Router,
    private dataShareService: DatashareService,
    public utilityService: UtilityService,
    private masterService: MasterService,
    private formBuilder: FormBuilder,
    private permissionService: PermissionFilterService,
    private logger: NGXLogger
  ) {
    super();
    this.adminAllocateSlot = false;
    this.advanceSearchEnable = false;
    this.advanceSearchAttempt = false;
    this.showApplicationDetails = false;
    this.httpReq = false;
    this.filteredCount = 0;
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.applicationCall = false;
    const urlObject = this.permissionService.filterApi(this.utilityService.splitSliceWithoutEnd(this.router.url, '/', 3).join('/'));
    this.searchFieldsList = urlObject['filter'];
    this.initAssignForm();
    this.initCustomFilterForm();
    this.initSearchForm();

    this.loadNationality();
    this.loadVisaType();
    this.loadVisaCategory();
    this.loadStatus();
    this.loadVisaExpress();
    this.subs.sink = this.dataShareService.worspaceList.subscribe((val) => {
      if (this.utilityService.compareValues(val, true)) {
        this.resetData();
        if (this.advanceSearchEnable) {
          this.advanceSearch(AppConstants.functionKeys[0]);
        } else {
          this.getStatusCount(AppConstants.functionKeys[0]);
        }
      }
    });
    this.userDetails = JSON.parse(this.utilityService.getStorageData(AppConstants.sessionStorageKeys.userDetails));
    this.permissions = JSON.parse(this.utilityService.getStorageData(AppConstants.localStorageKeys.permissions));
    this.showStatus();
    this.searchApplication();

    this.getEmpoyeeRole();
    if (localStorage.getItem('mission') ===  ConstantData.mission.NER) {
      this.tenent = true;
    }
    else if(localStorage.getItem('mission') === ConstantData.mission.BRA){
      this.brazilTenent = true;
    }
  }
  /**
   * This method create a instance of assignForm formgroup
   */
  initAssignForm(): void {
    this.assignForm = this.formBuilder.group({
      appraiseeId: [null],
      applicantGroupIds: [null],
      applicationAlphIds: [null],
      operation: [null]
    });
    this.subs.sink = this.assignForm.controls['appraiseeId'].valueChanges.subscribe((value: string) => {
      this.setReassignOrderObject(value);
    });
  }

  /**
   * This method initialize custom filter form
   */
  initCustomFilterForm(): void {
    const fromDate = this.dataShareService.threeMonthBackDate;
    const toDate = this.dataShareService.currentMonthDate;
    const currentdate = fromDate + ' - ' + toDate;
    this.customFilter = this.formBuilder.group({
      dateShared: [currentdate],
      fromDate: [fromDate],
      toDate: [toDate],
      pageCount: [AppConstants.filterLimit[0].value],
      workspaceTab: [null],
      pageNumber: [null],
      filterOne: [''],
      filterTwo: [''],
      filterThree: [''],
      filterFour: [''],
      filterFive: ['']
    });

    this.subs.sink = this.customFilter.controls['dateShared'].valueChanges.subscribe((value: string) => {
      this.customFilter.get('fromDate').setValue(value.substring(value.indexOf(' - '), 0));
      this.customFilter.get('toDate').setValue(value.split(' - ').pop());
      const today = new Date();
      if (
        today < this.utilityService.reverseDate(this.customFilter.value['fromDate']) ||
        today < this.utilityService.reverseDate(this.customFilter.value['toDate'])
      ) {
        this.utilityService.translationService('boCommonSections.messages.errorMessages.message9', 'error');
        return;
      }
      this.dataSource = [];
      this.changeCustomFilter();
    });
    this.subs.sink = this.customFilter.controls['filterOne'].valueChanges.subscribe((value: string) => {
      this.dataSource = [];
      this.changeCustomFilter();
    });
    this.subs.sink = this.customFilter.controls['filterTwo'].valueChanges.subscribe((value: string) => {
      this.dataSource = [];
      this.changeCustomFilter();
    });
    this.subs.sink = this.customFilter.controls['filterThree'].valueChanges.subscribe((value: string) => {
      this.dataSource = [];
      this.changeCustomFilter();
    });
    this.subs.sink = this.customFilter.controls['filterFour'].valueChanges.subscribe((value: string) => {
      this.dataSource = [];
      this.changeCustomFilter();
    });
    this.subs.sink = this.customFilter.controls['filterFive'].valueChanges.subscribe((value: string) => {
      this.dataSource = [];
      this.changeCustomFilter();
    });
  }

  /**
   * This method init search form
   */
  initSearchForm(): void {
    const selectAll = [];
    for (const field of this.searchFieldsList) {
      selectAll.push(field.formControlName);
    }
    this.searchForm = this.formBuilder.group({
      searchValue: [null, Validators.pattern(AppConstants.PATTERN.searchApplications)],
      searchFields: [selectAll],
      webRefNo: [null],
      passportNumber: [null],
      inwardNumber: [null],
      firstName: [null],
      lastName: [null],
      mobileNumber: [null],
      emailId: [null],
      pageNumber: [AppConstants.DEFAULT_PAGE_NO],
      pageCount: [AppConstants.filterLimit[0].value]
    });
  }
  /**
   * This method will show status on top based on permissions
   */
  showStatus(): void {
    for (const perm of this.permissions) {
      if (this.router.url.includes(perm.routeUrl)) {
        this.applicationStatusList = perm.child;
      }
    }
  }
  /**
   * this method call the api for Advance search
   */
  advanceSearch(key?: string): void {
    if (this.utilityService.compareValues(this.searchForm.get('searchValue').status, 'VALID')) {
      try {
        this.advanceSearchEnable = true;
        this.lastFetchedRecords = 0;
        if (this.utilityService.compareValues(key, AppConstants.functionKeys[2])) {
          this.dataSource = [];
          this.advanceSearchAttempt = true;
          this.searchForm.get('webRefNo').setValue(null);
          this.searchForm.get('webRefNo').updateValueAndValidity();
          this.searchForm.get('inwardNumber').setValue(null);
          this.searchForm.get('inwardNumber').updateValueAndValidity();
          this.searchForm.get('passportNumber').setValue(null);
          this.searchForm.get('passportNumber').updateValueAndValidity();
          this.searchForm.get('firstName').setValue(null);
          this.searchForm.get('firstName').updateValueAndValidity();
          this.searchForm.get('lastName').setValue(null);
          this.searchForm.get('lastName').updateValueAndValidity();
          this.searchForm.get('mobileNumber').setValue(null);
          this.searchForm.get('mobileNumber').updateValueAndValidity();
          this.searchForm.get('emailId').setValue(null);
          this.searchForm.get('emailId').updateValueAndValidity();
          this.searchForm.get('pageNumber').setValue(AppConstants.DEFAULT_PAGE_NO);
          this.searchForm.get('pageNumber').updateValueAndValidity();
          this.searchForm.get('pageCount').setValue(AppConstants.filterLimit[0].value);
          this.searchForm.get('pageCount').updateValueAndValidity();
        }

        if (!this.utilityService.compareValues(key, AppConstants.functionKeys[0])) {
          for (const field of this.searchForm.value.searchFields) {
            this.searchForm.get(field).setValue(this.searchForm.value.searchValue);
          }
        }
        if (this.searchForm.value.searchValue) {
          const dataToSend = {
            emailId: this.searchForm.value.emailId,
            firstName: this.searchForm.value.firstName,
            inwardNumber: this.searchForm.value.inwardNumber,
            lastName: this.searchForm.value.lastName,
            mobileNumber: this.searchForm.value.mobileNumber,
            pageCount: this.searchForm.value.pageCount,
            pageNumber: this.searchForm.value.pageNumber,
            passportNumber: this.searchForm.value.passportNumber,
            webRefNo: this.searchForm.value.webRefNo
          };
          this.subs.sink = this.masterService.postCall(AppConstants.API_URL.advanceSearch, dataToSend).subscribe(
            (data: AdvanceSearch) => {
              this.advanceSearchAttempt = false;
              this.columnsToDisplay = data.header;
              this.lastFetchedRecords = data.applicationSummary.length;
              this.dataSource = this.utilityService.compareValues(this.searchForm.value.pageNumber, 1)
                ? data.applicationSummary
                : this.dataSource.concat(data.applicationSummary);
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
  }

  /**
   * This method will set the global/customized filters value for performing search in workspace component
   */
  searchApplication(): void {
    this.setCustomFilter();
    this.resetData();
    this.getStatusCount(AppConstants.functionKeys[1]);
  }

  /**
   * this method set the custom filter
   */
  setCustomFilter(): void {
    this.advanceSearchEnable = false;
    this.applicationCall = false;
    this.customFilter.get('pageNumber').setValue(AppConstants.DEFAULT_PAGE_NO);
    const dateShared = this.customFilter.get('dateShared').value;
    this.customFilter.get('fromDate').setValue(dateShared.substring(dateShared.indexOf(' - '), 0));
    this.customFilter.get('toDate').setValue(dateShared.split(' - ').pop());
  }

  /**
   * this method sets the  filter and get the application list from api
   */
  changeCustomFilter(): void {
    this.setCustomFilter();
    this.getFilteredCount();
    this.getApplicationsList();
  }

  /**
   * this method call api for get total count of filtered records.
   */
  getFilteredCount(): void {
    try {
      const dataToSend = {
        fromDate: this.utilityService.ifFormatedDate(this.customFilter.value['fromDate'])
          ? this.customFilter.value['fromDate']
          : this.customFilter.value['fromDate'].split('-').reverse().join('-'),
        toDate: this.utilityService.ifFormatedDate(this.customFilter.value['toDate'])
          ? this.customFilter.value['toDate']
          : this.customFilter.value['toDate'].split('-').reverse().join('-'),
        tab: this.currentStatus.name.toLocaleLowerCase(),
        filterOne: this.customFilter.value.filterOne,
        filterTwo: this.customFilter.value.filterTwo,
        filterThree: this.customFilter.value.filterThree,
        filterFour: this.customFilter.value.filterFour,
        filterFive: this.customFilter.value.filterFive
      };
      this.subs.sink = this.masterService.getData(AppConstants.API_URL.workspaceFilter, dataToSend).subscribe(
        (response: any) => {
          this.filteredCount = response.count;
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
   * This method reset the filter
   */
  resetFilter(): void {
    this.advanceSearchEnable = false;
    this.initCustomFilterForm();
    this.initSearchForm();
    this.resetData();
    this.getStatusCount(AppConstants.functionKeys[1]);
  }

  /**
   * This method will fetch all the applications status count associated with logged in user
   */
  getStatusCount(isOnLoad?: string): void {
    try {
      this.subs.sink = this.masterService.getData(AppConstants.API_URL.workspaceStatus).subscribe(
        (data: Array<ApplnStatusDataCount>) => {
          if (data && data.length !== 0) {
            for (const status of this.applicationStatusList) {
              status.dataCount = 0;
              for (const element of data) {
                if (this.utilityService.compareValues(status?.name, element?.name)) {
                  status.dataCount = element.dataCount;
                }
              }
            }
            const filterdeStatuslist = this.applicationStatusList.filter((status: ProductConfigs) => status.dataCount > 0);
            this.currentStatus = this.utilityService.compareValues(isOnLoad, AppConstants.functionKeys[0])
              ? this.currentStatus
              : filterdeStatuslist[0];
            this.currentStatusPermissions = this.applicationStatusList.filter(
              (status: ProductConfigs) => status.name === this.currentStatus.name
            );
            this.getFilteredCount();
            this.getApplicationsList();
          } else {
            this.currentStatusPermissions.push(this.applicationStatusList[0]);
            for (const status of this.applicationStatusList) {
              status.dataCount = 0;
            }
          }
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
   * Toggle between status and show list based on status selected
   * @param status - selected application status
   */
  selectStatus(status: ApplicationStatus): void {
    this.selection.clear();
    this.currentStatusPermissions = this.applicationStatusList.filter(
      (currentStatus: ProductConfigs) => currentStatus.name === status.name
    );
    this.initSearchForm();
    this.advanceSearchEnable = false;
    this.applicationCall = false;
    this.dataSource = [];
    this.resetData();
    this.currentStatus = status;
    this.getStatusCount(AppConstants.functionKeys[0]);
  }

  /**
   * Admin
   */
  adminAllocateSlotAdd() {
    // this.adminAllocateSlot = true;
    this.router.navigate([this.getNextRoute + '/' + 'allocate-slot']);
  }

  get getNextRoute(): string {
    return (
      '/' +
      this.utilityService.getStorageData(AppConstants.sessionStorageKeys.mission) +
      '/' +
      this.utilityService.getStorageData(AppConstants.sessionStorageKeys.languageCode)
    );
  }

  /**
   * Function to show hide the condition and coments
   * @returns boolean
   */
  isAdjudicator(): boolean {
    if (this.currentStatusPermissions[0]) {
      return (
        this.currentStatusPermissions[0]?.others?.isAdjudicator
      );
    }
  }

  /**
   * This method will reset filters to default value when tab selection is changed
   */
  resetData(): void {
    this.showApplicationDetails = false;
    this.customFilter.get('pageNumber').setValue(AppConstants.DEFAULT_PAGE_NO);
    this.orginalSummaryData = [];
    this.visaOrderDataArrayToBeAssign = [];
    this.arrayOfApplicationsToBeAssigned = [];
    this.assignForm.reset();
  }

  /**
   * This method will fetch the applications list based on status selected
   * @param selectedStatus - status selected by user
   */
  getApplicationsList(): void {
    try {
      if (this.currentStatusPermissions[0].others?.assign || this.currentStatusPermissions[0].others?.reassign) {
        this.getAppraisalList();
      }
      this.lastFetchedRecords = 0;
      this.customFilter
        .get('fromDate')
        .setValue(
          this.utilityService.ifFormatedDate(this.customFilter.value['fromDate'])
            ? this.customFilter.value['fromDate']
            : this.customFilter.value['fromDate'].split('-').reverse().join('-')
        );
      this.customFilter
        .get('toDate')
        .setValue(
          this.utilityService.ifFormatedDate(this.customFilter.value['toDate'])
            ? this.customFilter.value['toDate']
            : this.customFilter.value['toDate'].split('-').reverse().join('-')
        );
      this.customFilter.get('workspaceTab').setValue(this.currentStatus?.name?.toLowerCase());
      const dataToSend = this.customFilter.value;
      delete dataToSend.dateShared;
      this.httpReq = true;
      this.subs.sink = this.masterService.getData(AppConstants.API_URL.workspaceURL, dataToSend).subscribe(
        (data: AdvanceSearch) => {
          this.selection.clear();
          this.columnsToDisplay = data.header;
          this.dataSource = this.utilityService.compareValues(this.customFilter.value['pageNumber'], 1)
            ? data.applicationSummary
            : this.dataSource.concat(data.applicationSummary);
          this.httpReq = false;
          if (data.applicationSummary && data.applicationSummary.length !== 0) {
            this.lastFetchedRecords = data.applicationSummary.length;
            this.orginalSummaryData = this.dataSource;
            if (this.assignForm.value?.appraiseeId) {
              this.dataSource = this.dataSource.filter((application) => application.empId !== this.assignForm.value?.appraiseeId);
            }
          }
          // this.sortData({
          //   active: 'modifiedDateTime',
          //   direction: 'desc'
          // });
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
   * This method will go to specific application details page
   * @param applicant - clicked applicant info
   */
  gotoApplicationDetails(application: VisaDetails): void {
    this.currentApplication = application;
    this.showApplicationDetails = true;
  }

  /**
   * This method handle scroll event for details section
   */
  scrollEvent(): void {
    if (this.lastFetchedRecords >= AppConstants.DEFAULT_DATA_COUNT) {
      if (this.advanceSearchEnable) {
        this.searchForm.get('pageNumber').setValue(this.searchForm.value.pageNumber + 1);
        this.advanceSearch();
      } else if (!this.advanceSearchEnable) {
        this.customFilter.get('pageNumber').setValue(this.customFilter.value.pageNumber + 1);
        this.getApplicationsList();
      }
    }
  }

  /**
   * this method returns tht list of appraisal officer
   */
  getAppraisalList(): void {
    let dataTosend: any;
    if ((localStorage.getItem('mission') === 'gnq') || (localStorage.getItem('mission') === 'qat')) {
      if (JSON.parse(localStorage["userDetails"]).role == 'MOFA Supervisor') {
        dataTosend = {
          masterCode:
            this.currentStatusPermissions[0].others?.MasterAccess || this.currentStatusPermissions[0].others?.assign
              ? AppConstants.USER_ROLES[0]
              : 'undefined'
        };
      }
      else {
        dataTosend = {
          masterCode:
            this.currentStatusPermissions[0].others?.MasterAccess || this.currentStatusPermissions[0].others?.assign
              ? AppConstants.USER_ROLES[0]
              : AppConstants.USER_ROLES[2]
        };
      }
    }
    else {
      dataTosend = {
        masterCode:
          this.currentStatusPermissions[0].others?.MasterAccess || this.currentStatusPermissions[0].others?.assign
            ? AppConstants.USER_ROLES[0]
            : AppConstants.USER_ROLES[1]
      };
    }
    this.subs.sink = this.masterService.getData(AppConstants.API_URL.appraisersListURL, dataTosend).subscribe(
      (data: Array<AppraisersList>) => {
        if (data && data.length !== 0) {
          this.appraisalList = data;
          this.filteredAppraisalList = data;
        }
      },
      (error) => {
        this.logger.error(error);
      }
    );
  }
  /**
   * this method loads the employee roles.
   */
  async getEmpoyeeRole(): Promise<void> {
    // try {
    //   const employeerole = await this.masterService.getMasters(AppConstants.API_URL.employeeRole);
    //   this.empRoleList = employeerole;
    // } catch (error) {
    //   console.log(error);
    // }
    try {
      this.subs.sink = this.masterService.getMasterData(AppConstants.API_URL.employeeRole).subscribe(
        (data: Array<MasterData>) => {
          this.empRoleList = data;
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
   * this method assigns the applications to appraisal officer
   */
  assignApplication(): void {
    this.totalSelectedAppllication = 0;
    this.visaOrderDataArrayToBeAssign = [];
    this.arrayOfApplicationsToBeAssigned = [];
    for (const application of this.selection.selected) {
      this.visaOrderDataArrayToBeAssign.push(application.applicantGroupAlphId);
      this.arrayOfApplicationsToBeAssigned.push(application.applicationAlphId);
    }

    // tslint:disable-next-line:max-line-length
    this.visaOrderDataArrayToBeAssign = this.visaOrderDataArrayToBeAssign.filter((el, i, a) =>
      this.utilityService.compareValues(i, a.indexOf(el))
    );
    // tslint:disable-next-line:max-line-length
    this.arrayOfApplicationsToBeAssigned = this.arrayOfApplicationsToBeAssigned.filter((el, i, a) =>
      this.utilityService.compareValues(i, a.indexOf(el))
    );

    if (this.utilityService.compareValues(this.currentStatus?.keyValue, this.constant?.STATUS_LIST[1])) {
      for (const application of this.dataSource) {
        if (this.utilityService.compareValues(this.assignForm.value?.appraiseeId, application['empId'])) {
          this.removeApplicantGroupFromArray(application);
        }
      }
    }
    if (this.visaOrderDataArrayToBeAssign.length > 0 && this.assignForm.value?.appraiseeId) {
      this.assignForm
        .get('applicantGroupIds')
        .setValue(this.currentStatusPermissions[0].others?.assign ? this.visaOrderDataArrayToBeAssign : []);
      this.assignForm
        .get('applicationAlphIds')
        .setValue(this.currentStatusPermissions[0].others?.reassign ? this.arrayOfApplicationsToBeAssigned : []);
      this.assignForm
        .get('operation')
        .setValue(
          this.currentStatusPermissions[0].others?.assign
            ? AppConstants.ASSIGNMENT_OPERATION_KEYS[0]
            : AppConstants.ASSIGNMENT_OPERATION_KEYS[1]
        );
      this.subs.sink = this.masterService.postCall(AppConstants.API_URL.applicationAssignURL, this.assignForm.value).subscribe(
        (response: string) => {
          this.utilityService.toastDisplay('info', response);
          this.resetData();
          this.getStatusCount(AppConstants.functionKeys[0]);
          this.assignForm.reset();
          this.selection.clear();
        },
        (error) => {
          this.logger.error(error);
        }
      );
    } else {
      this.utilityService.translationService('workSpace.messages.errorMessages.message1', 'error');
    }
  }

  /**
   * this is common method removes the application from array and
   * removes css class of checkbox.
   * @param application -applicant need to remove from array
   */
  removeApplicantGroupFromArray(application: any): void {
    application.selected = false;
    const index = this.arrayOfApplicationsToBeAssigned.indexOf(application.applicationAlphId);
    if (index > -1) {
      this.visaOrderDataArrayToBeAssign.splice(index, 1);
    }
  }
  /**
   * this method set reassign order object
   * @param appraisal - appraisal
   */
  setReassignOrderObject(empId: string): void {
    this.dataSource = this.orginalSummaryData;
    this.dataSource = this.dataSource.filter((application: any) => application.empId !== empId);
  }

  /**
   * this method meke decision for show and hide checkbox
   */
  showHideChechbox(application: any): boolean {
    if (
      !!this.empRoleList &&
      ((this.currentStatusPermissions[0].others?.assign && application.isPrimary) || this.currentStatusPermissions[0].others?.reassign)
    ) {
      return true;
    } else {
      return false;
    }
  }

  /**
   * this method make decision for show and hide assign reassign section
   */
  showHideAssignReassignSection(): boolean {
    if (this.currentStatusPermissions[0]) {
      return !!this.empRoleList && (this.currentStatusPermissions[0].others?.assign || this.currentStatusPermissions[0].others?.reassign);
    }
  }
  /**
   * This methods load nationality from api
   */
  loadNationality(): void {
    try {
      this.subs.sink = this.masterService.getMasterData(AppConstants.API_URL.residency).subscribe(
        (data: Array<ResidencyCountriesList>) => {
          this.nationality = data;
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
   * this method load visa type from api
   */
  async loadVisaType(): Promise<void> {
    try {
      let apiVisaTypeURL;
      if (localStorage.getItem('mission') === 'qat' && JSON.parse(localStorage["userDetails"]).role == 'Adjudication MOCI') {
        apiVisaTypeURL = AppConstants.API_URL.visaTypeETQAT
      }
      else{
        apiVisaTypeURL = AppConstants.API_URL.visaType
      }
      this.subs.sink = this.masterService.getMasterData(apiVisaTypeURL).subscribe(
        (data: Array<MasterData>) => {
          this.visaType = data;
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
   * this method load visa category from api
   */
  async loadVisaExpress(): Promise<void> {
    try {
      this.subs.sink = this.masterService.getMasterData(AppConstants.API_URL.boolean).subscribe(
        (data: Array<MasterData>) => {
          this.isVisaExpress = data;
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
   * this method load visa category from api
   */
  async loadVisaCategory(): Promise<void> {
    try {
      let apiVisaCategoryURL;
      if (localStorage.getItem('mission') === 'qat' && JSON.parse(localStorage["userDetails"]).role == 'Adjudication MOCI') {
        apiVisaCategoryURL = AppConstants.API_URL.visaCategoryETQAT
      }
      else{
        apiVisaCategoryURL = AppConstants.API_URL.visaCategory
      }
      this.subs.sink = this.masterService.getMasterData(apiVisaCategoryURL).subscribe(
        (data: Array<MasterData>) => {
          this.visaCategory = data;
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
   * this method loads status list from api
   */
  async loadStatus(): Promise<void> {
    try {
      this.subs.sink = this.masterService.getMasterData(AppConstants.API_URL.masterStatus).subscribe(
        (data: Array<MasterData>) => {
          this.statusList = data;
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
   * this method filter the appraisal list
   */
  filterAppraisalList(): void {
    this.filteredAppraisalList = this.appraisalList;
    for (const application of this.selection.selected) {
      this.filteredAppraisalList = this.filteredAppraisalList.filter(
        (appraisal: AppraisersList) => !this.utilityService.compareValues(appraisal['id'], application['empId'])
      );
    }
  }
  /**
   * this method removes the spaces.
   */
  trimSearchValue(): void {
    const value = this.searchForm.value.searchValue.replace(/^\s+|\s+$/g, '');
    this.searchForm.get('searchValue').setValue(value);
  }
  /** Whether the number of selected elements matches the total number of rows. */
  isAllSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource?.length;
    return this.utilityService.compareValues(numSelected, numRows);
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  masterToggle() {
    this.isAllSelected() ? this.selection.clear() : this.dataSource.forEach((row: object) => this.selection.select(row));
  }

  /** The label for the checkbox on the passed row */
  checkboxLabel(row?: WorkspaceList): string {
    if (!row) {
      return `${this.isAllSelected() ? 'select' : 'deselect'} all`;
    }
  }

  /**
   * This method sort the datasource
   * @param sort order passed
   */
  sortData(sort: Sort): void {
    this.dataSource = this.utilityService.sortData(sort, this.dataSource);
  }
}
