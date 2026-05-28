import { Component,Input, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { saveAs } from 'file-saver';
import { Sort } from '@angular/material/sort';
import { Router, NavigationEnd } from '@angular/router';
import { UtilityService } from '@shared-utility/services/utility.service';
import { DatashareService } from '@services/datashare.service';
import { PermissionFilterService } from '@shared-utility/services/permission-filter.service';
import { MasterService } from '@services/master.service';
import { Permission } from '@shared-models/userToken';
import { AppConstants } from '@shared-models/constants';
import { filter } from 'rxjs/operators';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
import { AppraisalList, Nationality, ResidencyList, StatusList, UrlObject, VisaCategoryList, VisaTypeList } from '@shared-models/reports';
import { NGXLogger } from 'ngx-logger';
import { ProductConfigs } from '@app/shared/models/common';
import { SessionService } from '@app/shared/services/session.service';
import moment from 'moment';
@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html'
})
export class ReportsComponent extends UnsubscribeOnDestroyAdapter implements OnInit {
  parentRoutes: Array<ProductConfigs> = [];
  childRoutes: Array<ProductConfigs> = [];
  permissionObj: ProductConfigs;
  activeParent: string;
  activeChild: string;
  AppConstants = AppConstants;
  tabledata: string[][];
  displayedColumns: string[];
  urlObject: UrlObject;
  requestComplete: boolean;
  exportRequest: boolean;
  lastFetchedRecords: number;
  nationality: Array<Nationality> = [];
  residency: Array<ResidencyList> = [];
  visaType: Array<VisaTypeList> = [];
  visaCategory: Array<VisaCategoryList> = [];
  status: Array<StatusList> = [];
  appraisalList: Array<AppraisalList> = [];
  customFilter: FormGroup;
  navItemData: Permission[];
  selectedChildReport: string;
  orientation: string;
  displayName: string;
  totalFetchedRecords: number;
  isShow: boolean = false;
  visaAppUrl: string;
  urlName: string
  isDataShow: boolean = false;
  isClear: boolean = false
  constructor(
    private dataService: DatashareService,
    private permissionService: PermissionFilterService,
    private masterService: MasterService,
    private formBuilder: FormBuilder,
    private router: Router,
    public utilityService: UtilityService,
    private logger: NGXLogger,
    private sessionService: SessionService,
  ) {
    super();
    this.initCustomFilter();
    this.listChild(this.router.url);
  }

  /**
   * on scroll function is called from template on reaching bottom of scroll
   */
  onScroll() {
    if (!this.tabledata || !this.requestComplete) {
      return;
    }
    this.customFilter.get('index').setValue(this.tabledata?.length + 1);
    this.reportApiRequest();
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.subs.sink = this.router.events
      .pipe(filter((event: any) => event instanceof NavigationEnd))
      .subscribe(async (event: NavigationEnd) => {
        this.listChild(event.urlAfterRedirects);
      });
      this.visaAppUrl = this.getLastWord(this.router.url);
      if(this.visaAppUrl === 'visa-application-report') 
      {
     this.isShow=false
      }else if(this.visaAppUrl === 'appointment-report'){
        this.isShow=true
        this.customFilter.patchValue({
          fromDate:  moment().subtract(1, 'months').format('YYYY-MM-DD'),
          toDate:  moment().format('YYYY-MM-DD'),
        })
      }    
    this.totalFetchedRecords = 0;
    this.loadNationality();
    this.loadCountryResidence();
    this.loadVisaType();
    this.loadVisacategory();
    this.loadStatus();
    this.getAppraisalList();
  }

  getLastWord(url:string) {
    const urlCheck = url;
    const segments = urlCheck.split('/');
    const lastSegment = segments[segments.length - 1];
    return lastSegment;
  }

