import { ChangeDetectorRef, Component, OnInit, ViewChild, AfterViewInit, AfterViewChecked } from '@angular/core';
import { SessionService } from '@app/providers/services/session.service';
import { environment } from '@environments/environment';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { BaseFormComponent } from '@components/base-form/base-form.component';
import { Calendar, CalendarOptions, FullCalendarComponent } from '@fullcalendar/angular';
import moment from 'moment';
import { throwError } from 'rxjs';
import {
  Constants, PRIMELONGUE_CODES, PRIMELONGUE_VASCODE, PRIMETIME_VASCODE, PRIMETIME_CODES, PRIMETIME_PREMIUMLOUNGE,
  WALKIN_CODES, STORAGE_KEYS
} from '@models/constants';
import { UtilityService } from '@app/utilities/services/utility.service';
import { VasList, AvailableSlots } from '@app/models/interfaces';
import { HttpClient, HttpParams } from '@angular/common/http';
import { AppointmentService } from '@app/providers/services/appointment.service';
declare const $: any;
const trLimit = 4;

@Component({
  selector: 'app-book-appointment',
  templateUrl: './book-appointment.component.html',
  styleUrls: ['./book-appointment.component.css']
})
export class BookAppointmentComponent extends BaseFormComponent implements OnInit, AfterViewInit, AfterViewChecked {
  @ViewChild('fullcalendar', { static: false }) calendarComponent!: FullCalendarComponent;
  startDate!: string;
  endDate!: string;
  allowedDates: Array<[]>;
  selectedDate: any;
  selectedTime: any;
  selectedAllocationId: any;
  timeSlots: any;
  cloneSlots: Array<any>;
  availableSlots: Array<any> = [];
  tableRowCount: number;
  slotBracketSize!: number;
  notStandardCode: Array<string>;
  walkinCode = WALKIN_CODES;
  primeTimeCode = PRIMETIME_CODES;
  primeLongueCode = PRIMELONGUE_CODES;
  increaseSlotBy: number;
  currentApplications: Array<any> = [];
  showError: boolean;
  calendarApi!: Calendar;
  slotsErr: any;
  selectedtotalSeats:any
  selectedremainingSeats:any

  calendarOptions: CalendarOptions = {
    showNonCurrentDates: false,
    fixedWeekCount: false,
    initialView: 'dayGridMonth',
    firstDay: 1,
    validRange: {
      start: moment().startOf('month').format('YYYY-MM-DD'),
      end: moment().add(environment.slotDaysEnabled, 'days').endOf('month').format('YYYY-MM-DD')
    },
    editable: false,
    dateClick: this.handleDateClick.bind(this) // bind is important!
  };


  constructor(public sessionService: SessionService, private cd: ChangeDetectorRef,
    private appointmentService: AppointmentService, private routerService: Router) {
    super();
    this.tableRowCount = 0;
    this.increaseSlotBy = 1 + trLimit;
    this.notStandardCode = [...this.primeLongueCode, ...this.walkinCode];

    this.subs.sink = this.routerService.events.pipe(filter((event: any) => event instanceof NavigationEnd)).subscribe(() => {
      this.initBaseForm(Constants.modules.BOOK_APPOINTMENT);
    });
  }

  /**
   * This method will initialize the methods
   */
  ngOnInit(): void {
    this.getApplicants();
    if (sessionStorage.isReschedule == 'true') {
      document.querySelector('body').classList.add('linkDisable');
    } else {
      document.querySelector('body').classList.remove('linkDisable');
    }
    
    // this.getAvailableSlots();
    this.calendarOptions.locale = this.sessionService.appCultureCode;
    const sessionService = this.sessionService.applicantService;
    const filteredData = sessionService?.filter((service: any) => {
      return service.timeslot === 'timeslot';
    });
    //  this.slotService = filteredData?.length > 0 ? filteredData : [];

  }

  /**
   *  This method will fetch the total applicants list
   */
  async getApplicants(): Promise<void> {
    this.currentApplications = await this.httpService
      .doGet(Constants.api.applicantList, new HttpParams().set('applicantGroupAlphId', this.sessionService.applicantGroupAplhaId))
      .toPromise()
      .catch((err) => this.logger.error(err));
    this.sessionService.setStorageValue('applicantGroupId', this.currentApplications[0].applicantGroupNumId);
    this.sessionService.setStorageValue('expiryDate', this.currentApplications[0].expiryDate);
  }

