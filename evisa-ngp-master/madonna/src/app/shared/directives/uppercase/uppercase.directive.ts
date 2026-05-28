import { Directive, ElementRef, HostListener } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appUppercase]'
})
export class UppercaseDirective {
  constructor(private elementRef: ElementRef, private control: NgControl) {}

  /**
   * Decorator that declares a DOM event to listen for,
   * and provides a handler method to run when that event occurs
   */
  @HostListener('change') capitalize(): void {
    const upper = this.elementRef.nativeElement.value.toUpperCase();
    this.control.control.setValue(upper);
  }
}
