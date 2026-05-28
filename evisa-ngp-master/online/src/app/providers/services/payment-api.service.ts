import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';
import { HttpService } from '@utilities/services/http.service';
import { Constants } from '@models/constants';
import { NGXLogger } from 'ngx-logger';

@Injectable({
  providedIn: 'root'
})
export class PaymentApiService {
  private paymentDataObserable: any = new BehaviorSubject<any>([]);
  paymentData: any = this.paymentDataObserable.asObservable();

  private paymentConfirmObserable: any = new BehaviorSubject<any>(false);
  paymentConfirm: any = this.paymentConfirmObserable.asObservable();

  private authorisedObserable: any = new BehaviorSubject<any>(true);
  authorizationCheck: any = this.authorisedObserable.asObservable();

  constructor(private httpClient: HttpClient, private http: HttpService, private logger: NGXLogger) {}

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  /**
   * observable to update payment data
   * @param data - data
   */
  updatePaymentData(data: object): void {
    this.paymentDataObserable.next(data);
  }

  /**
   * observable to update payment confirmation
   * @param data - data
   */
  updatePaymentConfirmation(data): void {
    this.paymentConfirmObserable.next(data);
  }

  /**
   * observable to update authorisation check
   * @param data - data
   */
  updateAuthorisationCheck(data): void {
    this.authorisedObserable.next(data);
  }

  /**
   * This method will submit payment to server
   * @param data - data
   */
  async submitPayment(data): Promise<any> {
    try {
      const response = await this.http
        .doPost(Constants.api.submitPayment, data)
        .toPromise()
        .catch((err) => {
          throw err;
        });
      return response;
    } catch (error) {
      this.logger.error(`Error Status: ${error.status}\nMessage: ${error.message} : ${error.error.data}`, error);
    }
  }
}
