import { Component, OnInit, OnChanges } from '@angular/core';
import { ControlContainer, FormBuilder, FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms';
import { AppConstants } from '@app/shared/models/constants';
import { MasterData } from '@app/shared/models/workspace';
import { MasterService } from '@app/shared/services/master.service';
import { NGXLogger } from 'ngx-logger';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
import { UtilityService } from '@app/shared/utility/services/utility.service';
import { MatDatepickerInputEvent } from '@angular/material/datepicker';
import { DaterangepickerComponent } from 'ng2-daterangepicker';
import moment from 'moment';

@Component({
  selector: 'app-adminportal',
  templateUrl: './adminportal.component.html',
  styleUrls: ['./adminportal.component.css'],
  viewProviders: [
    {
      provide: ControlContainer,
      useExisting: FormGroupDirective
    }
  ]
})
export class AdminportalComponent extends UnsubscribeOnDestroyAdapter implements OnInit {
  controlName: any;
  allocateslotform: FormGroup;
  applicationCall: boolean;
  advanceSearchEnable: boolean;
  visaTypeList: Array<any> = [];
  visaGroupList: Array<any> = [];
  visaCategory: Array<MasterData> = [];
  timeBands: Array<any> = [];
  adminAllocateSlot: boolean;
  refDateFlag: boolean;
  dateValue: any;
  time: any;
  timeBandId: any;
  minDate: Date;
  constructor(
    private utilityService: UtilityService,
    private masterService: MasterService,
    private formBuilder: FormBuilder,
    private logger: NGXLogger
  ) {
    super();
    this.refDateFlag = true;
    this.adminAllocateSlot = false;
    this.minDate = new Date();
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.allocateslotform = this.formBuilder.group({
      fromDate:  new FormControl('', [Validators.required]),
      toDate: new FormControl('', [Validators.required]),
      refDate: new FormControl(''),
      allocationCategory: new FormControl('', [Validators.required]),
      visaGroup: new FormControl('', [Validators.required]),
      timeBands: new FormControl('', [Validators.required]),
      seatCount: new FormControl('', [Validators.required])
    });
    this.loadVisaType();
    this.loadVisaGroups();
    this.loadTimeBands();
  }

  /**
   * this method load visa type from api
   */
  async loadVisaType(): Promise<void> {
    try {
      this.subs.sink = this.masterService.getMasterData(AppConstants.API_URL.visaType).subscribe(
        (data: Array<any>) => {
          this.visaTypeList = data;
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
   async loadTimeBands(): Promise<void> {
    try {
      const apiUrl = AppConstants.API_URL.timeBands + 'mapTimeBand';
      this.subs.sink = this.masterService.getTimeBands(apiUrl).subscribe(
        (data: Array<any>) => {
          this.timeBands = data;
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
   * this method load visa group from api
   */
  async loadVisaGroups(): Promise<void> {
    try {
      const apiUrl = AppConstants.API_URL.timeBands + 'mstVisaGroup';
      this.subs.sink = this.masterService.getTimeBands(apiUrl).subscribe(
        (data: Array<any>) => {
          this.visaGroupList = data;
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
  allocateslotformSubmit(): any {
    try {
      if (this.utilityService.momentInstance(this.allocateslotform.value['fromDate']).
      diff(moment(this.allocateslotform.value['toDate']), 'days') > 0) {
        this.utilityService.toastDisplay('error', '"To Date" shouldnot be less than "From Date"');
        return;
      }
      if (!this.allocateslotform.valid) {
        return;
      }
      const dataToSend = {
        fromDate: this.utilityService.momentInstance(this.allocateslotform.value.fromDate).format('YYYY-MM-DD'),
        toDate: this.utilityService.momentInstance(this.allocateslotform.value.toDate).format('YYYY-MM-DD'),
        allocationCategory: this.allocateslotform.value.allocationCategory,
        refDate: this.allocateslotform.value.refDate,
        seatCount: this.allocateslotform.value.seatCount,
        timeBands: this.allocateslotform.value.timeBands,
        visaGroup: this.allocateslotform.value.visaGroup
      };

      this.subs.sink = this.masterService.postCall(AppConstants.API_URL.allocateSlot, dataToSend).subscribe(
        (response: any) => {
          if (response.includes('Successfully')) {
            this.utilityService.toastDisplay('success', response);
          } else {
            this.utilityService.toastDisplay('error', response);
          }
        },
        (error) => {
          this.allocateslotform.controls.captcha.setValue(null);
          this.allocateslotform.get('captcha').updateValueAndValidity();
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * clears the form
   * @param allocateslotform  -form component
   */
  clearForm(allocateslotform: FormGroup) {
    allocateslotform.reset();
    this.timeBandId = null;
    this.refDateFlag = true;
  }

  /**
   * Add date
   * @param type  -data type
   * @param event - event
   */
  addReferenceDate(type: string, event: MatDatepickerInputEvent<Date>) {
    if (this.allocateslotform.get('refDate').value) {
      this.allocateslotform.get('visaGroup').clearValidators();
      this.allocateslotform.get('allocationCategory').clearValidators();
      this.allocateslotform.get('timeBands').clearValidators();
      this.allocateslotform.get('seatCount').clearValidators();
      this.allocateslotform.get('visaGroup').updateValueAndValidity();
      this.allocateslotform.get('allocationCategory').updateValueAndValidity();
      this.allocateslotform.get('timeBands').updateValueAndValidity();
      this.allocateslotform.get('seatCount').updateValueAndValidity();
      this.refDateFlag = false;
    } else {
      this.refDateFlag = true;
      this.allocateslotform.get('visaGroup').setValidators(Validators.required);
      this.allocateslotform.get('allocationCategory').setValidators(Validators.required);
      this.allocateslotform.get('timeBands').setValidators(Validators.required);
      this.allocateslotform.get('seatCount').setValidators(Validators.required);
      this.allocateslotform.get('visaGroup').updateValueAndValidity();
      this.allocateslotform.get('allocationCategory').updateValueAndValidity();
      this.allocateslotform.get('timeBands').updateValueAndValidity();
      this.allocateslotform.get('seatCount').updateValueAndValidity();
    }
  }
}
