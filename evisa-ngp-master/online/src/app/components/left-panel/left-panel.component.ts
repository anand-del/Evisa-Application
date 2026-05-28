import { Component, OnInit } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { RouterEvent, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Constants } from '@models/constants';
import { BaseNonDynamicComponent } from '@components/base-non-dynamic/base-non-dynamic.component';
import { MatDialogConfig, MatDialog } from '@angular/material/dialog';
import { CommonDialogBoxComponent } from '@components/common-dialog-box/common-dialog-box.component';
import { ApplicantInfo, ApplicationData } from '@app/models/common';

@Component({
  selector: 'app-left-panel',
  templateUrl: './left-panel.component.html'
})
export class LeftPanelComponent extends BaseNonDynamicComponent implements OnInit {
  selectedApplicantId: string;
  excludedUrl: Array<string> = Constants.LEFT_PANEL_EXCEPTION_LIST;
  allowLeftPanel: boolean;
  CONSTANTS: any = Constants;

  constructor(private dialog: MatDialog) {
    super();
    this.allowLeftPanel = true;
    this.router.events.pipe(filter((event: any) => event instanceof NavigationEnd)).subscribe((evt: RouterEvent) => {
      for (const routeUrl of this.excludedUrl) {
        this.allowLeftPanel = evt.url.includes(routeUrl) ? false : true;
        if (!this.allowLeftPanel) {
          break;
        }
      }
    });
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.commonService.updateLeftPanel$.subscribe((leftPanel: any) => {
      const grpId = this.sessionService.applicantGroupAplhaId === 'null' ? null : this.sessionService.applicantGroupAplhaId;
      if (leftPanel.applicationAlphId && grpId) {
        this.getApplicants();
        this.selectedApplicantId = leftPanel.applicationAlphId;
      } else {
        this.commonService.primaryApplicantDetails({});
        this.applications = [];
      }
    });
  }

  /**
   * This method will redirect the user to the latest module as per application status
   * @param applicantGroupAlphId - application group id
   * @param applicationAlphId - application id
   * @param visaCategoryId - visa category id
   * @param visaTypeId - visatype id
   * @param routeId - route id
   */
  async redirect(
    applicantGroupAlphId: string,
    applicationAlphId: string,
    visaCategoryId: number,
    visaTypeId: number,
    routeId: number
  ): Promise<void> {
    await this.commonService.autoSave();
    this.selectedApplicantId = applicationAlphId;
    const applicationStatus = await this.httpService
      .doGet(
        Constants.api.applicantStatus,
        new HttpParams().set('applicantGroupAlphId', applicantGroupAlphId).set('applicationAlphId', applicationAlphId)
      )
      .toPromise()
      .catch((err) => this.logger.error(err));
    this.commonService.redirect(applicationStatus.statusName, applicantGroupAlphId, applicationAlphId, visaCategoryId, visaTypeId, routeId);
    this.getValidationValues();
    this.setAddApplicantFlag();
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
      dialogRef.afterClosed().subscribe((result: any) => {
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

      if (this.utilityService.strictCompare(this.sessionService.applicantAplhaId, deleteData.applicationAlphId)) {
        await this.commonService.autoSave();
        this.commonService.routeToDashboard();
        this.sessionService.updateDeletedFlag(false);
        return;
      } else {
        this.sessionService.updateDeletedFlag(true);
        this.getApplicants();
      }
    } catch (error) {
      this.logger.error(error);
      throw new Error(error);
    }
  }
}
