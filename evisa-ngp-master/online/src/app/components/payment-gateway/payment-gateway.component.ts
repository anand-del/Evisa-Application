import { Component, OnInit, NgZone, ElementRef } from '@angular/core';
import { PaymentApiService } from '@providers/services/payment-api.service';
import { ROUTE_NAMES, Constants, VALIDATIONS, ERRORS } from '@models/constants';
import { MatDialog } from '@angular/material/dialog';
import { BaseNonDynamicComponent } from '@components/base-non-dynamic/base-non-dynamic.component';
import { CkoFrames } from '@components/payment-gateway/frames';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';

declare const AdyenCheckout: any;

@Component({
  selector: 'app-payment-gateway',
  templateUrl: './payment-gateway.component.html'
})

// tslint:disable: no-angle-bracket-type-assertion
// tslint:disable: whitespace
export class PaymentGatewayComponent extends BaseNonDynamicComponent implements OnInit {
  // tslint:disable-next-line: variable-name
  private Frames: any = undefined;
  private errors: any = {};
  public cardToken: string;
  showCheckout: boolean;
  showAdyen: boolean;
  addressForm: FormGroup;
  scope: any;
  thisScope: any = this;
  CONSTANTS: any = Constants;

  constructor(
    private apiService: PaymentApiService,
    public dialog: MatDialog,
    private ngZone: NgZone,
    private elementRef: ElementRef,
    private formBuilder: FormBuilder,
    private translate: TranslateService
  ) {
    super();

    translate.get('paymentGateway.messages.errorMessages.message1').subscribe((text: string) => {
      this.errors['card-number'] = text;
    });
    translate.get('paymentGateway.messages.errorMessages.message2').subscribe((text: string) => {
      this.errors['expiry-date'] = text;
    });
    translate.get('paymentGateway.messages.errorMessages.message3').subscribe((text: string) => {
      this.errors['cvv'] = text;
    });
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.utilityService.disableBrowswerBack();
    this.showCheckout = false;
    this.showAdyen = false;
    this.createAddressForm();
    this.subs.sink = this.apiService.paymentData.subscribe((data: any) => {
      if (this.utilityService.strictCompare(data.pgProvider, Constants.PAYMENT_GATEWAY.checkout)) {
        this.showCheckout = true;
        this.loadCheckout(data);
      } else if (this.utilityService.strictCompare(data.pgProvider, Constants.PAYMENT_GATEWAY.adyen)) {
        this.showAdyen = true;
        this.loadAdyen(data);
      }
    });
  }

  /**
   * This method will initialize the address form
   */
  createAddressForm(): void {
    this.addressForm = this.formBuilder.group({
      isdCode: [
        '',
        Validators.compose([Validators.required, Validators.pattern(VALIDATIONS.isdCode), Validators.minLength(1), Validators.maxLength(6)])
      ],
      contactNumber: [
        (this.sessionService.getValue('primary_mobile_number', false) &&
          String(this.sessionService.getValue('primary_mobile_number', false))) ||
          '',
        Validators.compose([
          Validators.required,
          Validators.pattern(VALIDATIONS.contactNumber),
          Validators.minLength(7),
          Validators.maxLength(12)
        ])
      ],
      email: [
        this.sessionService.getValue('primary_email_id', false) || '',
        Validators.compose([Validators.required, Validators.pattern(VALIDATIONS.email_caps_allowed)])
      ],
      streetAddress: ['', Validators.compose([Validators.required, Validators.pattern(VALIDATIONS.address)])],
      countryName: [
        '',
        Validators.compose([
          Validators.required,
          Validators.pattern(VALIDATIONS.cityPattern),
          Validators.minLength(1),
          Validators.maxLength(40)
        ])
      ],
      postalCode: [
        '',
        Validators.compose([
          Validators.required,
          Validators.pattern(VALIDATIONS.postalCode),
          Validators.minLength(1),
          Validators.maxLength(9)
        ])
      ],
      stateName: [
        '',
        Validators.compose([
          Validators.required,
          Validators.pattern(VALIDATIONS.cityPattern),
          Validators.minLength(1),
          Validators.maxLength(40)
        ])
      ],
      cityName: [
        '',
        Validators.compose([
          Validators.required,
          Validators.pattern(VALIDATIONS.cityPattern),
          Validators.minLength(1),
          Validators.maxLength(40)
        ])
      ]
    });

    this.commonService.getISDCode({ value: 'isdCode' }).then((isdCode: any) => {
      if (isdCode) {
        this.addressForm.patchValue({ isdCode });
      } else {
        this.sessionService.getValue('country_code', false);
      }
    });
  }

