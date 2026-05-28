import ConstantData from '@providers/json/constants.json';

// INFO: Contains all module names. Used to load templates.
export const MODULES = ConstantData.modules;

// INFO: Contains all error codes
export const ERRORS = ConstantData.errors;

export const VALIDATIONS = ConstantData.validations;

export const ROUTE_NAMES = ConstantData.routes;

export const STORAGE_KEYS = ConstantData.storageKeys;

export const MISSION = ConstantData.mission;

export const VISAMESSAGES = ConstantData.visaMessages;

export const GEOLOCATION_API = 'https://freegeoip.app/json/';

export const VFS_GLOBAL_URL = 'https://www.vfsglobal.com/en/general';

export const VFS_GLOBAL_CONTACT_URL = 'https://www.vfsglobal.com/en/individuals/contact.html';


export const WALKIN_CODES = ['WWA'];
export const PRIMELONGUE_VASCODE = 'PLC';
export const PRIMETIME_VASCODE = 'PTS';
export const PRIMETIME_CODES = ['PT'];
export const PRIMETIME_PREMIUMLOUNGE = 'Primetime';
export const PRIMELONGUE_CODES = ['PL'];
export const PATHS = {
  assets: { images: `assets/images/$TENENT` }
};
export const DASHBOAR_TAB_KEYS = ['InProgress', 'Active', 'Previous'];

export class Constants {
  public static BLR_RESIDENCY_ID = 21;
  public static LTU_DESTINATION_ID = 121;
  public static residencyId = 'residencyId';
  public static destinationId = 'destinationId';
  public static EXEMPTION_CURRENT_VISA_CATEGORY_ID = 1; // for current visa category is Exemption Visa
  public static NONIMMIGRANT_CURRENT_VISA_CATEGORY = 3; // for current visa category is Non-Immigrant
  public static FAMILY_MEMBER_NEW_VISA_CATEGORY = 9; // for visa category is Family member of a Thai residence
  public static get schema() {
    return ConstantData.urls.schema;
  }

  public static get api() {
    return ConstantData.urls.api;
  }

  public static get modules() {
    return ConstantData.modules;
  }

  public static get mission() {
    return ConstantData.mission;
  }

  public static get data() {
    return ConstantData.urls.data;
  }

  public static get schemaValues() {
    return ConstantData.schemaValues;
  }

  public static get controls() {
    return ConstantData.controls;
  }

  public static get formSchemaType() {
    return ConstantData.formSchemaType;
  }

  public static get fileName() {
    return ConstantData.fileName;
  }

  public static get documentName() {
    return ConstantData.documentList;
  }

  public static get status() {
    return ConstantData.status;
  }

  public static get reviewPage() {
    return ConstantData.reviewPage;
  }

  public static get visaMessages() {
    return ConstantData.visaMessages;
  }

  // Stamp location message
  public static get stamplocationMessages() {
    return ConstantData.stamplocationMessages;
  }

  public static get missionCustomer() {
    return ConstantData.missionCustomer;
  }
  public static GET_MODULE_DATA = ConstantData.schemaValues;

  public static ALL = 'ALL';

  public static JSON_FILE_FORMAT = '.json';

  public static PAYMENT_GATEWAY = ConstantData.paymentGateway;

  public static ASSETS_PATH = ConstantData.assetsPath;

  public static NAVBAR_EXCEPTION_LIST = [
    ROUTE_NAMES.DASHBOARD,
    ROUTE_NAMES.PAYMENT_CONFIRMATION,
    ROUTE_NAMES.ADDITIONAL_DOCUMENT,
    ROUTE_NAMES.REVIEW_APPLICATION,
    ROUTE_NAMES.PAYMENT_GATEWAY,
    ROUTE_NAMES.ADD_APPLICANT
  ];

  public static REVIEW_APP_EXCEPTION_LIST = [MODULES.DOCUMENT_UPLOAD, MODULES.REVIEW_PAYMENT];

