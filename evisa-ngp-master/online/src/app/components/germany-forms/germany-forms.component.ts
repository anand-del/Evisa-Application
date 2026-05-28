import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BaseFormComponent } from '@components/base-form/base-form.component';
import { VFS_GLOBAL_URL, Constants } from '@models/constants';

@Component({
  selector: 'app-germany-forms',
  templateUrl: './germany-forms.component.html'
})
export class GermanyFormsComponent extends BaseFormComponent implements OnInit {
  formGroup: FormGroup = new FormGroup({});
  scope: any = this;
  currentApplications: Array<any> = [];
  url: string = VFS_GLOBAL_URL;
  constructor() {
    super();
    this.initBaseForm(Constants.modules.GERMANY_FORM);
  }

  /**
   * dbjhsb
   */
  ngOnInit(): void {}

  /**
   * This method will register the user to the application
   * @param param - data
   */
  async bookNow(url: any): Promise<void> {
    try {
      if (!this.currentFormGroup.valid) {
        this.touchAllFields(this.currentFormGroup);
        return;
      }

      const paramsCopy = {};
      paramsCopy['client'] = 'forms';
      paramsCopy['from'] = 'India';
      paramsCopy['to'] = 'Germany';
      paramsCopy['formData'] = this.currentFormGroup.value;
      const data = await this.coreBaseFormService
        .saveModuleForm(url, paramsCopy)
        .toPromise()
        .catch((err) => {
          throw err;
        });

      if (data) {
        this.commonService.showAlertBar(data, false);
        this.currentFormGroup.reset();
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  //   {
  //     "client": "forms",
  //     "from" : "India",
  //     "to" : "Germany",
  //     "formData" : {
  //         "name" : "tejas shinde",
  //         "Email Id": "tejass@vfsglobal.com"
  //     }
  // }
}
