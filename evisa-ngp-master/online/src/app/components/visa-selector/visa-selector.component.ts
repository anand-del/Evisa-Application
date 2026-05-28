import { Component, OnInit } from '@angular/core';
import { BaseNonDynamicComponent } from '@components/base-non-dynamic/base-non-dynamic.component';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { LanguageData } from '@models/common';

@Component({
  selector: 'app-visa-selector',
  templateUrl: './visa-selector.component.html'
})
export class VisaSelectorComponent extends BaseNonDynamicComponent implements OnInit {
  visaSelectionForm: FormGroup;
  languageList: any = [
    {
      name: '--Select--',
      value: ''
    }
  ];

  tenetObj: Array<LanguageData> = [
    {
      mission: 'Vietnam',
      value: 'vnm',
      languageList: [
        {
          name: '--Select--',
          value: ''
        },
        {
          name: 'English',
          value: 'en'
        },
        {
          name: 'Mandarin',
          value: 'zh'
        }
      ]
    },
    // {
    //   mission: 'Indonesia',
    //   value: 'idn',
    //   languageList: [
    //     {
    //       name: '--Select--',
    //       value: ''
    //     },
    //     {
    //       name: 'English',
    //       value: 'en'
    //     }
    //   ]
    // },
    {
      mission: 'Precheck',
      value: 'PreCheck',
      languageList: [
        {
          name: '--Select--',
          value: ''
        },
        {
          name: 'English',
          value: 'en'
        },
        {
          name: 'Russian',
          value: 'ru'
        },
        {
          name: 'Spanish',
          value: 'es'
        }
      ]
    },
    {
      mission: 'saprecheck',
      value: 'saprecheck',
      languageList: [
        {
          name: '--Select--',
          value: ''
        },
        {
          name: 'English',
          value: 'en'
        }
      ]
    },
    // {
    //   mission: 'germany',
    //   value: 'deu',
    //   languageList: [
    //     {
    //       name: '--Select--',
    //       value: ''
    //     },
    //     {
    //       name: 'English',
    //       value: 'en'
    //     }
    //   ]
    // },
    {
      mission: 'UAE',
      value: 'are',
      languageList: [
        {
          name: '--Select--',
          value: ''
        },
        {
          name: 'English',
          value: 'en'
        }
      ]
    },
    {
      mission: 'Azerbaijan',
      value: 'aze',
      languageList: [
        {
          name: '--Select--',
          value: ''
        },
        {
          name: 'English',
          value: 'en'
        }
      ]
    },
    {
      mission: 'South Africa',
      value: 'zaf',
      languageList: [
        {
          name: '--Select--',
          value: ''
        },
        {
          name: 'English',
          value: 'en'
        }
      ]
    },
    {
      mission: 'Indonesia',
      value: 'idn',
      languageList: [
        {
          name: '--Select--',
          value: ''
        },
        {
          name: 'English',
          value: 'en'
        }
      ]
    },
    {
      mission: 'ThailandExt',
      value: 'thai',
      languageList: [
        {
          name: '--Select--',
          value: ''
        },
        {
          name: 'English',
          value: 'en'
        }
      ]
    },
    {
      mission: 'equitorialGuinea',
      value: 'gnq',
      languageList: [
        {
          name: '--Select--',
          value: ''
        },
        {
          name: 'English',
          value: 'en'
        },
        {
          name: 'Spanish',
          value: 'es'
        },
        {
          name: 'French',
          value: 'fr'
        },
        {
          name: 'Portuguese',
          value: 'pt'
        }
      ]
    },
    {
      mission: 'Malta',
      value: 'mt',
      languageList: [
        {
          name: '--Select--',
          value: ''
        },
        {
          name: 'English',
          value: 'en'
        }
      ]
    },
    {
      mission: 'Niger',
      value: 'ner',
      languageList: [
        {
          name: '--Select--',
          value: ''
        },
        {
          name: 'English',
          value: 'en'
        }
      ]
    },
    {
      mission: 'Sweden',
      value: 'se',
      languageList: [
        {
          name: '--Select--',
          value: ''
        },
        {
          name: 'English',
          value: 'en'
        }
      ]
    },
    {
      mission: 'Qatar',
      value: 'qat',
      languageList: [
        {
          name: '--Select--',
          value: ''
        },
        {
          name: 'English',
          value: 'en'
        },
        {
          name: 'العربية',
          value: 'ae'
        }
      ]
    },
    {
      mission: 'JAPAN',
      value: 'jpn',
      languageList: [
        {
          name: '--Select--',
          value: ''
        },
        {
          name: 'English',
          value: 'en'
        }
      ]
    },
    {
      mission: 'Brazil',
      value: 'bra',
      languageList: [
        {
          name: '--Select--',
          value: ''
        },
        {
          name: 'English',
          value: 'en'
        },
        {
          name: 'Spanish',
          value: 'es'
        },
        {
          name: 'French',
          value: 'fr'
        }
      ]
    }
  ];

  constructor(private fb: FormBuilder) {
    super();
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    if (this.sessionService.loginStatus) {
      this.commonService.routeToDashboard();
    } else {
      this.createVisaForm();
    }
  }

  /**
   * This method will initialize the visa form
   */
  createVisaForm(): void {
    this.visaSelectionForm = this.fb.group({
      mission: [null, Validators.required],
      language: [null, Validators.required]
    });
  }

  /**
   * This method will set the mission and langauge and redirect user to specific application
   */
  async confirm(): Promise<void> {
    try {
      if (this.visaSelectionForm.invalid) {
        this.touchAllFields(this.visaSelectionForm);
        return;
      }
      if(this.visaSelectionForm.get('language').value == 'ae'){
        const element = document.querySelector("body");
        element.classList.remove("changeAlignmentLeft");
        element.classList.add("changeAlignmentRight");
      }else {
        const element = document.querySelector("body");
        element.classList.remove("changeAlignmentRight");
        element.classList.add("changeAlignmentLeft");
      }
      this.router.navigate([this.visaSelectionForm.get('mission').value, this.visaSelectionForm.get('language').value]);

    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will populate the language list based on mission
   */
  populateLanguage(): void {
    this.languageList = this.tenetObj.find((x: LanguageData) =>
      this.utilityService.strictCompare(x.value, this.visaSelectionForm.get('mission').value)
    ).languageList;
  }
}
