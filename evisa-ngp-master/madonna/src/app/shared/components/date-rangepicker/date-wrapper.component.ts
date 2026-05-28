import { Component, Input, OnChanges, ViewChild } from '@angular/core';
import { ControlContainer, FormGroupDirective, FormGroup } from '@angular/forms';
import { DaterangepickerComponent } from 'ng2-daterangepicker';
import * as moment from 'moment';

@Component({
  selector: 'app-daterange-wrapper',
  templateUrl: './date-wrapper.component.html',
  viewProviders: [
    {
      provide: ControlContainer,
      useExisting: FormGroupDirective
    }
  ]
})
export class DateRangepickerComponent implements OnChanges {
  @Input() formGrp: FormGroup;
  @Input() controlName: string;
  @ViewChild(DaterangepickerComponent) private picker: DaterangepickerComponent;

  public options: any = {
    locale: { format: 'DD-MM-YYYY' },
    alwaysShowCalendars: false,
    ranges: {
      'Last Month': [moment().subtract(1, 'month'), moment()],
      'Last 2 Months': [moment().subtract(2, 'month'), moment()],
      'Last 3 Months': [moment().subtract(3, 'month'), moment()],
      'Last 4 Months': [moment().subtract(4, 'month'), moment()],
      'Last 5 Months': [moment().subtract(5, 'month'), moment()],
      'Last 6 Months': [moment().subtract(6, 'month'), moment()],
      'Last 12 Months': [moment().subtract(12, 'month'), moment()]
    }
  };

  /**
   * A callback method that is invoked if any data-bound properties change
   */
  ngOnChanges(): void {
    if (this.picker) {
      const setDates = this.formGrp.get(this.controlName).value.split(' - ');
      this.picker.datePicker.setStartDate(setDates[0]);
      this.picker.datePicker.setEndDate(setDates[1]);
    }
  }

  /**
   * this method is triggered on calendar apply click
   * @param event target event which has value of input
   */
  calendarApplied(event): void {
    this.formGrp.get(this.controlName).setValue(event.event.target.value);
  }
}
