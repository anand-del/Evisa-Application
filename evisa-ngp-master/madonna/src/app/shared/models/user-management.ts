import { ProductConfigs } from './common';
import { MasterData } from './workspace';

export interface EmpRoles {
  columnsHeader?: string[];
  controls?: EmpFormControl[];
  data?: MasterData[];
}

export interface EmpFormControl {
  key?: any;
  label?: string;
  required?: boolean;
  maxLength?: any;
  autoIncrement?: boolean;
  type?: string;
  master?: any;
  fileName?: string;
  keyName?: string;
  minLength?: any;
}

export interface RoleStatus {
  statusId?: number;
  name?: string;
  access?: boolean;
  tabName?: string;
}

export interface EmpRoleStatus {
  access?: boolean;
  name?: string;
  child?: RoleStatus[];
}

export interface EmpRoleHierarchy {
  roleId?: number;
  permissions?: ProductConfigs[];
}
