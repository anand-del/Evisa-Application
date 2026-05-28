import { Component, Input } from '@angular/core';
import { ControlContainer, FormGroupDirective, FormGroup, FormControl } from '@angular/forms';

@Component({
  selector: 'app-filter-dropdown',
  templateUrl: './index.component.html',
  viewProviders: [
    {
      provide: ControlContainer,
      useExisting: FormGroupDirective
    }
  ]
})
export class FilterDropdownComponent {
  searchList: FormControl = new FormControl();
  filteredList: Array<any> = [];
  @Input() formGrp: FormGroup;
  @Input() controlName: string;
  @Input() list: Array<any>;

  /**
   * this method filter the dropdwn list options
   */
  changeDrpValues(): void {
    this.filteredList = !!this.searchList.value
      ? this.list.filter((val: any) => val['name'].toLowerCase().includes(this.searchList.value.toLowerCase()))
      : this.list;
  }
}
