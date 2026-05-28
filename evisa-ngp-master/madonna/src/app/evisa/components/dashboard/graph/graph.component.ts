import { Component, OnInit } from '@angular/core';
import { PermissionFilterService } from '@shared-utility/services/permission-filter.service';
import { MasterService } from '@services/master.service';
import { UtilityService } from '@shared-utility/services/utility.service';
import { FormGroup, FormBuilder } from '@angular/forms';
import { DatashareService } from '@services/datashare.service';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
import { DashboardGraph } from '@shared-models/dashboard';
import { UrlObject } from '@shared-models/reports';
import { NGXLogger } from 'ngx-logger';
@Component({
  selector: 'app-graph',
  templateUrl: './graph.component.html'
})
export class GraphComponent extends UnsubscribeOnDestroyAdapter implements OnInit {
  dateFilter: FormGroup;
  columnOption: object = { legend: 'none' };
  pieOption: object = {
    chartArea: { width: '100%' },
    legend: { position: 'bottom' },
    is3D: true
  };
  responseObj: Array<DashboardGraph> = [];
  dataretrieveAPI: UrlObject;
  requestComplete: boolean;
  constructor(
    private permissionService: PermissionFilterService,
    private masterService: MasterService,
    private utilityService: UtilityService,
    private formBuilder: FormBuilder,
    private dataService: DatashareService,
    private logger: NGXLogger
  ) {
    super();
    this.dataretrieveAPI = this.permissionService.filterApi('dashboard/graph');
  }

  /**
   * Call api and get response
   */
  ngOnInit(): void {
    this.initForm();
    this.graphApiRequest();
  }

  /**
   * This method init the form for daterange picker
   */
  initForm(): any {
    const fromDate = this.dataService.threeMonthBackDate;
    const toDate = this.dataService.currentMonthDate;
    const currentdate = fromDate + ' - ' + toDate;
    this.dateFilter = this.formBuilder.group({
      dateShared: [currentdate],
      startDate: [fromDate],
      endDate: [toDate]
    });
    this.subs.sink = this.dateFilter.controls['dateShared'].valueChanges.subscribe((value: string) => {
      const dateShared = this.dateFilter.get('dateShared').value;
      this.dateFilter.get('startDate').setValue(dateShared.substring(dateShared.indexOf(' - '), 0));
      this.dateFilter.get('endDate').setValue(dateShared.split(' - ').pop());
      const today = new Date();
      if (
        today < this.utilityService.reverseDate(this.dateFilter.value['startDate']) ||
        today < this.utilityService.reverseDate(this.dateFilter.value['endDate'])
      ) {
        this.utilityService.translationService('boCommonSections.messages.errorMessages.message9', 'error');
        return;
      }
      this.graphApiRequest();
    });
  }

  /**
   * This method call loads data for graph
   */
  graphApiRequest(): void {
    try {
      this.responseObj = [];
      this.requestComplete = false;
      this.dateFilter.get('startDate').setValue(this.dateFilter.value['startDate'].split('-').reverse().join('-'));
      this.dateFilter.get('endDate').setValue(this.dateFilter.value['endDate'].split('-').reverse().join('-'));
      delete this.dateFilter.value.dateShared;
      this.subs.sink = this.masterService.getData(this.dataretrieveAPI['apiUrl'], this.dateFilter.value).subscribe(
        (data: Array<DashboardGraph>) => {
          this.requestComplete = true;
          this.responseObj = data;
        },
        (error) => {
          this.requestComplete = true;
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }
}