  /**
   * This method will fetch available slots
   */
  async getAvailableSlots(startDate, endDate): Promise<void> {
    const response: Array<AvailableSlots> = await this.appointmentService.getAvailableSlots
      (this.sessionService.currentApplicantVisaCat, this.sessionService.currentApplicantVisaType, this.currentApplications.length,
        startDate, endDate, this.sessionService.tenent, this.sessionService.applicantAplhaId, this.sessionService.applicantGroupAplhaId);
    if (response && response.length > 0 && response[0].date != null) {
      this.disableCalendarDates(response);
    } else {
      this.slotsErr = response[0].error.description;
      return;
    }
  }

  /**
   * Called after view rendered
   */
  ngAfterViewChecked(): void {
    this.calendarApi = this.calendarComponent.getApi();
  }

  /**
   * Called after view init
   */
  async ngAfterViewInit(): Promise<void> {
    try {
      // this.setupRangeAndDate();
      // await this.initFocus();
      this.getApplicants();
      this.sessionService.getAppointmentDetails() ? await this.initFocus() : this.setupRangeAndDate();
      const appointmentDetails = this.sessionService.getAppointmentDetails();
      await this.getApplicants();
      if (appointmentDetails) {
        // this.startDate = this.utilityService.momentInstance(appointmentDetails?.date).format('YYYY-MM-DD');
        if (this.utilityService.momentInstance(appointmentDetails?.date).isAfter(this.utilityService.momentInstance().endOf('month'))) {
          this.startDate = this.utilityService.momentInstance(appointmentDetails?.date).startOf('month').format('YYYY-MM-DD');
        } else {
          this.startDate = this.utilityService.momentInstance().add(0, 'days').format('YYYY-MM-DD');
        }
        this.endDate = localStorage.getItem('expiryDate');
        this.getAvailableSlots(this.startDate, this.endDate);
      } else {
        this.startDate = this.utilityService.momentInstance().add(0, 'days').format('YYYY-MM-DD');
        this.endDate = localStorage.getItem('expiryDate');
        this.getAvailableSlots(this.startDate, this.endDate);
      }
      await this.getAvailableSlots(this.startDate, this.endDate);

      //  this.loadAppointmentSlots();
      $('.fc-prev-button').click(() => {
        // this.selectedDate = null;
        setTimeout(() => {
          $('td.date-availiable > .active').removeClass('active');
        });
        this.selectedDate = null;
        // this.sessionService.clearAppointmentDetail();
        if (
          this.utilityService.momentInstance(this.calendarApi.view.activeStart).isBefore(this.utilityService.momentInstance()) &&
          this.utilityService.momentInstance(this.calendarApi.view.activeStart).isSame(new Date(), 'month')
        ) {
          this.startDate = this.utilityService.momentInstance().add(0, 'days').format('YYYY-MM-DD hh:mm:ss');
        } else {
          this.startDate = this.utilityService.momentInstance(this.calendarApi.view.activeStart).format('YYYY-MM-DD hh:mm:ss');
        }
        this.endDate = localStorage.getItem('expiryDate');
        this.getAvailableSlots(this.startDate, this.endDate);
        // this.loadAppointmentSlots();
      });
      $('.fc-next-button').click(() => {
        setTimeout(() => {
          $('td.date-availiable > .active').removeClass('active');
        });
        this.selectedDate = null;
        // this.sessionService.clearAppointmentDetail();
        this.startDate = this.utilityService.momentInstance(this.calendarApi.view.activeStart).format('YYYY-MM-DD hh:mm:ss');
        this.endDate = localStorage.getItem('expiryDate');
        this.getAvailableSlots(this.startDate, this.endDate);

        // this.loadAppointmentSlots();
      });
    } catch (error) {
      console.log(error);
    }
  }

