import { ProductConfigs } from './common';
import { CommonStatus } from './status';
import { EmpFormControl } from './user-management';

export interface RoleHierarchy {
  hierarchy?: ProductConfigs[];
  columnsHeader?: string[];
  completeControl?: EmpFormControl[];
}

export interface CommonStatusResponse {
  data?: CommonStatus;
}

export interface Control {
  controlName?: string;
  formControls?: EmpFormControl[];
}

export interface KeyValue {
  keyValue?: string;
  keyName?: string;
}

export interface FileDownload {
  dashboardTitle?: string;
  description?: string;
  filter?: any;
  modules?: Array<any>;
  secretKey?: string;
  tenent?: string;
}
