import { Component, OnInit, Output, EventEmitter, ElementRef, ViewChild, Input, OnDestroy } from '@angular/core';

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'infinite-scroll',
  template: `<ng-content></ng-content>
    <div #anchor></div>`
})
export class InfiniteScrollComponent implements OnInit, OnDestroy {
  @Input() options: any = {};
  @Output() scrolled: any = new EventEmitter();
  @ViewChild('anchor', { static: true }) anchor: ElementRef<HTMLElement>;

  private observer: IntersectionObserver;

  constructor(private host: ElementRef) {}

  get element(): any {
    return this.host.nativeElement;
  }

  /**
   * This method observe changes in the intersection of a target element and emit event
   */
  ngOnInit(): void {
    const options = {
      root: this.isHostScrollable() ? this.host.nativeElement : null,
      ...this.options
    };

    this.observer = new IntersectionObserver(([entry]) => {
      // tslint:disable-next-line: no-unused-expression
      entry.isIntersecting && this.scrolled.emit();
    }, options);

    this.observer.observe(this.anchor.nativeElement);
  }

  /**
   * This methodreturn boolean after checks the overflow property of the element
   */
  private isHostScrollable(): boolean {
    const style = window.getComputedStyle(this.element);

    return style.getPropertyValue('overflow') === 'auto' || style.getPropertyValue('overflow-y') === 'scroll';
  }

  /**
   * destroy the observer
   */
  ngOnDestroy(): void {
    this.observer.disconnect();
  }
}
