import { Component, OnInit } from '@angular/core';
import { saveAs } from 'file-saver';
import { Constants, ERRORS, STORAGE_KEYS, DASHBOAR_TAB_KEYS, ROUTE_NAMES, MISSION } from '@models/constants';
import { HttpParams } from '@angular/common/http';
import { MatDialogConfig, MatDialog } from '@angular/material/dialog';
import { MatTabChangeEvent } from '@angular/material/tabs';
import { CommonDialogBoxComponent } from '@components/common-dialog-box/common-dialog-box.component';
import { BaseNonDynamicComponent } from '@components/base-non-dynamic/base-non-dynamic.component';
import { FormControl } from '@angular/forms';
import { ApplicantInfo, ApplicationData, ApplicationsList, Module } from '@models/common';
import moment from 'moment';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent extends BaseNonDynamicComponent implements OnInit {
  // TODO: Check if all tabs data can be assigned to same array and create single loop in UI. Will require common structure
  currentApplications: Array<ApplicationsList> = [];
  activeApplications: Array<any> = [];
  selected: any = new FormControl(0);
  modulesData: Array<Module> = [];
  totalModules: number;
  dashboardTitle: string;
  statusOnTabChanged: string = DASHBOAR_TAB_KEYS[0];
  CONSTANTS: any = Constants;
  apiCounter: number;
  applicationStatus: Array<string> = DASHBOAR_TAB_KEYS;
  storageData: any = STORAGE_KEYS;
  isReschedule: boolean;
  tenent: any;
  tenentQat: any;
  nertenent: any;
  startBtn: boolean = false;

  constructor(private dialog: MatDialog) {
    super();
    this.apiCounter = 0;
  }

  /**
   * Initialize the component
   */
  async ngOnInit(): Promise<any> {
    this.utilityService.disableBrowswerBack();
    this.modulesData = this.coreSessionService.getAllModulesSchema();
    this.totalModules = this.modulesData.length;
    this.initApplicationsCall(this.statusOnTabChanged);
    this.setDashboardTitle();
    sessionStorage.setItem('isReschedule', 'false');
    if (this.sessionService.getStorageValue('tenent') === MISSION.THAI) {
     this.tenent = true;
    }
    if (this.sessionService.getStorageValue('tenent') === MISSION.QAT) {
      this.tenentQat = true;
    }
    if (this.sessionService.getStorageValue('tenent') ===  MISSION.BRA) {
      this.sessionService.updateAddApplicantFlag(false)
      this.sessionService.saveToSession("addApplicantFlag",      this.sessionService.addApplicantFlag);
      this.sessionService.setStorageValue("addApplicantFlag",this.sessionService.addApplicantFlag);
    }
  }

  /**
   * init Applications Call
   * @param status - status
   */
  async initApplicationsCall(status: string): Promise<any> {

    if (this.sessionService.getStorageValue('tenent') === 'qat') {
      try {
        this.currentApplications = [];
        const data = await this.httpService
          .doGet(Constants.api.getApplications, new HttpParams().set('requestType', 'Active'))
          .toPromise()
          .catch((error) => {
            this.logger.error(error);
            throw new Error(error);
          });
          if (data.length > 0) {
            this.startBtn = true;
          }else {
            this.startBtn = false;
          }
      } catch (error) {
        this.logger.error(error);
      }
    }
    try {
      this.currentApplications = [];
      const data = await this.httpService
        .doGet(Constants.api.getApplications, new HttpParams().set('requestType', status))
        .toPromise()
        .catch((error) => {
          this.logger.error(error);
          throw new Error(error);
        });
      if (data && data.length) {
        this.currentApplications = this.formatApplications(data, status);
        this.statusOnTabChanged = this.applicationStatus[this.apiCounter];
      } else if (this.apiCounter < this.applicationStatus.length - 1 && this.applicationStatus[this.apiCounter]) {
        this.apiCounter++;
        this.selected.setValue(this.apiCounter);
        this.initApplicationsCall(this.applicationStatus[this.apiCounter]);
      } else {
        this.selected.setValue(0);
        this.statusOnTabChanged = DASHBOAR_TAB_KEYS[0];
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * Format Application
   * @param Application - Application
   * @return Application - Application
   */
  formatApplications(applications: Array<ApplicationsList>, status: string): Array<any> {
    try {
      if (this.utilityService.strictCompare(status, 'Active') || this.utilityService.strictCompare(status, 'Previous')) {
        for (const application of applications) {
          for (const appData of application.applicantsList) {
            if (appData.sequenceNumber) {
              application.webRefNo = appData.webRefNo;
              break;
            }
          }
        }
      }
      return applications;
    } catch (error) {
      this.logger.error(error);
      return applications;
    }
  }

  /**
   * This method will redirect the user to specific status page from dashboard
   * @param applicant - current applicant details
   * @param status - current status of application
   * @param applicantGroupAlphId - application group alpha id
   * @param applicationAlphId - application id
   * @param visaCategoryId - visa category id
   * @param visaTypeId - visa type id
   * @param routeId - route id
   */
  async redirect(
    applicant: any,
    status: string,
    applicantGroupAlphId: string,
    applicationAlphId: string,
    visaCategoryId: number,
    visaTypeId: number,
    routeId: number
  ): Promise<any> {
    try {
      const fullSchema = this.sessionService.getFullApplicationSchema();
      if (!fullSchema) {
        return;
      }
      const domainFilteredSchema = await this.coreCommonService.moduleAccessibilityFilter(fullSchema);
      const filteredModules = domainFilteredSchema['modules'].filter((mod: Module) => {
        if (applicant.flowSequence.indexOf(mod.logicalName) > -1) {
          return mod;
        }
      });
      domainFilteredSchema.modules = filteredModules;

      this.coreSessionService.saveApplicationSchemaInBrowser(domainFilteredSchema);

      await this.commonService.setSessionValues(applicantGroupAlphId, applicationAlphId, visaCategoryId, visaTypeId, routeId);
      // INFO: If want to display left panel when clicked on continue from dashboard
      this.commonService.updateLeftPanel({ applicationAlphId });
      await this.getApplicants();
      if (applicant?.route) {
        this.sessionService.setStorageValue(STORAGE_KEYS.routeName, applicant.route);
      }
      this.commonService.redirect(status, applicantGroupAlphId, applicationAlphId, visaCategoryId, visaTypeId, routeId);
      this.getValidationValues();
    } catch (error) {
      this.logger.error(error);
    }
  }


  /**
   * This method will open the dialog for confirmation of delete application
   * @param param - delete applications params
   */
  openDialog(param: ApplicantInfo): void {
    try {
      const dialogConfig = new MatDialogConfig();
      dialogConfig.data = {
        dialogDisplay: 'small',
        body: 'dashboard.pageDetails.para6',
        translateBody: true,
        rightButton: 'dashboard.buttons.button1',
        translateRightButton: true,
        leftButton: 'commonSections.buttons.button3',
        translateLeftButton: true
      };
      const dialogRef = this.dialog.open(CommonDialogBoxComponent, dialogConfig);
      this.subs.sink = dialogRef.afterClosed().subscribe((result: any) => {
        if (result) {
          const deleteData = {
            applicationAlphId: param.applicationAlphId,
            applicantGroupAlphId: param.applicantGroupAlphId
          };
          this.deleteApplication(deleteData);
        }
      });
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will delete the application after confirmation received
   * @param deleteData - delete data
   */
  async deleteApplication(deleteData: ApplicationData): Promise<void> {
    try {
      const response = await this.httpService
        .doPost(Constants.api.deleteApplication, deleteData)
        .toPromise()
        .catch((error) => {
          this.logger.error(error);
          throw new Error(error);
        });
      this.getAllApplications(this.statusOnTabChanged);
    } catch (error) {
      this.logger.error(error);
      throw new Error(error);
    }
  }

  /**
   * This method will start new booking for the same session of the user
   */
  applyNow(): void {
    try {
      const dialogConfig = new MatDialogConfig();
      dialogConfig.data = {
        dialogDisplay: 'small',
        body: 'dashboard.pageDetails.para9',
        translateBody: true,
        rightButton: 'commonSections.buttons.button14',
        translateRightButton: true,
        leftButton: 'commonSections.buttons.button15',
        translateLeftButton: true
      };
      const dialogRef = this.dialog.open(CommonDialogBoxComponent, dialogConfig);
      this.subs.sink = dialogRef.afterClosed().subscribe((result: any) => {
        if (result) {
          this.setSecondaryStorageValues();
          this.resetPrimaryApplicantData();
          this.commonService.setSessionValues(null, null, null, null, null);
          this.sessionService.applicationStatus = null;
          this.commonService.routeToPostLoginModuleByIndex(0);
          this.commonService.updateLeftPanel({ applicationAlphId: null });
        }
      });
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will reset the primary applicant's data after submit eligibility
   */
  resetPrimaryApplicantData(): void {
    localStorage.removeItem(STORAGE_KEYS.primaryVisaCatg);
    localStorage.removeItem(STORAGE_KEYS.primaryVisaType);
    localStorage.removeItem(STORAGE_KEYS.primaryGroupMFAKey);
  }

  /**
   * This method will set the selected values in storage while adding new applicant
   */
  setSecondaryStorageValues(): void {
    // INFO: use below data to send on 'submit-eligibility' api call
    this.sessionService.setStorageValue(STORAGE_KEYS.emailId, this.sessionService.getStorageValue(STORAGE_KEYS.primaryEmailId));
    this.sessionService.setStorageValue(STORAGE_KEYS.countryCode, this.sessionService.getStorageValue(STORAGE_KEYS.primaryCountryCode));
    this.sessionService.setStorageValue(STORAGE_KEYS.mobileNumber, this.sessionService.getStorageValue(STORAGE_KEYS.primaryMobileNumber));
    // INFO: use below nationality, residency, destination id to pre populate into other places post login/ signup
    this.sessionService.setStorageValue(STORAGE_KEYS.nationalityId, this.sessionService.getStorageValue(STORAGE_KEYS.primaryNationalityId));
    this.sessionService.setStorageValue(STORAGE_KEYS.destinationId, this.sessionService.getStorageValue(STORAGE_KEYS.primaryDestinationId));
    this.sessionService.setStorageValue(STORAGE_KEYS.residencyId, this.sessionService.getStorageValue(STORAGE_KEYS.primaryResidencyId));
  }

  /**
   * This method will redirect the user in case of additional document submission
   * @param applicantGroupAplhaId - application group id
   * @param applicantAplhaId - application id
   */
  redirectToAdditionalDocument(applicantGroupAplhaId: string, applicantAplhaId: string): void {
    this.sessionService.setApplicantAplhaId(applicantAplhaId);
    this.sessionService.setApplicantGroupAplhaId(applicantGroupAplhaId);
    // window.open(this.commonService.constructURLPostLogin('additional-document'), '_blank');
    this.router.navigate([this.sessionService.tenent, this.sessionService.appLanguageCode,
      ROUTE_NAMES.BASE_ROUTE, ROUTE_NAMES.ADDITIONAL_DOCUMENT]);
  }

  /**
   * This method will redirect the user in case of Appoinment Re-schedule
   * @param applicantGroupAplhaId - application group id
   * @param applicantAplhaId - application applicant Aplha Id
   * @param visaCategoryId - application visa Category Id
   * @param visaTypeId - application visa Type Id
   */
   redirectToBookAppoinment(applicantGroupAplhaId: string, applicantAplhaId: string,
    visaCategoryId: string, visaTypeId: string): void {
    const flag = sessionStorage.getItem('applicant_grp_alpha_id');
    if (flag != null) {
     document.querySelector('body').classList.add('linkDisable');
    }
    sessionStorage.setItem('isReschedule', 'true');
    this.sessionService.setApplicantGroupAplhaId(applicantGroupAplhaId);
    this.sessionService.setApplicantAplhaId(applicantAplhaId);
    this.sessionService.setCurrApplicantVisaCategory(visaCategoryId);
    this.sessionService.setCurrApplicantVisaType(visaTypeId);
    this.router.navigate([this.sessionService.tenent, this.sessionService.appLanguageCode,
      ROUTE_NAMES.BASE_ROUTE, ROUTE_NAMES.BOOK_APPOINTMENT]);
  }

  /**
   * This method will download the payment receipt post payment of application
   * @param applicantGroupAplhaId - application group id
   */
  async downloadPaymentReciept(applicantGroupAplhaId: string): Promise<void> {
    try {
      const data = await this.httpService
        .doGet(Constants.api.paymentReciept, new HttpParams().set('applicantGroupAlphId', applicantGroupAplhaId))
        .toPromise()
        .catch((error) => {
          this.logger.error(error);
          throw new Error(error);
        });
      saveAs(data, Constants.fileName.paymentReceipt + applicantGroupAplhaId + '.pdf');
    } catch (error) {
      this.logger.error(`Error Status: ${error.status}\nMessage: ${error.message} : ${error.error.data}`);
    }
  }

  /**
   * This method will download the VAF
   * @param applicantName - applicant name
   * @param applicantAplhaId - application id
   */
  async downloadVAF(applicantName: string, applicantAplhaId: string): Promise<void> {
    try {
      const dialogConfig = new MatDialogConfig();
      dialogConfig.data = {
        dialogDisplay: 'small',
        closeButton: true,
        body: 'dashboard.pageDetails.para12',
        translateBody: true,
        rightButton: 'commonSections.buttons.button4',
        translateRightButton: true,
        leftButton: 'commonSections.buttons.button3',
        translateLeftButton: true
      };
      const dialogRef = this.dialog.open(CommonDialogBoxComponent, dialogConfig);
      this.subs.sink = dialogRef.afterClosed().subscribe(async (result: any) => {
        if (result) {
          const data = await this.httpService
            .doGet(Constants.api.downloadApplicationForm, new HttpParams().set('applicationAlphId', applicantAplhaId))
            .toPromise()
            .catch((error) => {
              this.logger.error(error);
              throw new Error(error);
            });
          saveAs(data, Constants.fileName.applicantVAF + applicantName + '.pdf');
        }
      });
    } catch (error) {
      this.logger.error(`Error Status: ${error.status}\nMessage: ${error.message} : ${error.error.data}`);
    }
  }

  /**
   * This method will download the EVOA
   * @param applicantGroupAplhaId - application group id
   * @param applicantAplhaId - application id
   * @param applicantName - applicant name
   */
  async downloadEVOA(applicantGroupAplhaId: string, applicantAplhaId: string, applicantName: string): Promise<void> {
    try {
      const data = await this.httpService
        .doGet(
          Constants.api.downloadEVOA,
          new HttpParams().set('applicationAlphId', applicantAplhaId).set('applicantGroupAlphId', applicantGroupAplhaId)
        )
        .toPromise()
        .catch((error) => {
          this.logger.error(error);
          throw new Error(error);
        });
      saveAs(data, applicantName);
    } catch (error) {
      this.logger.error(`Error Status: ${error.status}\nMessage: ${error.message} : ${error.error.data}`);
    }
  }

  /**
   * This method will download the EVOA
   * @param applicantGroupAplhaId - application group id
   * @param applicantAplhaId - application id
   */
  async downloadDocuments(applicantGroupAplhaId: string, applicantAplhaId: string, applicantName: string): Promise<void> {
    try {
      const data = await this.httpService
        .doGet(
          Constants.api.downloadDocument,
          new HttpParams().set('applicationAlphId', applicantAplhaId).set('applicantGroupAlphId', applicantGroupAplhaId)
        )
        .toPromise()
        .catch((error) => {
          this.logger.error(error);
          throw new Error(error);
        });
      saveAs(data, Constants.fileName.allDocuments + applicantName + '.zip');
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * this method will set the title of dashboard
   */
  setDashboardTitle(): void {
    try {
      const appSchema = this.coreSessionService.getApplicationSchema();
      if (appSchema && appSchema.hasOwnProperty('dashboardTitle')) {
        this.dashboardTitle = appSchema.dashboardTitle;
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  // -------------- Supporting function --------------

  /**
   * This method will set the index based on status
   * @param status - current application status
   */
  findStatusIndex(status: string, flowSequence: Array<string>): number {
    try {
      let index = flowSequence.findIndex((module: string) => this.utilityService.strictCompare(module, status));
      if (index < 0) {
        index = ['summary', Constants.status.PaymentInitiate.toLowerCase()].indexOf(status.toLowerCase()) > -1 ? flowSequence.length : 0;
      }
      return index;
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will fetch all the applications list based on status
   * @param status - status tab name
   */
  async getAllApplications(status: string): Promise<void> {
    try {
      this.currentApplications = [];
      const data = await this.httpService
        .doGet(Constants.api.getApplications, new HttpParams().set('requestType', status))
        .toPromise()
        .catch((error) => {
          this.logger.error(error);
          throw new Error(error);
        });
      this.currentApplications = this.formatApplications(data, status);
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will be called when user changes the tab on screen
   * @param tabChangeEvent - tab change event
   */
  tabChanged(tabChangeEvent: MatTabChangeEvent): void {
    this.statusOnTabChanged = this.utilityService.strictCompare(tabChangeEvent.index, 0)
      ? DASHBOAR_TAB_KEYS[0]
      : this.utilityService.strictCompare(tabChangeEvent.index, 1)
      ? DASHBOAR_TAB_KEYS[1]
      : this.utilityService.strictCompare(tabChangeEvent.index, 2)
      ? DASHBOAR_TAB_KEYS[2]
      : '';
    this.getAllApplications(this.statusOnTabChanged);
  }
}