  /**
   * this method list child route in right side
   */
  listChild(currentUrl: string): void {
    const parsePermission = JSON.parse(this.utilityService.getStorageData(AppConstants.localStorageKeys.permissions));
    const sectionRoute = this.utilityService.splitSliceElement(currentUrl, '/', 3, 4)[0];
    const sectionObj = parsePermission.filter((permission: ProductConfigs) => {
      return this.utilityService.compareValues(permission.routeUrl, sectionRoute);
    });
    if (sectionObj.length > 0) {
      const childFilter = sectionObj[0].child.filter((filterVal: ProductConfigs) => {
        // tslint:disable-next-line:max-line-length
        return this.utilityService.compareValues(
          filterVal['routeUrl'],
          this.utilityService.splitSliceElement(currentUrl, '/', 3, 2).join('/')
        );
      });
      this.activeParent = childFilter[0].routeUrl;
      this.parentRoutes = sectionObj[0].child;
      this.childRoutes = childFilter[0].child;
      this.permissionObj = sectionObj[0];
      const lastUrl = this.utilityService.splitSliceElement(currentUrl, '/', 5, 6)[0];
      if (lastUrl) {
        this.activeChild = this.utilityService.splitSliceWithoutEnd(this.router.url, '/', 3).join('/');
        this.urlObject = this.permissionService.filterApi(this.activeChild);
        //this.reportApiRequest();
      } else {
        this.activeChild = null;
      }
    }
  }

