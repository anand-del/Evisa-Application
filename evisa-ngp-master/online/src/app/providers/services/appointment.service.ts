import * as jwt_decode from 'jwt-decode';
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { HttpService } from '@app/utilities/services/http.service';
import { Constants } from '@app/models/constants';

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {

    constructor(
        private httpService: HttpService
      ) {}


  /**
   * This method will fetch available slots
   */
  async getAvailableSlots(visaCategoryId, visaTypeId, count, startDate, endDate, client, applicantAplhaId, applicantGroupAplhaId) {
    try {
      const response = await this.httpService
        .doGet(Constants.api.getSlots, new HttpParams().set('visaCategoryId', visaCategoryId).set('visaTypeId', visaTypeId).
        set('count', count).set('fromDate', startDate)
        .set('toDate', endDate)
        .set('client', client)
        .set('applicantAplhaId', applicantAplhaId)
        .set('applicantGroupAplhaId', applicantGroupAplhaId))
        .toPromise()
        .catch((err) => {
          throw err;
        });
      return response.availableSlots[1];
    } catch (error) {
      // this.logger.error(`Error Status: ${error.status}\nMessage: ${error.message} : ${error.error.data}`, error);
    }
  }

  /**
   * This method will fetch earliest slots
   */
  async getAEarliestSlots() {
    return await this.httpService
      .doGet(Constants.api.getSlots, new HttpParams().set('visaCategoryId', '1').set('fromDate', '2022-08-20'))
      .subscribe(data => {});
  }

/**
 * This method will fetch available slots
 */

    async scheduleAppointment(data) {
      try {
        const response = await this.httpService
        .doPost(Constants.api.scheduleAppointment, data)
        .toPromise()
        .catch((err) => {
          throw err;
        });
        return response;
      } catch (error) {
        // this.logger.error(`Error Status: ${error.status}\nMessage: ${error.message} : ${error.error.data}`, error);
      }
    }
}
