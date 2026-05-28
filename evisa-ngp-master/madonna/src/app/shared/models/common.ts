export interface Languages {
  id: number;
  masterCode: string;
  description: string;
  sequenceNumber: number;
  name: string;
}

export interface ITranslation {
  lang: string;
  data: object;
}

export interface CoreNPMEnvConfig {
  apiEndPoint: string;
  applicationType: string;
  getParamsType?: string;
}

export interface LoggedInUser {
  aud?: any;
  employee?: LoggedInUserEmp;
  exp?: any;
  iat?: any;
  iss?: string;
  sub?: string;
}

export interface LoggedInUserEmp {
  client?: any;
  cultureCode?: string;
  employeeId?: any;
  isValid?: boolean;
  multitenancyId?: string;
  roleId?: number;
}

export interface LoggedInUserRole {
  employeeName?: string;
  lastAccessedDateTime?: any;
  role?: string;
}

export interface ApplicationStatus {
  id?: number;
  masterCode?: string;
  currentStatus?: string;
  dateTime?: any;
  processCompleted?: boolean;
  backOfficeProcessCompleted?: boolean;
  ProcessingCategory: string;
  ProcessingTime: string;
  visaNumber: string;
}

export interface ProductConfigs {
  'apiMethod'?: string;
  'apiUrl'?: string;
  'applicationHierarchyId'?: number;
  'child'?: any;
  'dataCount'?: number;
  'filter'?: any;
  'hierarchyPath'?: any;
  'isActive'?: any;
  'keyValue'?: string;
  'name'?: string;
  'orientation'?: any;
  'others'?: any;
  'routeUrl'?: string;
  'showSideBar'?: boolean;
  'access'?: boolean;
  'fa-icon'?: any;
}

export interface Params {
  key?: string;
  type?: string;
  value?: string;
}

export interface FunctionType {
  functionName?: string;
  params?: Array<Params>;
}

export interface Mission {
  id?: number;
  displayName?: string;
  client?: string;
}
