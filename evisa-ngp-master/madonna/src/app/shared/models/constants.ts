import ConstantData from '@shared-json/constants.json';

export const ROUTE_NAMES = ConstantData.routes;
export const KEY = ConstantData.configPointer;

// INFO: Contains all module names. Used to load templates.
export const MODULES = ConstantData.modules;

export const VISAMESSAGES = ConstantData.visaMessages;

// INFO: Contains all error codes
export const ERRORS = ConstantData.errors;
export const PATHS = {
  assets: { images: `/assets/images/$TENENT` }
};
export class AppConstants {
  public static get fileName() {
    return ConstantData.fileName;
  }

  public static get visaMessages() {
    return ConstantData.visaMessages;
  }

  public static LOGOUT_URL = 'https://www.vfsglobal.com/';
  public static filterLimit: Array<any> = [
    { value: 50, viewValue: '50' },
    { value: 100, viewValue: '100' },
    { value: 150, viewValue: '150' },
    { value: 200, viewValue: '200' }
  ];
  public static DEFAULT_MISSION = 'vnm';
  public static DEFAULT_LANGUAGE = 'en';
  public static DEFAULT_DATA_COUNT = 50;
  public static DEFAULT_PAGE_NO = 1;
  public static BLR_RESIDENCY_ID = 21;
  public static LTU_DESTINATION_ID = 121;
  public static EXEMPTION_CURRENT_VISA_CATEGORY_ID = 1; // for current visa category is Exemption Visa
  public static NONIMMIGRANT_CURRENT_VISA_CATEGORY = 3; // for current visa category is Non-Immigrant
  public static FAMILY_MEMBER_NEW_VISA_CATEGORY = 9; // for visa category is Family member of a Thai residence
  public static PURPOSE_OF_VISIT_VISATYPE = 21; //for visa type is other (for niger)
  public static GRANT_VISA_SHOW_PURPOSE_OF_VISIT = '18'; //for grant visa status to show purpose of visit (for niger)
  public static SHOW_GRANT_VISA_SHOW_VISA_EXPIRY_DATE= '18';
  public static GRANT_VISA_SHOW_VISA_EXPIRY_DATE = '20'; //for grant visa status to show visa expiry date (for niger)
  public static VISA_REJECT_SHOW_PURPOSE_OF_VISIT = '19'; //for visa riject status to show purpose of visit (for niger)

  public static PASSPORT_DISPATCHED = '28'; //for PASSPORT_DISPATCHED (for niger)
  public static PASSPORT_REJECTED = '30'; //for PASSPORT_REJECTED (for niger)

  public static RECOMMENDED_BY_JUSOUR = '28'; //for RECOMMENDED_BY_JUSOUR (for qatar)
  public static MOI_APPROVED = '18'; //for MOI Approved (for qatar)

