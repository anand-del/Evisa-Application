export interface DocumentSummary {
  documentListId?: any;
  documentName?: string;
  applicantDocId?: string;
  fileName?: string;
  originalFileName?: string;
  allowedMaxFileSize?: string;
  isMandatory?: boolean;
  fileTypes?: string[];
  dockeyName?: string;
  multiple?: boolean;
  data?: Array<any>;
  fileNameLength?: number;
  ExtensionCaseSensitive?: boolean;
  verification?: boolean;
}

export interface DateFormat {
  year?: number;
  month?: number;
  day?: number;
}

export interface PassportInformation {
  salutationId?: any;
  givenName?: string;
  surName?: string;
  middleName?: any;
  genderId?: number;
  dateOfBirth?: DateFormat;
  nationalityId?: any;
  passportNumber?: string;
  passportTypeId?: number;
  issueDate?: any;
  expiryDate?: DateFormat;
  placeOfIssue?: any;
  permanentAddress?: any;
  passportSample?: any;
  birthCountryId?: number;
  nationalityAtBirthId?: number;
  issuedBy?: number;
  stage?: string;
}

export interface TravelInformation {
  boardedCountry?: any;
  arrivalAirportId?: any;
  arrivalDate?: DateFormat;
  arrivalTime?: any;
  arrivalFlightNumber?: any;
  arrivalAirlinesId?: any;
  arrivalPNRNumber?: any;
  arrivalTypeOfFlight?: any;
  departureAirportId?: any;
  departureDate?: any;
  departureTime?: any;
  departureFlightNumber?: any;
  departureAirlinesId?: any;
  departurePNRNumber?: any;
  departureTypeOfFlight?: any;
  lengthOfStay?: string;
  streetAddress?: any;
  hostingOrganization?: any;
  organizationName?: any;
  organizationAddress?: any;
  accommodationOrOwnerName?: any;
  relationship?: any;
}

export interface AccommodationInformation {
  placeOfStayId?: any;
  accommodationOrOwnerName?: any;
  referenceDetails?: any;
  cityId?: any;
  districtId?: any;
  subDistrictId?: any;
  pinCode?: any;
  streetAddress?: any;
}

export interface ApplicantInformation {
  maritalStatusId?: any;
  previousNationalityId?: any;
  currentNationalityId?: any;
  professionId?: any;
  occupationId?: any;
  qualificationId?: any;
  relationshipId?: any;
  surNameAtBirth?: any;
  birthCountryId?: any;
  email?: any;
  isdCode?: any;
  mobile?: any;
}

export interface VafInformation {
  purposeOfVisitId?: number;
  nextCity?: any;
  firstTimeTraveller?: any;
  fatherName?: any;
  motherName?: any;
  spouseName?: any;
  isMinorApplicant?: any;
  minorCaseId?: any;
  isMinorTravellingOnSamePassport?: any;
  minorFamilyName?: any;
  minorGivenName?: any;
  minorGenderId?: any;
  minorDateOfBirth?: DateFormat;
  minorPlaceOfBirth?: any;
  financialSupportId?: any;
  yearlyIncomeId?: any;
  hasVisitedBefore?: any;
  profession?: any;
  employerAddress?: any;
  religionId?: any;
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
}

export interface VAFApplication {
  passportInformation?: PassportInformation;
  travelInformation?: TravelInformation;
  accommodationInformation?: AccommodationInformation;
  applicantInformation?: ApplicantInformation;
  vafInformation?: VafInformation;
  eligibilityCriteria?: EligibilityCriteria;
}