  public static SAVE_AS_DRAFT_EXCEPTION_LIST = [Constants.modules.ELIGIBILITY_CRITERIA];

  public static DROPDOWNS_LIST = [Constants.controls.Dropdown, Constants.controls.SearchableDropdown];

  public static LEFT_PANEL_EXCEPTION_LIST = [
    ROUTE_NAMES.DASHBOARD,
    ROUTE_NAMES.ADDITIONAL_DOCUMENT,
    ROUTE_NAMES.PAYMENT_GATEWAY,
    ROUTE_NAMES.PAYMENT_CONFIRMATION,
    ROUTE_NAMES.REVIEW_APPLICATION,
    ROUTE_NAMES.ADD_APPLICANT
  ];

  public static MODULE_BUCKET = {
    b1: [
      MODULES.ELIGIBILITY_CRITERIA,
      MODULES.DOCUMENT_UPLOAD,
      MODULES.PASSPORT_DETAILS,
      MODULES.APPLICANT_DETAILS,
      MODULES.TRAVEL_DETAILS,
      MODULES.ACCOMODATION_DETAILS,
      MODULES.REVIEW_PAYMENT
    ],
    b2: [MODULES.ELIGIBILITY_CRITERIA, MODULES.DOCUMENT_UPLOAD, MODULES.APPLICANT_DETAILS, MODULES.TRAVEL_DETAILS, MODULES.REVIEW_PAYMENT],
    b3: [
      MODULES.ELIGIBILITY_CRITERIA,
      MODULES.DOCUMENT_UPLOAD,
      MODULES.PASSPORT_DETAILS,
      MODULES.TRAVEL_DETAILS,
      MODULES.ADDITIONAL_DETAILS,
      MODULES.REVIEW_PAYMENT
    ],
    b4: [MODULES.ELIGIBILITY_CRITERIA, MODULES.PASSPORT_DETAILS, MODULES.REVIEW_PAYMENT],
    b5: [MODULES.ELIGIBILITY_CRITERIA, MODULES.DOCUMENT_UPLOAD, MODULES.PASSPORT_DETAILS, MODULES.REVIEW_PAYMENT],
    b6: [MODULES.ELIGIBILITY_CRITERIA, MODULES.PASSPORT_DETAILS, MODULES.DOCUMENT_UPLOAD, MODULES.REVIEW_PAYMENT],
    b7: [MODULES.ELIGIBILITY_CRITERIA],
    b8: [MODULES.ELIGIBILITY_CRITERIA, MODULES.DOCUMENT_UPLOAD, MODULES.REVIEW_PAYMENT],
    b9: [
      MODULES.ELIGIBILITY_CRITERIA,
      MODULES.DOCUMENT_UPLOAD,
      MODULES.PASSPORT_DETAILS,
      MODULES.APPLICANT_DETAILS,
      MODULES.ACCOMODATION_DETAILS,
      MODULES.REVIEW_PAYMENT
    ],
    b10: [
      MODULES.ELIGIBILITY_CRITERIA,
      MODULES.DOCUMENT_UPLOAD,
      MODULES.PASSPORT_DETAILS,
      MODULES.APPLICANT_DETAILS,
      MODULES.REVIEW_PAYMENT
    ],
    b11: [
      MODULES.ELIGIBILITY_CRITERIA,
      MODULES.DOCUMENT_UPLOAD,
      MODULES.PASSPORT_DETAILS,
      MODULES.APPLICANT_DETAILS,
      MODULES.TRAVEL_DETAILS,
      MODULES.REVIEW_PAYMENT
    ],
    b12: [
      MODULES.ELIGIBILITY_CRITERIA,
      MODULES.DOCUMENT_UPLOAD,
      MODULES.PASSPORT_DETAILS,
      MODULES.TRAVEL_DETAILS,
      MODULES.ACCOMODATION_DETAILS,
      MODULES.ADDITIONAL_DETAILS,
      MODULES.REVIEW_PAYMENT
    ],
    b13: [
      MODULES.ELIGIBILITY_CRITERIA,
      MODULES.DOCUMENT_UPLOAD,
      MODULES.PASSPORT_DETAILS,
      MODULES.TRAVEL_DETAILS,
      MODULES.ACCOMODATION_DETAILS,
      MODULES.BOOK_APPOINTMENT,
      MODULES.REVIEW_PAYMENT
    ],
    b14: [
      MODULES.ELIGIBILITY_CRITERIA,
      MODULES.DOCUMENT_UPLOAD,
      MODULES.PASSPORT_DETAILS,
      MODULES.ACCOMODATION_DETAILS,
      MODULES.TRAVEL_DETAILS,
      MODULES.ADDITIONAL_DETAILS,
      MODULES.REVIEW_PAYMENT
    ],
    b15: [
      MODULES.ELIGIBILITY_CRITERIA,
      MODULES.DOCUMENT_UPLOAD,
      MODULES.PASSPORT_DETAILS,
      MODULES.APPLICANT_DETAILS,
      MODULES.ACCOMODATION_DETAILS,
      MODULES.TRAVEL_DETAILS,
      MODULES.ADDITIONAL_DETAILS,
      MODULES.REVIEW_PAYMENT
    ],
    b16: [
      MODULES.ELIGIBILITY_CRITERIA,
      MODULES.DOCUMENT_UPLOAD,
      MODULES.PASSPORT_DETAILS,
      MODULES.APPLICANT_DETAILS,
      MODULES.ACCOMODATION_DETAILS,
      MODULES.TRAVEL_DETAILS,
      MODULES.ADDITIONAL_DETAILS,
      MODULES.REVIEW_PAYMENT
    ],
    b17: [
      MODULES.ELIGIBILITY_CRITERIA,
      MODULES.DOCUMENT_UPLOAD,
      MODULES.PASSPORT_DETAILS,
      MODULES.APPLICANT_DETAILS,
      MODULES.ADDITIONAL_DETAILS,
      MODULES.REVIEW_PAYMENT
    ]
  };