  /** Checkout code started */
  loadCheckout(data: any): void {
    // this.loadExternalScript('https://cdn.checkout.com/js/framesv2.min.js').then((result) => {
    this.Frames = new CkoFrames({
      publicKey: data?.publicKey,
      debug: true,
      cardValidationChanged: this.onCardValidationChanged.bind(this),
      frameValidationChanged: this.onValidationChanged.bind(this),
      cardTokenizationFailed: this.onCardTokenizationFailed.bind(this),
      paymentMethodChanged: this.onPaymentMethodChanged.bind(this)
    });
    this.Frames.init();
    // }).catch((err) => {
    //   console.log('er>>>>>...', err);
    // });
  }

  /**
   * This method will load external script required for payment gateway
   * @param scriptUrl script url
   */
  loadExternalScript(scriptUrl: string, integrity?: any, crossOrigin?: any): any {
    return new Promise((resolve: any, reject: any) => {
      const scriptElement = document.createElement('script');
      scriptElement.src = scriptUrl;
      if (integrity) {
        scriptElement.integrity = integrity;
      }
      if (crossOrigin) {
        scriptElement.crossOrigin = crossOrigin;
      }
      scriptElement.onload = resolve;
      document.body.appendChild(scriptElement);
    });
  }

  /**
   * This method will generate logos
   */
  generateLogos(): object {
    // tslint:disable-next-line: prefer-const
    let logos = {};
    logos['card-number'] = {
      src: 'card',
      alt: 'card number logo'
    };
    logos['expiry-date'] = {
      src: 'exp-date',
      alt: 'expiry date logo'
    };
    logos['cvv'] = {
      src: 'cvv',
      alt: 'cvv logo'
    };
    return logos;
  }

  /**
   * This method will be called on initiating the payment
   */
  async pay(): Promise<void> {
    if (this.addressForm.invalid) {
      const nativeElement = document.getElementById('addressArea');
      nativeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      this.touchAllFields(this.addressForm);
      return;
    }
    const payload = await this.Frames.getTokenisedCard();
    this.cardToken = 'The card token: ' + payload.token;

    this.makePayment(payload)
      .then((action: any) => {
        // INFO: added condition to show decline msg on payment gateway call in case of api failure
        if (
          (typeof action === 'string' && this.utilityService.strictCompare(action, Constants.PAYMENT_GATEWAY.apiTimeout)) ||
          this.utilityService.strictCompare(action.status, Constants.PAYMENT_GATEWAY.paymentDeclined)
        ) {
          this.commonService.onResponsesAlertBar({
            status: 'DECLINED',
            statusCode: 440,
            isError: true
          });
          return;
        }
        if (this.utilityService.strictCompare(action.status, Constants.PAYMENT_GATEWAY.checkoutPaymentStatus)) {
          this.apiService.updateAuthorisationCheck(true);
          window.location = action.redirectLink;
        } else {
          this.apiService.updateAuthorisationCheck(false);
        }
        this.apiService.updatePaymentConfirmation(true);
      })
      .catch((error) => {
        this.logger.error(error);
        throw Error(error);
      });
  }

  /**
   * Thsi method will enable the Payment Button only when the form is valid
   */
  onCardValidationChanged(event: any): void {
    const button = <HTMLInputElement>document.getElementById('pay-button');
    button.disabled = !this.Frames.getFrames().isCardValid();
  }

  /**
   * This method will validate entered card values on OnChange
   */
  onValidationChanged(event: any): void {
    const e = event.element;

    if (event.isValid || event.isEmpty) {
      if (this.utilityService.strictCompare(e, 'card-number') && !event.isEmpty) {
        this.showPaymentMethodIcon();
      }
      this.clearErrorIcon(e);
      this.clearErrorMessage(e);
    } else {
      if (this.utilityService.strictCompare(e, 'card-number')) {
        this.clearPaymentMethodIcon();
      }
      this.setDefaultErrorIcon(e);
      this.setErrorIcon(e);
      this.setErrorMessage(e);
    }
  }