  public static STATUS_LIST = ['New', 'Assigned', 'InProgress', 'Completed'];
  public static XLSXBLOBTYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  public static PDFBLOBTYPE = 'application/pdf';
  public static USER_ROLES = ['AppraisalOfficer', 'MOFAOfficer', 'AdjudicationOfficer'];
  public static VFS_HOLD = 'VFSHold';
  public static STATUS_LIST_TO_SHOW_DOWNLOAD_EVOA_BTN = ['EVOASent', 'EVOAApproved','VerificationComplete', 'Recommended'];
  public static STATUS_LIST_TO_SHOW_DOWNLOAD_VAF_BTN = ['Recommended'];
  public static STATUS_LIST_TO_SHOW_DATE_PICKER = ['EVOAApproved', 'ApplicantArrival'];
  public static API_URL = {
    workspaceURL: 'workspace/list',
    workspaceStatus: 'workspace',
    workspaceFilter: 'workspace/filter',
    appraisersListURL: 'appraisers',
    applicationAssignURL: 'applications/assign',
    login: 'login',
    forgotpassword: 'forgotpassword',
    resetpassword: 'resetpassword',
    verifyauth: 'verifyauth',
    advanceSearch: 'applications/search',
    googlecaptcha: 'importantAction',
    changePassword: 'password',
    workspaceVaf: 'workspace/vaf',
    getApplicationEvisa: 'evoa/get-application-evisa?applicationAlphId=',
    downloadApplicationForm: 'document/application-form?applicationAlphId=',
    downloadDocument: 'documents/download?applicationAlphId=',
    deleteDocument: 'documents/delete?applicationAlphId=',
    applicantDocId: '&applicantDocId=',
    documentListId: '&documentListId=',
    applications: 'applications/',
    statusByTenant: 'applications/statusbytenant?statusMasterCode=',
    checklist: 'checklist',
    updatechecklist: 'updatechecklist',
    logout: 'logout',
    updateVaf: 'workspace/vaf?applicationAlphId=',
    documents: 'documents/',
    summary: '/summary',
    documentUpload: 'documents/upload',
    comments: '/comments',
    status: '/status',
    events: '/events',
    field: '/fields',
    languageWithoutToken: 'master/language',
    employeeRole: 'master/employeerole',
    nationality: 'master/nationality',
    residency: 'master/residency',
    visaType: 'master/visatype',
    visaGroup: 'master/visaGroup',
    timeBands: 'applications/getSlotTable/',
    schema: 'applications/getSchema',
    visaCategory: 'master/visacategory',
    masterStatus: 'master/status-postpayment',
    uploadEvoa: 'applications/uploadEvoa',
    getEvoa: 'applications/getEvoa?applicationAlphId=',
    getvalidationvalues: 'applications/validation-values',
    masterTableList: 'master/get-masters?masterType=Masters',
    getTableData: 'master/get-master-data?masterName=',
    inserOrUpdateTableData: 'master/save-master-data',
    getConfigTableData: 'master/get-product-config?keyName=',
    saveProductConfig: 'master/update-product-config',
    uploadFileProductConfig: 'master/upload-file-product-config',
    getEmployeeRolesHierarchy: 'employees/roles/hierarchy/',
    tenentList: 'sso/tenant-list',
    getEmployeeRoles: 'employees/roles/',
    getStatus: '/status',
    pusPayment: 'workspace/pushPayment',
    removeDocument: 'document/remove-document',
    downloadReceipt: 'report/downloadReceipt/',
    verifyDocument: 'document/verify-document?applicationAlphId=',
    verificationStatus: 'applications/verificationList?applicationAlphId=',
    allocateSlot: 'applications/allocateSlot/',
    getEvisaDocument: 'evoa/getEvisaDocument?applicationAlphId=',
    getFamilyMemberDetails: '/getFamilyMember',
    gender: 'master/gender',
    passportType: 'master/passportType',
    boolean: 'master/boolean',
    addlanguage:"/master/addlanguage",
    visaCategoryETQAT: 'master/visacategoryEtQAT',
    visaTypeETQAT: 'master/visatypeEtQAT',
    appointmentReport: `report/appointmentReport`,
    downloadAppointmentReport :'report/downloadAppointmentReport/',
    downloadAppointment: '/report/downloadAppointmentReport/xlsx',
    juridiction: 'master/getJurisdictions',
    zipcode:'master/getZipCodes'
  };
  public static CACHABLE_URL = {
    appraisersListURL: 'appraisers',
    languageWithoutToken: 'master/language',
    employeeRole: 'master/employeerole',
    nationality: 'master/nationality',
    residency: 'master/residency',
    visaType: 'master/visatype',
    visaGroup: 'master/visaGroup'
  };
  public static SERCH_OPTIONS: Array<any> = [
    { displayName: 'WebRefNo', formControlName: 'webRefNo' },
    { displayName: 'Passport Number', formControlName: 'passportNumber' },
    { displayName: 'Inward Number', formControlName: 'inwardNumber' },
    { displayName: 'Mobile Number', formControlName: 'mobileNumber' },
    { displayName: 'First Name', formControlName: 'firstName' },
    { displayName: 'Last Name', formControlName: 'lastName' },
    { displayName: 'Email Id', formControlName: 'emailId' }
  ];
  public static ASSIGNMENT_OPERATION_KEYS = ['assign', 're-assign'];
  public static TOAST_STATUS = {
    success: 'success',
    error: 'error',
    info: 'info',
    warning: 'warning'
  };
  public static ASSETS_PATH = ['/assets/images'];
  public static PATTERN = {
    hasNumber: /\d/,
    hasCapitalCase: /[A-Z]/,
    hasSmallCase: /[a-z]/,
    hasSpecialCharacters: /[@#$%^&+=*()!]/,
    validEmail: '^[a-zA-Z0-9_\\+-]+(\\.[a-zA-Z0-9_\\+-]+)*@[a-zA-Z0-9-]+(\\.[a-zA-Z0-9]+)*\\.([a-zA-Z]{2,10})$',
    validPassword: '^(?=.*[A-Za-z])(?=.*[0-9])(?=.*[$@$!%*#?&])[A-Za-z0-9$@$!%*#?&]{8,20}$',
    validName: '^[a-zA-Z]+(([,. -][a-zA-Z ])?[a-zA-Z]*)*$',
    alphaNumeric: '^[A-Za-z0-9 _-]*$',
    alphabets: '^[a-zA-Z ]*$',
    numbers: '^[0-9 ]*$',
    // tslint:disable-next-line: quotemark
    searchApplications: "^[A-Za-z0-9@_. ''-]*$",
    alphaNumericWithoutSpecialCharacters: '^[a-zA-Z0-9]+$',
    freeTextPattern: '^[\u0000-\u0019\u0021-\uFFFF A-Za-z0-9@./?!#&$*+:;",(){}[\\]\\n-]*$',
    statusUpdateDescription: '^[^-s][a-zA-Z0-9. \n]+$'
  };
  public static sessionStorageKeys = {
    mission: 'mission',
    languageCode: 'languageCode',
    userDetails: 'userDetails'
  };
  public static localStorageKeys = {
    token: 'token',
    permissions: 'permissions',
    permissionObj: 'permissionObj',
    expecteddeliverydate: 'expected_delivery_date',
    noofdays: 'no_of_days',
    passportexpirydate: 'passport_expiry_date',
    arrivaldate: 'arrival_date',
    ssoToken: 'ssoToken',
    ssoPermission: 'ssoPermission',
    isComingFrom: 'isComingFrom',
    ssoMission: 'ssoMission',
    residencyId: 'residencyId',
    destinationId: 'destinationId',
    postalAddressLineOne: 'postalAddressLineOne',
    postalAddressLineTwo: 'postalAddressLineTwo',
    otherPurposeOfVisit: 'otherPurposeOfVisit',
    isQatarResident: 'isQatarResident',
    english: "en-US",
    arabic: "ae-AE"
  };
  public static jsonFileExtension = '.json';
  public static superAdminRoutes = {
    masters: 'masters',
    checklist: 'checklist',
    msttables: 'msttables',
    lsttables: 'lsttables',
    productconfiguration: 'productconfiguration',
    configuration: 'configuration',
    routeConfiguration: 'routeconfiguration',
    createroute: 'createroute',
    routeservicemapping: 'routeservicemapping',
    routedocumentmapping: 'routedocumentmapping',
    usermanagement: 'usermanagement',
    roleshierarchy: 'roleshierarchy',
    createrole: 'createrole',
    createemployee: 'createemployee',
    employeehierarchyaccess: 'employeehierarchyaccess',
    rolehierarchyaccess: 'hierarchy'
  };
  public static reportFilter = [
    'daterange',
    'count',
    'webrefnumber',
    'nationality',
    'pos',
    'visatype',
    'visacategory',
    'status',
    'appraisalofficer',
    'webRefNo',
    'nationalityId',
    'visastatus'
  ];
  public static functionKeys = ['back', 'reset', 'onclick'];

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
    ]
  };
  public static ALL = 'ALL';

  //Stamping location message
  public static get stamplocationMessages() {
    return ConstantData.stamplocationMessages;
  }
}

/**
 * Missions list
 * NOTE:- Country code should be Alpha-3 code as per ISO 3166
 */
export enum Mission {
  // THA = 'tha',
  // ZAF = 'zaf',
  // SUR = 'sur',
  PRECHECK = 'PreCheck',
  VNM = 'vnm',
  // VAS = 'vas',
  IDN = 'idn',
  SAPRECHECK = 'saprecheck',
  // DEU = 'deu',
  SSO = 'sso',
  // ARE = 'are', // commented for PROD
  AZE = 'aze',
  ZAF = 'zaf',
  THAI = 'thai',
  GNQ = 'gnq',
  SE = 'se',
  MT = 'mt',
  NER = 'ner',
  QAT = 'qat',
  BRA = 'bra',
  JPN = 'jpn'
}

export interface MasteTableData {
  id: 0;
  masterName: null;
  masterCode: null;
  description: null;
  displayName: null;
  sequenceNumber: 0;
  isActive: true;
}