  public static DROP_DOWN_EXCLUDE_ROUTE = [
    ROUTE_NAMES.PAYMENT_GATEWAY,
    ROUTE_NAMES.PAYMENT_CONFIRMATION,
    ROUTE_NAMES.LOGIN,
    ROUTE_NAMES.ON_BOARDING,
    ROUTE_NAMES.TRACK_STATUS,
    ROUTE_NAMES.NOT_FOUND
  ];

  public static HEADER_EXCLUDE_ROUTE = [ROUTE_NAMES.NOT_FOUND];

  public static FOOTER_EXCLUDE_ROUTE = [ROUTE_NAMES.NOT_FOUND];

  public static CLIENT_CSS_EXCLUDE_ROUTE = ['precheck', 'forms'];

  public static SAVE_DRAFT_EXCLUDE_ROUTE = [
    ROUTE_NAMES.REVIEW_AND_PAY,
    ROUTE_NAMES.DOCUMENT_UPLOAD,
    ROUTE_NAMES.PAYMENT_GATEWAY,
    ROUTE_NAMES.PAYMENT_CONFIRMATION,
    ROUTE_NAMES.DASHBOARD,
    ROUTE_NAMES.ADDITIONAL_DOCUMENT,
    ROUTE_NAMES.REVIEW_APPLICATION,
    ROUTE_NAMES.ADD_APPLICANT,
    ROUTE_NAMES.TRACK_STATUS,
    ROUTE_NAMES.ELIGIBILITY_CRITERIA
  ];

  public static GET_PRODUCT_CONFIG_FLAG = ConstantData.productConfigFlags;

  public static get cacheApi() {
    return ConstantData.urls.cacheApi;
  }

  public static OTPFLAG = 'OTPTrack';
  public static PGGATEWAY = 'pgcomponent';
}
