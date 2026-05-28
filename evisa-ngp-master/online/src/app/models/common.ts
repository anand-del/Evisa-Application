export interface FieldsWithoutImg {
  fields?: any;
  mandatory?: boolean;
  row?: number;
}

export interface DateFormat {
  year?: number;
  month?: number;
  day?: number;
}

export interface Module {
  accessibility?: any;
  apis?: any;
  controls?: any;
  displayName?: string;
  displayPosition?: number;
  formLayoutType?: object;
  id?: number;
  logicalName?: string;
  routeUrl?: string;
}

export interface ApplicationsList {
  applicantGroupAlphId?: string;
  applicantsList?: Array<any>;
  groupMFAKey?: string;
  webRefNo?: any;
}

export interface DependantDocument {
  allowCopyDocument?: boolean;
  allowedMaxFileSize?: any;
  applicantDocId?: string;
  displayName?: string;
  documentId?: number;
  fileContentId?: number;
  fileName?: string;
  fileTypes?: string;
  isCopied?: boolean;
  isDocumentSame?: boolean;
  logicalName?: string;
  mimeType?: string;
  multiple?: boolean;
  originalFileName?: string;
  required?: boolean;
  showSampleFile?: boolean;
  toolTip?: any;
  type?: string;
  incorrect?: any;
  incorrectDocCount?: any;
  data?: Array<any>;
}

export interface ApplicantInfo {
  applicationAlphId?: string;
  sequenceNumber?: number;
  applicantName?: string;
  isPrimary?: boolean;
  nationalityId?: number;
  applicantGroupAlphId?: string;
  visaCategoryId?: any;
  routeId?: number;
  visaTypeId?: any;
  statusName?: string;
  email?: string;
  countryCode?: string;
  mobileNumber?: string;
  groupMFAKey?: any;
  residencyId?: number;
  destinationId?: number;
  createdDateTime?: string;
  displayName?: string;
  expectedDeliveryDate?: string;
  flowSequence?: Array<string>;
  isdCode?: any;
  mobile?: any;
  orderId?: any;
  statusId?: number;
  totalFees?: string;
  webRefNo?: any;
}

export interface ApplnStatus {
  flowSequence?: number;
  id?: number;
  statusName?: string;
}

export interface PaymentData {
  applicantGroupAlphId?: string;
  applicants?: Array<any>;
  isPrivacyAccepted?: boolean;
  languageCode?: string;
  total?: string;
}

export interface ReviewData {
  applicants?: Array<any>;
  mstServiceArr?: Array<any>;
  currencyCode?: string;
  totalAmount?: string;
  isServiceAvailable?: boolean;
}

export interface FieldsData {
  accessibility?: any;
  defaultValueLookup?: Array<any>;
  defaultValueOptionSet?: any;
  displayName?: string;
  fieldType?: string;
  hidden?: boolean;
  logicalName?: string;
  onChangeEvent?: Array<any>;
  optionsListApi?: any;
  placeholder?: string;
  readOnly?: boolean;
  toggleHideShow?: Array<any>;
  validations?: any;
}

export interface LanguageData {
  languageList?: Array<any>;
  mission?: string;
  value?: string;
}

export interface ApplicationData {
  applicantGroupAlphId?: string;
  applicationAlphId?: string;
}
