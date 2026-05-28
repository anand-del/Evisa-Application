/**
 * ENUM for extracting params for specific types
 */
export enum ParamsType {
  'FORM_VALUE' = 'FORM_VALUE',
  'STATIC' = 'STATIC',
  'SESSION' = 'SESSION',
  'RESPONSE' = 'RESPONSE',
  'FUNCTION' = 'FUNCTION'
}

export interface AvailableSlots {
  center: string;
  visacategory: string;
  date: string;
  isWeekend: boolean;
  counters?: CountersEntity[] | null;
  error?: any;
}
export interface CountersEntity {
  allocationCategory: string;
  categoryCode: string;
  groups?: GroupsEntity[] | null;
}
export interface GroupsEntity {
  visaGroupName: string;
  timeSlots?: TimeSlotsEntity[] | null;
}
export interface TimeSlotsEntity {
  allocationId: number;
  timeSlot: string;
  slotType: string;
  totalSeats: number;
  remainingSeats: number;
  startTimetick: number;
}
export interface ApiSchema {
  url: string;
  type: string;
  name: string;
  params: Array<ApiParamsSchema>;
  sessionParams?: Array<ApiParamsSchema>;
  event: string;
}

export interface ApiParamsSchema {
  key: string;
  type: ParamsType;
  value: string;
  mandatory: boolean;
}

/**
 * ENUM for subdomain
 */
export enum SubDomains {
  'online' = 'online',
  'backoffice' = 'backoffice'
}

/**
 * ENUM for http method types
 */
export enum HttpMethods {
  Get = 'GET',
  Post = 'Post'
}

export interface OnChangeEvent {
  functionName: string;
  params: Array<ApiParamsSchema>;
}

export interface Languages {
  cultureCode?: string;
  description?: string;
  id?: number;
  languageCode?: string;
  masterCode?: string;
}

/**
 * Missions list
 * NOTE:- Country code should be Alpha-3 code as per ISO 3166
 */
export enum Mission {
  // THA = 'tha',
  // SUR = 'sur',
  PRECHECK = 'PreCheck',
  VNM = 'vnm',
  // VAS = 'vas',
  // FORMS = 'forms',
  IDN = 'idn',
  SAPRECHECK = 'saprecheck',
  // DEU = 'deu',
//   ARE = 'are', //commented for PROD deploy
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

export interface CoreNPMEnvConfig {
  apiEndPoint: string;
  applicationType: string;
  getParamsType?: string;
}

export interface VasList {
  name: string;
  code: string;
  id: number;
  unitPrice: number;
  taxPercent: number;
  amount: number;
  currency: string;
  description: string;
  isAvailableOnline: boolean;
  isPackage: boolean;
  isAssociatedWithAppointment: boolean;
  isCourierIntegrationEnabled: boolean;
  isUPSCourier: boolean;
  serviceType: string;
  includedVAS?: null[] | null;
  complimentaryVAS?: null;
  contentful?: null[] | null;
  isMandatory?: any;
}
export interface AppointmentDetails {
  slotType: string;
  date: any;
  time: string | undefined;
  allocationId: any;
  allocationSlot?: string;
  slotFee?: string;
  appointmentSlotType?: number;
  slotTypeName?: string;
}
