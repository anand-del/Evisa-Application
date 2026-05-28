import { Component, Input, OnInit, SimpleChanges, OnChanges } from '@angular/core';
import { VisaDetails } from '@shared-models/workspace';
import { MasterService } from '@services/master.service';
import { AppConstants } from '@shared-models/constants';
import { UtilityService } from '@shared-utility/services/utility.service';
import { DatashareService } from '@services/datashare.service';
import { Sort } from '@angular/material/sort';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
import { ApplicationFieldHistory } from '@shared-models/event-field-history';
import { NGXLogger } from 'ngx-logger';

@Component({
  selector: 'app-workspace-detail-field-history',
  templateUrl: './field-history.component.html'
})
export class WorkspaceDetailFieldHistoryComponent extends UnsubscribeOnDestroyAdapter implements OnInit, OnChanges {
  displayedColumns: string[];
  fieldChangeList: Array<object>;
  @Input() application: VisaDetails;
  applicationAlphId: string;

  constructor(
    private masterService: MasterService,
    public utilityService: UtilityService,
    public datashareService: DatashareService,
    private logger: NGXLogger
  ) {
    super();
  }

  /**
   *  Initialize the component
   */
  ngOnInit(): void {
    this.subs.sink = this.datashareService.refreshFieldHistory.subscribe((val: boolean) => {
      if (this.utilityService.compareValues(val, true)) {
        this.getApplicantEventHistory();
        this.datashareService.refreshFieldHistory.next(false);
      }
    });
  }

  /**
   * A callback method that is invoked if any data-bound properties change
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes && changes.application && changes.application.currentValue) {
      this.applicationAlphId = changes.application.currentValue.applicationAlphId;
      this.getApplicantEventHistory();
    }
  }

  /**
   * This method will fetch the event history list
   */
  getApplicantEventHistory(): void {
    try {
      const apiURL = AppConstants.API_URL.applications + this.applicationAlphId + AppConstants.API_URL.field;
      this.subs.sink = this.masterService.getData(apiURL).subscribe(
        (response: ApplicationFieldHistory) => {
          this.displayedColumns = response.header;
          this.fieldChangeList = response.data;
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
   * This method sort the datasource
   * @param sort order passed
   */
  sortData(sort: Sort): void {
    const data = this.fieldChangeList.slice();
    if (!sort.active || this.utilityService.compareValues(sort.direction, '')) {
      this.fieldChangeList = data;
      return;
    }
    this.fieldChangeList = data.sort((a: any, b: any) => {
      const isAsc = this.utilityService.compareValues(sort.direction, 'asc');
      return ([sort.active] < b[sort.active] ? -1 : 1) * (isAsc ? 1 : -1);
    });
  }
}
