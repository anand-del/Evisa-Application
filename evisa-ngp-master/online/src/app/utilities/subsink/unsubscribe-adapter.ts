import { OnDestroy, Component } from '@angular/core';
import { SubSink } from '@utilities/subsink/sub-sink';

// tslint:disable-next-line:use-component-selector
@Component({
  template: ``
})
/**
 * A class that automatically unsubscribes all observables when the object gets destroyed
 */
// tslint:disable-next-line:component-class-suffix
export class UnsubscribeOnDestroyAdapter implements OnDestroy {
  /**
   * The subscription sink object that stores all subscriptions
   */
  subs: any = new SubSink();

  /**
   * The lifecycle hook that unsubscribes all subscriptions when the component / object gets destroyed
   */
  ngOnDestroy(): void {
    this.subs?.unsubscribe();
  }
}