  /**
   * Sets initial focus to selected month if date is already selected. Added as part of trello #199
   */
  private initFocus(): any {
    try {
      return new Promise((resolve) => {
        const appointmentDetails = this.sessionService.getAppointmentDetails();
        if (!appointmentDetails) {
          resolve(true);
          return;
        }
        this.selectedDate = appointmentDetails.date;
        const diff = this.utilityService.momentInstance(appointmentDetails.date).month() - this.utilityService.momentInstance().month();
        for (let i = 0; i < diff; i++) {
          $('.fc-next-button').click();
        }
        resolve(true);
      });
    } catch (error) {
      console.log(error);
    }
  }

  /**
   * This method setup start and end date for calendar and set start and end date for month
   */
  setupRangeAndDate(): void {
    try {
      const latestSlot = this.sessionService.latestSlotAvailiable;
      const monthDifference: number =
        Number(this.utilityService.momentInstance(latestSlot, 'DD/MM/YYYY').format('MM')) -
        Number(this.utilityService.momentInstance().format('MM'));

      if (monthDifference > 0) {
        this.startDate = this.utilityService.momentInstance().add(monthDifference, 'months').startOf('month').
          format('YYYY-MM-DD hh:mm:ss');
      } else {
        this.startDate = this.utilityService.momentInstance().add(monthDifference, 'months').add(1, 'days').
          format('YYYY-MM-DD hh:mm:ss');
      }
      this.endDate = this.utilityService.momentInstance().add(monthDifference, 'months').endOf('month').
        format('YYYY-MM-DD hh:mm:ss');

      for (let i = 0; i < monthDifference; i++) {
        $('.fc-next-button').click();
      }
    } catch (e) {
      console.log(e);
    }
  }

  /**
   * This method return format date to 2020-07-30
   * @param input date value
   */
  formatDate(key: string, input: string): string {
    const datePart = input.split('/');
    const month = datePart[0];
    const day = datePart[1];
    const year = datePart[2];
    return year + key + month + key + day;
  }

  /**
   * This method disable calendar dates for particular month
   * @param dates the dates object
   */
  disableCalendarDates(dates: Array<any>): void {
    this.calendarOptions.events = [];
    this.allowedDates = [];
    const datesArr: Array<any> = [];
    dates.forEach((value: any): any => {
      if (!value.date) {
        return false;
      }
      const dateObj = {
        start: this.formatDate('-', value.date), // 07/30/2020
        end: this.formatDate('-', value.date),
        allDay: true,
        editable: false,
        className: ['availiable'],
        otherRespose: value,
        title: 'availiable'
      };
      datesArr.push(dateObj);
    });
    this.allowedDates = datesArr;
    this.calendarOptions.events = datesArr;
    setTimeout(() => {
      $('.availiable').parents('.fc-day').addClass('date-availiable');
    }, 1000);
    this.detectChanges();
  }

  /**
   * This method will detect the changes
   */
  detectChanges() {
    this.cd.detectChanges();
  }

  /**
   * This method handle date click
   */
  async handleDateClick(event: any): Promise<any> {
    const cloneDate = this.allowedDates;
    const checIfAllowed: any = cloneDate.filter((dates: any) => {
      if (dates.start === event.dateStr) {
        return true;
      } else {
        return false;
      }
    });
    if (checIfAllowed.length > 0) {
      this.showTimeSlots(checIfAllowed[0]);
    }
  }


  /**
   * This method will call to timeslot for particular date
   * @param date date for which timeslot need to be fetch
   */
  async showTimeSlots(checIfAllowed: any): Promise<void> {
    const date = checIfAllowed.start;
    $('td.date-availiable > .active').removeClass('active');
    $(`td[data-date="${date}"]`).children().addClass('active');
    this.selectedDate = date;
    const timeslots = await this.generateTimeSlots(checIfAllowed.otherRespose.counters);
    this.timeSlots = timeslots;
    this.cloneSlots = await this.constructSlotWiseData(checIfAllowed.otherRespose.counters);
    this.availableSlots = this.cloneSlots;

    this.tableRowCount = this.availableSlots?.length;
    setTimeout(() => {
      if (this.availableSlots.length < this.slotBracketSize) {
        this.slotBracketSize = this.availableSlots.length;
      }
      this.detectChanges();
      this.showTopOnes();
    }, 1000);
  }