  /**
   * This method will clear error messages
   */
  clearErrorMessage(el: any): void {
    const selector = '.error-message__' + el;
    const message = document.querySelector(selector);
    message.textContent = '';
  }

  /**
   * This method will set error messages
   */
  setErrorMessage(el: any): void {
    const selector = '.error-message__' + el;
    const message = document.querySelector(selector);
    message.textContent = this.errors[el];
  }

  /**
   * This method will set default error icons
   */
  setDefaultErrorIcon(el: any): void {
    const selector = 'icon-' + el;
    const logo = <HTMLInputElement>document.getElementById(selector);
    const logos = this.generateLogos();
    logo.setAttribute('src', this.getGlobalImagePath + '/card-icons/' + logos[el].src + '-error.svg');
    logo.setAttribute('alt', logos[el].alt);
  }

  /**
   * This method will set specific error related icons
   */
  setErrorIcon(el: any): void {
    const logo = <HTMLInputElement>document.getElementById('icon-' + el + '-error');
    logo.style.setProperty('display', 'block');
  }

  /**
   * This method will clear error icons
   */
  clearErrorIcon(el: any): void {
    const logo = <HTMLInputElement>document.getElementById('icon-' + el + '-error');
    logo.style.removeProperty('display');
  }

  /**
   * This method will clear payment related icon
   */
  clearPaymentMethodIcon(parent?: any): void {
    if (parent) {
      parent.classList.remove('show');
    }

    const logo = <HTMLInputElement>document.getElementById('logo-payment-method');
    logo.style.setProperty('display', 'none');
  }

  /**
   * This method will show payment related icon
   */
  showPaymentMethodIcon(parent?: any, pm?: any): void {
    if (parent) {
      parent.classList.add('show');
    }

    const logo = <HTMLInputElement>document.getElementById('logo-payment-method');
    if (pm) {
      const name = pm.toLowerCase();
      logo.setAttribute('src', this.getGlobalImagePath + '/card-icons/' + name + '.svg');
      logo.setAttribute('alt', pm || 'payment method');
    }
    logo.style.removeProperty('display');
  }

  /**
   * This method will be called when card token generation is failed
   */
  onCardTokenizationFailed(event: any): void {
    this.logger.error('CARD_TOKENIZATION_FAILED: %o', event);
    this.Frames.getFrames().enableSubmitForm();
  }

  /**
   * This method will be called on change of payment method
   */
  onPaymentMethodChanged(event: any): void {
    const pm = event.paymentMethod;
    const container = document.querySelector('.icon-container.payment-method');

    if (!pm) {
      this.clearPaymentMethodIcon(container);
    } else {
      this.clearErrorIcon('card-number');
      this.showPaymentMethodIcon(container, pm);
    }
  }
  /** Checkout code ended */

  /**
   * This method will make the payment of application
   * @param data - app data
   */
  async makePayment(data: any): Promise<any> {
    try {
      data['applicantGroupAlphId'] = this.sessionService.applicantGroupAplhaId;
      // data hardcoded for time being
      data['ipAddress'] = '102.34.22.67';
      data['currencyCode'] = this.sessionService.currencyCode;
      data['type'] = 'token';
      data['token'] = data.token;
      data['languageCode'] = this.sessionService.appLanguageCode;
      data['address'] = this.addressForm.value;
      data['address']['contactNumber'] = data['address']['isdCode'] + data['address']['contactNumber'];
      // @ts-ignore
      delete data['address']['isdCode'];
      return await this.apiService.submitPayment(data);
    } catch (error) {
      this.logger.error(error);
    }
  }

  /** Adyen code started */
  // tslint:disable-next-line: completed-docs
  makeDetailsCall(data: any): any {
    return null;
  }

