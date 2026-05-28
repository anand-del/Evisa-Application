import { Component } from '@angular/core';
import { UtilityService } from '@shared-utility/services/utility.service';
@Component({
  selector: 'app-evisa',
  templateUrl: './evisa.component.html'
})
export class EvisaComponent {

  constructor(public utilityService: UtilityService) { }

}