  /**
   * This method will generate slots
   */
  generateTimeSlots(counters: any): any {
    return new Promise((resolve, reject) => {
      const slotsAray: Array<any> = [];
      counters.map((slots: any, index: number) => {
        slots.groups.map((slotgroup: any) => {
          slotgroup.timeSlots.map(async (timeslot: any) => {
            const splitSlot = timeslot.timeSlot.split('-');
            const splitTime = Number(splitSlot[0].split(':')[0]);
            let slotTypeVal;
            let slotTime = splitSlot[0];
            let splitTimeEnd = splitSlot[1];
            if (splitTime < 12) {
              slotTypeVal = 'Morning';
              slotTime = splitSlot[0].split(':')[0].length > 1 ? splitSlot[0] : '0' + splitSlot[0];
              splitTimeEnd = splitSlot[1].split(':')[0].length > 1 ? splitSlot[1] : '0' + splitSlot[1];
            } else if (splitTime < 18) {
              slotTypeVal = 'Afternoon';
            } else {
              slotTypeVal = 'Evening';
            }
            slotsAray.push({ time: slotTime, slotType: slotTypeVal, range: `${slotTime}-${splitTimeEnd}` });
            if (index === counters.length - 1) {
              slotsAray.reduceRight((acc: any, obj, i) => {
                acc[obj.time] ? slotsAray.splice(i, 1) : (acc[obj.time] = true);
                return acc;
              }, Object.create(null));
              await slotsAray.sort((a: any, b: any) => Number(a.time.replace(/:/g, '')) - Number(b.time.replace(/:/g, '')));
              resolve(slotsAray);
            }
          });
        });
      });
    });
  }

  /**
   * Creates new data for UI display
   * @param currentDateCounters - List of counters
   */
  async constructSlotWiseData(currentDateCounters: Array<any>): Promise<any> {
    try {
      const constructedData = [];
      const allstandard = await this.extractStandardSlots(currentDateCounters);
      // const primeTime = await this.extractTimeSlots(currentDateCounters, this.primeTimeCode);
      // const allpremiumLounge = await this.extractTimeSlots(currentDateCounters, this.primeLongueCode);
      // const primeTime = await this.extractSlotByTypeAndCondition(allstandard, 'prime');
      const standard = await this.extractSlotByTypeAndCondition(allstandard, 'normal');
      // const premiumprimeTime = await this.extractSlotByTypeAndCondition(allpremiumLounge, 'prime');
      // const premiumLounge = await this.extractSlotByTypeAndCondition(allpremiumLounge, 'normal');
      for (const staticSlot of this.timeSlots) {
        const type = { time: null, st: null, pt: null, pl: null, slotType: null, ptpl: null };
        (type.slotType = staticSlot.slotType), (type.time = staticSlot.time);
        type.st = this.checkIfSlotExistsForCategory(staticSlot.range, standard);
        // type.pt = this.checkIfSlotExistsForCategory(staticSlot.range, primeTime);
        // type.pl = this.checkIfSlotExistsForCategory(staticSlot.range, premiumLounge);
        // type.ptpl = this.checkIfSlotExistsForCategory(staticSlot.range, premiumprimeTime);
        constructedData.push(type);
      }
      for (const i in constructedData) {
        if (constructedData[i].st === undefined && constructedData[i].pt === undefined && constructedData[i].pl === undefined) {
          delete constructedData[i];
        }
      }
      return constructedData.filter((el) => {
        return el != null;
      });
    } catch (error) {
      console.log(error);
    }
  }


  /**
   * Extracts standard counter based on category code
   * @param counters - Array of counters
   * @param categoryCode - Category code to be searched
   */
  private async extractStandardSlots(counters: Array<any>): Promise<any> {
    try {
      const newvar = counters.find((ct) => {
        return this.notStandardCode.indexOf(ct.categoryCode) === -1;
      });
      let mapped;
      if (newvar) {
        mapped = await this.alterMappedData(newvar.groups[0].timeSlots);
      }
      return newvar ? mapped : [];
    } catch (error) {
      throw error;
    }
  }

  /**
   * This method filter the walkin data
   * @param data array of object
   */
  alterMappedData(providedata: any): any {
    return new Promise((resolve) => {
      const data = providedata.map((counter: any) => {
        const alterTime = counter.timeSlot.split('-'); // 9:30-9:45
        const oneVal = ('0' + alterTime[0].split(':')[0]).slice(-2);
        const newOne = oneVal + ':' + alterTime[0].split(':')[1];
        const twoVal = ('0' + alterTime[1].split(':')[0]).slice(-2);
        const newTwo = twoVal + ':' + alterTime[1].split(':')[1];
        counter.timeSlot = newOne + '-' + newTwo;
        return counter;
      });
      resolve(data);
    });
  }