  /**
   * This method create a instance of customFilter formgroup
   */
  initCustomFilter(): void {
    const fromDate = this.dataService.threeMonthBackDate;
    const toDate = this.dataService.currentMonthDate;
    const currentdate = fromDate + ' - ' + toDate;
    this.customFilter = this.formBuilder.group({
      dateShared: [currentdate],
      fromDate: [fromDate],
      toDate: [toDate],
      pageCount: [AppConstants.DEFAULT_DATA_COUNT],
      nationalityId: [''],
      POS: [''],
      visaTypeId: [''],
      visaCategoryId: [''],
      index: [AppConstants.DEFAULT_PAGE_NO],
      webRefNo: ['', Validators.pattern(AppConstants.PATTERN.alphaNumericWithoutSpecialCharacters)],
      statusId: [''],
      appraisalId: [''],
      format: ['plain'],
      orientation: [''],
      displayName: [''],
      totalRecords: [null]
    });
  }
    // Clear filter
  clearForm() {
    this.customFilter.reset();
    this.customFilter.patchValue({
      fromDate:  moment().subtract(1, 'months').format('YYYY-MM-DD'),
      toDate:  moment().format('YYYY-MM-DD'),
    })
    this.isClear = true
    if(this.isDataShow){
      this.submitFilter();
      this.isDataShow = true;
    } else {
     return
    }
    
    
  }
  private reverseDateString(dateString) {
    // Split the input string by the hyphen separator
    var parts = dateString.split('-');

    // Rearrange the parts in the desired order (year, month, day)
    if (parts.length === 3) {
      var reversedString = parts[2] + '-' + parts[1] + '-' + parts[0];
      return reversedString;
    }
  }
  /**
   * This method call loads report related data from the API
   */
  reportApiRequest(): void {
    let appointmentForm = {
      fromDate: this.customFilter.get('fromDate').value || moment().subtract(1, 'month').format('YYYY-MM-DD'),
      toDate: this.customFilter.get('toDate').value || moment().format('YYYY-MM-DD'),
      nationalityId: this.customFilter.get('nationalityId').value ?? '',
      POS: this.customFilter.get('POS').value ?? '',
      visaCategoryId: this.customFilter.get('visaCategoryId').value ?? '',
      webRefNo: this.customFilter.get('webRefNo').value ?? '',
    };
    try {
      this.lastFetchedRecords = 0;
      this.requestComplete = false;
      let request: any;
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
      const today = new Date();
      if (today < new Date(this.customFilter.value['fromDate']) || today <= new Date(this.customFilter.value['toDate'])) {
        this.utilityService.translationService('boCommonSections.messages.errorMessages.message9', 'error');
        return;
      }
      if (new Date(this.customFilter.value['fromDate']) > new Date(this.customFilter.value['toDate'])) {
        this.utilityService.translationService('boCommonSections.messages.errorMessages.message9', 'error');
        return;
      }
      if (this.utilityService.compareValues(this.urlObject['method'], 'post')) {
        request = this.masterService.postCall(this.urlObject['apiUrl'], this.customFilter.value);
      } else {
        request = this.masterService.getData(this.urlObject['apiUrl'],this.isShow ? appointmentForm : this.customFilter.value);
      }
      this.subs.sink = request.subscribe(
        (data: any) => {
          this.lastFetchedRecords = data.data.length;
          this.totalFetchedRecords = this.totalFetchedRecords + this.lastFetchedRecords;
          this.requestComplete = true;
          if (this.utilityService.compareValues(Number(this.customFilter.get('index').value), 1)) {
            this.displayedColumns = data['columnsHeader'];
          }
          if (
            this.utilityService.compareValues(data['data'].length, 0) &&
            !this.utilityService.compareValues(Number(this.customFilter.get('index').value), 1)
          ) {
            this.utilityService.translationService('boCommonSections.messages.successMessages.message1', 'info');
          }
          if(!(data.data.length>0))
           {
             // this.activeChild = false;
         }

          // tslint:disable-next-line:max-line-length
          this.tabledata = this.utilityService.compareValues(Number(this.customFilter.get('index').value), 1)
            ? data['data']
            : this.tabledata.concat(data['data']);
        },
        (error) => {
          this.requestComplete = true;
          this.tabledata = this.utilityService.compareValues(Number(this.customFilter.get('index').value), 1) ? [] : this.tabledata;
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }
  //View Report

  viewReports() {
    
    this.isDataShow = true;
    this.submitFilter();
    
    
  }

  downloadXslsFile(type: string): void {
    try {

      this.exportRequest = true;
      let appointmentForm = {
        fromDate: this.customFilter.get('fromDate').value ?? '',
        toDate: this.customFilter.get('toDate').value ?? '',
        nationalityId: this.isClear ? '' : this.customFilter.get('nationalityId').value,
        POS: this.isClear ? '' : this.customFilter.get('POS').value,
        visaCategoryId: this.isClear ? '' : this.customFilter.get('visaCategoryId').value,
        webRefNo: this.isClear ? '' : this.customFilter.get('webRefNo').value,
        orientation: this.orientation,
        displayName: this.displayName

      };
      
      this.subs.sink = this.masterService.getFile(AppConstants.API_URL.downloadAppointmentReport + type, appointmentForm).subscribe(
        (data: any) => {
          const blob = new Blob([data], {
            type: this.utilityService.compareValues(type, 'pdf') ? AppConstants.PDFBLOBTYPE : AppConstants.XLSXBLOBTYPE
          });
          saveAs(blob, appointmentForm.fromDate + ' - ' + appointmentForm.toDate + this.urlObject['apiUrl']);
          this.exportRequest = false;
        },
        (error) => {
          this.utilityService.translationService('boCommonSections.messages.apiErrorMessages.message1', 'error');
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
      this.customFilter.get('orientation').setValue(this.orientation);
      this.customFilter.get('displayName').setValue(this.displayName);
      this.customFilter.get('totalRecords').setValue(this.totalFetchedRecords);
      this.customFilter.get('index').setValue(AppConstants.DEFAULT_PAGE_NO);
      this.exportRequest = true;
      this.subs.sink = this.masterService.getFile(this.urlObject['apiUrl'] + '/' + type, this.customFilter.value).subscribe(
        (data: any) => {
          const blob = new Blob([data], {
            type: this.utilityService.compareValues(type, 'pdf') ? AppConstants.PDFBLOBTYPE : AppConstants.XLSXBLOBTYPE
          });
          saveAs(blob, this.customFilter.value['dateShared'] + this.urlObject['apiUrl']);
          this.exportRequest = false;
        },
        (error) => {
          this.utilityService.translationService('boCommonSections.messages.apiErrorMessages.message1', 'error');
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This methods will pass filter data to subscribed component
   */
  submitFilter(): void {
    
    if (this.utilityService.compareValues(this.customFilter.get('webRefNo').status, 'VALID')) {
      const dateShared = this.customFilter.get('dateShared').value;
      if(!this.isShow)
       {
        this.customFilter.get('fromDate').setValue(dateShared.substring(dateShared.indexOf(' - '), 0));
        this.customFilter.get('toDate').setValue(dateShared.split(' - ').pop());
      }
      this.customFilter.get('index').setValue(AppConstants.DEFAULT_PAGE_NO);
      this.reportApiRequest();
      
    }
  }

  /**
   * this metjod return boolean for permission
   * @param filtername string
   */
  checkPermission(filtername: string): boolean {
    return Object.values(this.urlObject['filter']).indexOf(filtername) > -1;
  }

  /**
   * This methods load nationality from api
   */
  loadNationality(): void {
    try {
      this.subs.sink = this.masterService.getMasterData(AppConstants.API_URL.nationality).subscribe(
        (data: Nationality[]) => {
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
   * This method call residency api
   */
  async loadCountryResidence(): Promise<void> {
    try {
      this.subs.sink = this.masterService.getMasterData(AppConstants.API_URL.residency).subscribe(
        (data: Array<ResidencyList>) => {
          this.residency = data;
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
   * this method load visa Type from api
   */
  async loadVisaType(): Promise<void> {
    try {
      this.subs.sink = this.masterService.getMasterData(AppConstants.API_URL.visaType).subscribe(
        (data: Array<VisaTypeList>) => {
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
  async loadVisacategory(): Promise<void> {
    try {
      this.subs.sink = this.masterService.getMasterData(AppConstants.API_URL.visaCategory).subscribe(
        (data: Array<VisaCategoryList>) => {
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
   * this method calls status-postpayment API
   */
  async loadStatus(): Promise<void> {
    try {
      this.subs.sink = this.masterService.getMasterData(AppConstants.API_URL.masterStatus).subscribe(
        (data: Array<StatusList>) => {
          this.status = data;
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
   * this method load appraisal list from api
   */
  getAppraisalList(): void {
    const dataTosend = { masterCode: AppConstants.ALL };
    this.subs.sink = this.masterService.getData(AppConstants.API_URL.appraisersListURL, dataTosend).subscribe(
      (data: Array<AppraisalList>) => {
        if (data && data.length !== 0) {
          this.appraisalList = data;
        }
      },
      (error) => {
        this.logger.error(error);
      }
    );
  }

  /**
   * this method change the child report list.
   * @param event - selected report
   */
  changeReportType(event: string): void {
    const parsePermission = JSON.parse(this.utilityService.getStorageData(AppConstants.localStorageKeys.permissions));
    const sectionRoute = this.utilityService.splitSliceElement(event, '/', 0, 1)[0];
    const sectionObj = parsePermission.filter((permission: ProductConfigs) => {
      return this.utilityService.compareValues(permission.routeUrl, sectionRoute);
    });
    this.displayedColumns = [];
    this.tabledata = [];
    this.lastFetchedRecords = 0;
    this.activeChild = null;
    const urlPart = this.utilityService.splitSliceElement(this.router.url, '/', 0, 3).join('/');
    this.router.navigate([urlPart + '/' + event]);
    if (sectionObj.length > 0) {
      const childFilter = sectionObj[0].child.filter((filterVal: ProductConfigs) => {
        return this.utilityService.compareValues(filterVal['routeUrl'], event);
      });
      this.childRoutes = childFilter[0].child;
    }
  }
  /**
   * this method redirect to report
   * @param location - report URL
   */
  redirectToReport(location: any): void {
    this.initCustomFilter();
    if (location.applicationHierarchyId == "145") {
      this.isShow = true;
      this.customFilter.patchValue({
        fromDate:  moment().subtract(1, 'months').format('YYYY-MM-DD'),
        toDate:  moment().format('YYYY-MM-DD'),
      })
    } else {
      this.isShow = false;
    }
    this.totalFetchedRecords = 0;
    //this.initCustomFilter();
    this.displayedColumns = [];
    this.selectedChildReport = location.routeUrl;
    this.orientation = location.orientation;
    this.displayName = location.name;
    const urlPart = this.utilityService.splitSliceElement(this.router.url, '/', 0, 3).join('/');
    this.router.navigate([urlPart + '/' + this.selectedChildReport]);
  }

  /**
   * This method sort the tabledata
   * @param sort order passed
   */
  sortData(sort: Sort): void {
    this.tabledata = this.utilityService.sortData(sort, this.tabledata);
  }

  /**
   * This method download the receipt
   * @param element - data
   * @param column - filename
   */
  downloadReceipt(element: string, column: string): void {
    const webRefNo = element['Web Reference Number'];
    const fileName = `${column}_${webRefNo}`;
    try {
      const apiURL = AppConstants.API_URL.downloadReceipt + webRefNo + '/' + fileName;
      this.subs.sink = this.masterService.getFile(apiURL).subscribe(
        (response: any) => {
          if (response) {
            const blob: any = new Blob([response], { type: 'application/pdf' });
            saveAs(blob, `${fileName}.pdf`);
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
   * This method download the receipt
   * @param element - data
   * @param column - filename
   */
  previewReceipt(element: string): void {
    const webRefNo = element['Web Reference Number'];
    const fileName = `${webRefNo}`;
    try {
      const apiURL = AppConstants.API_URL.downloadReceipt + webRefNo + '/' + fileName;
      this.subs.sink = this.masterService.getFile(apiURL).subscribe(
        (response: any) => {
          if (response) {
            const blob: any = new Blob([response], { type: 'application/pdf' });
            window.open(window.URL.createObjectURL(blob));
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
}
