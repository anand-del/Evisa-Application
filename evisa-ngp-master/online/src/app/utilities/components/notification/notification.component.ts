import { Component, OnChanges, Input } from '@angular/core';

@Component({
  selector: 'app-notification',
  templateUrl: './notification.component.html'
})
export class NotificationComponent implements OnChanges {
  @Input() receivedMessage: any;
  showMessage: boolean;
  constructor() {
    this.showMessage = false;
  }

  /**
   * A callback method that is invoked if any data-bound properties change
   */
  ngOnChanges(): void {
    this.showMessage = true;
    const duration = this.receivedMessage.linkPath ? 10000 : 5000;
    setTimeout(() => {
      this.showMessage = false;
    }, duration);
  }
}