  /**
   * Check if data is available for passed time slot. Returns slot if available else null;
   * @param timeSlot - Time slot for which data needs to be extracted.
   * @param timeSlots - List of time-slots along with data
   */
  private checkIfSlotExistsForCategory(timeSlot: string, timeSlots: Array<any>): any {
    try {
      const slot = timeSlots.find((data) => {
        return String(data.timeSlot).split(' ').join('') === timeSlot.split(' ').join('');
      }); // TODO: For removing whitespaces if any
      return slot;
    } catch (error) {
      throw error;
    }
  }

  /**
   * This method extract slot by type and condition
   * @param counters counters
   */
  private async extractSlotByTypeAndCondition(counters: any, condition: string): Promise<any> {
    try {
      return counters.filter((slots: any) => {
        if (condition === 'prime') {
          return slots.slotType === 'Primetime';
        } else {
          return slots.slotType !== 'Primetime';
        }
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * This method remove d-none and hidden-item from tr
   * it works on tr index
   */
  showTopOnes(action?: string): void {
    if (this.availableSlots?.length <= this.slotBracketSize) {
      return;
    }
    if (this.utilityService.strictCompare(action, 'add')) {
      this.slotBracketSize = this.slotBracketSize + this.increaseSlotBy;
      if (this.slotBracketSize > this.availableSlots.length) {
        this.slotBracketSize = this.availableSlots.length;
      }
    }
    this.detectChanges();
  }

  /**
   * This method will fetch earliest slots
   */
  async getAEarliestSlots() {
    this.appointmentService.getAEarliestSlots();
  }



  /**
   * This method handle previous route
   */
  async routePrevious(): Promise<void> {
    super.routePrevious();
  }

  /**
   * This method handle previous route
   */

  async routeNext(): Promise<void> {
    try {
      if (this.selectedDate && this.selectedTime) {
        this.showError = false;
        this.sessionService.setStorageValue('selectedDate', this.selectedDate);
        this.sessionService.setStorageValue('selectedTime', this.selectedTime);
        this.sessionService.setStorageValue('selectedAllocationId', this.selectedAllocationId);
        this.sessionService.setStorageValue('selectedtotalSeats', this.selectedtotalSeats);
        this.sessionService.setStorageValue('selectedremainingSeats', this.selectedremainingSeats);
        if (sessionStorage.isReschedule !== 'true') {
          const params = {
            applicationAlphaId: this.currentApplications[0].applicationAlphId,
            date: this.selectedDate,
            time: this.selectedTime,
            isDraft: false,
            stage: 'Disclaimer'
          };
          const response = await this.httpService
            .doPost(Constants.api.bookAppointment, params)
            .toPromise()
            .catch((err) => throwError(err));
          super.routeNext();
        } else {
          const params = {
            applicantGroupId: Number(this.sessionService.getStorageValue('applicantGroupId')),
            allocationId: this.sessionService.getStorageValue('selectedAllocationId'),
            emailId: this.sessionService.getStorageValue('email_id'),
            appointmentDate: this.sessionService.getStorageValue('selectedDate'),
            timeOfAppointment: this.sessionService.getStorageValue('selectedTime'),
            applicationAlphId: sessionStorage.getItem('applicant_alpha_id')
          };
          const response = await this.httpService
            .doPost(Constants.api.rescheduleAppointment, params)
            .toPromise()
            .catch((err) => throwError(err));
          document.querySelector('body').classList.remove('linkDisable');
          if (response.isRescheduled === true) {
            this.commonService.showAlertBar(this.commonService.transalte('commonSections.messages.successMessages.message2'), false);
            this.commonService.routeToDashboard();
          } else {
            this.commonService.showAlertBar(response.error.description, false);
            this.commonService.routeToDashboard();
          }
        }
      } else {
        this.showError = true;
      }
    } catch (error) {
      this.logger.error(`Error Status: ${error.status}\nMessage: ${error.message}`);
    }
  }
}
