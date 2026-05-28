export class ApplicationStatus {
  name?: string;
  keyValue?: string;
  routeUrl?: string;
  dataCount?: number;
}

export class VisaDetails {
  applicationAlphId?: string;
  applicantGroupAlphId?: string;
  priority?: string;
  applicationNumId?: number;
  webRefNo?: string;
  inwardNo?: string;
  applicantName?: string;
  transactionDate?: any;
  travelDate?: any;
  thumbnailPhoto?: any;
  image?: any;
  empId?: string;
  employeeName?: string;
  selected?: boolean;
  visaType?: string;
  visaCategory?: string;
}

export interface WorkspaceList {
  applicationAlphId?: string;
  applicantGroupAlphId?: string;
  priority?: string;
  applicationNumId?: number;
  webRefNo?: string;
  inwardNo?: string;
  applicantName?: string;
  transactionDate?: any;
  travelDate?: any;
  thumbnailPhoto?: any;
  image?: any;
  employeeId?: string;
  employeeName?: string;
  selected?: boolean;
}

export interface VafResponseType {
  passportInformation: object;
  travelInformation: object;
  accommodationInformation: AccommodationInformation;
  applicantInformation: object;
  vafInformation: object;
  eligibilityCriteria: EligibilityCriteria;
}

/**
 *  ParamsType
 */
export enum ParamsType {
  'FORM_VALUE' = 'FORM_VALUE',
  'STATIC' = 'STATIC',
  'SESSION' = 'SESSION',
  'RESPONSE' = 'RESPONSE',
  'FUNCTION' = 'FUNCTION'
}

export interface ApiParamsSchema {
  key: string;
  type: ParamsType;
  value: string;
  mandatory: boolean;
}

export interface AppraisersList {
  id: string;
  name: string;
}

export interface MasterData {
  id?: number;
  masterCode?: string;
  description?: string;
  sequenceNumber?: number;
  name?: string;
  displayName?: string;
  isActive?: boolean;
  mfaKey?: any;
  noofDays?: number;
  disableDateTime?: string;
  enableDateTime?: string;
  nationalityId?: any;
  residencyId?: any;
  travellingTo?: number;
}

export interface ResidencyCountriesList {
  id?: number;
  name?: string;
}

export interface AdvanceSearch {
  header?: string[];
  applicationSummary?: any;
}

export interface ApplnStatusDataCount {
  name?: string;
  dataCount?: number;
}

export interface DateFormat {
  year?: number;
  month?: number;
  day?: number;
}

export interface EligibilityCriteria {
  isPrimary?: boolean;
  webRefNo?: string;
  inwardNo?: string;
  statusId?: number;
  routeId?: number;
  visaCategoryId?: number;
  visaTypeId?: number;
  residencyId?: number;
  posLocation?: number;
  destinationId?: number;
  applicantName?: string;
  isPriority?: boolean;
  serviceId?: number;
  adultFees?: number;
  childFees?: number;
  infantFees?: number;
  serviceFeesWithoutTax?: number;
  serviceFeesWithTax?: number;
  email?: string;
  mobileNumber?: string;
  nationalityISDCode?: string;
  nationalityId?: number;
  groupMFAKey?: any;
  applicationMFAKey?: any;
  flowSequence?: string[];
  expectedDeliveryDate?: DateFormat;
  totalFees?: string;
  otherPurposeOfVisit?: string;
  isQatarResident: number;
}
export interface AccommodationInformation {
  postalAddressLineOne?: string;
  postalAddressLineTwo?: string;
}