  /**
   * This method will load the payment gateway
   * @param data - payment data
   */
  loadAdyen(data: any): void {
    const scripts = document.getElementsByTagName('script');
    // tslint:disable-next-line: prefer-for-of
    for (let i = 0; i < scripts.length; ++i) {
      if (scripts[i].getAttribute('src') != null && scripts[i].getAttribute('src').includes('checkout')) {
        scripts[i].parentNode.removeChild(scripts[i]);
      }
    }
    this.loadExternalScript(
      'https://checkoutshopper-live.adyen.com/checkoutshopper/sdk/3.6.0/adyen.js',
      'sha384-Ae3bpVd/uyREJxla2lRiuEXoYQA/WReCh/h1+sek9TFeq6iwAVBu9tDyMJNzpZHc',
      'anonymous'
    )
      .then((result: any) => {
        const configuration = {
          locale: data?.locale,
          environment: data?.env,
          originKey: data?.originKey
        };

        delete data?.pgProvider;
        delete data?.locale;
        delete data?.originKey;
        delete data?.env;
        delete data?.enableHPP;

        configuration['paymentMethodsResponse'] = data;
        const checkout = new AdyenCheckout(configuration);
        const dropin = checkout
          .create('dropin', {
            paymentMethodsConfiguration: {
              card: {
                // Example optional configuration for Cards
                hasHolderName: true,
                holderNameRequired: true,
                enableStoreDetails: true,
                // billingAddressRequired: true,
                hideCVC: false, // Change this to true to hide the CVC field for stored cards
                name: 'Credit or debit card'
              }
            },
            // tslint:disable-next-line: no-shadowed-variable
            onSubmit: (state: any, dropin: any) => {
              if (this.addressForm.invalid) {
                const nativeElement = document.getElementById('addressArea');
                nativeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                this.touchAllFields(this.addressForm);
                return;
              }
              this.makePayment(state.data)
                // Your function calling your server to make the /payments request
                .then((action: any) => {
                  if (this.utilityService.strictCompare(action.status, Constants.PAYMENT_GATEWAY.paymentDeclined)) {
                    this.commonService.onResponsesAlertBar({
                      status: 'DECLINED',
                      statusCode: 440,
                      isError: true
                    });
                    return;
                  }

                  if (this.utilityService.strictCompare(action.resultCode, Constants.PAYMENT_GATEWAY.adyenPaymentStatus)) {
                    this.apiService.updateAuthorisationCheck(true);
                  } else {
                    this.apiService.updateAuthorisationCheck(false);
                  }
                  this.apiService.updatePaymentConfirmation(true);
                  this.ngZone.run(() => {
                    this.commonService.routeToPostLoginModule(ROUTE_NAMES.PAYMENT_CONFIRMATION);
                  });
                  // need this for 3d card
                  /* if (this.utilityService.strictCompare(action.resultCode, Constants.PAYMENT_GATEWAY.adyenPaymentStatus)) {
                    this.commonService.routeToPostLoginModule(ROUTE_NAMES.PAYMENT_CONFIRMATION);
                  } else if (action.resultCode === 'RedirectShopper') {
                    dropin.handleAction(action);
                  } */
                  // dropin.handleAction(action); // For adtionla
                  // Drop-in handles the action object from the /payments response
                })
                .catch((error) => {
                  this.logger.error(error);
                  throw Error(error);
                });
            },
            // tslint:disable-next-line: no-shadowed-variable
            onAdditionalDetails: (state: any, dropin: any) => {
              this.makeDetailsCall(state.data)
                // Your function calling your server to make a /payments/details request
                .then((action: any) => {
                  dropin.handleAction(action);
                  // Drop-in handles the action object from the /payments/details response
                })
                .catch((error) => {
                  this.logger.error(error);
                  throw error;
                });
            }
          })
          .mount('#dropin');
      })
      .catch((err) => {
        this.logger.error(err);
      });
  }
  /** Adyen code ended */

  /**
   * This method will navigate user to review and payment screen
   */
  navigateBack(): void {
    this.commonService.routeToPostLoginModule(ROUTE_NAMES.REVIEW_AND_PAY);
  }

  /**
   * This method will validate length of stay based on visa category selected
   */
  checkAllZeros(event: any, form: FormGroup): void {
    try {
      if (Number(event.target.value) < 1) {
        form.get('contactNumber').markAsTouched({ onlySelf: true });
        form.get('contactNumber').setErrors({ min: true });
      } else {
        this.commonService.removeError(form.get('contactNumber'), 'min');
      }
    } catch (error) {
      this.logger.error('ERRORS.ERROR_OCCURED', error);
    }
  }
}
