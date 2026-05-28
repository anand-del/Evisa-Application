import { Directive, HostListener, Renderer2, ElementRef } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appUppercase]'
})
export class UppercaseDirective {
  constructor(private elementRef: ElementRef, private renderer: Renderer2, private control: NgControl) {}

  /**
   * Tranforms the data to Uppercase
   */
  @HostListener('change') capitalize() {
    const upper = this.elementRef.nativeElement.value.toUpperCase();
    this.control.control.setValue(upper);
  }
}
