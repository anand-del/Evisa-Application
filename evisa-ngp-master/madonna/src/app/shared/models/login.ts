import { Languages } from './common';

export interface Login {
  userContext: UserContext;
}
export interface UserContext {
  employeeName: string;
  role: string;
  permissions?: PermissionsEntity[] | null;
  lastAccessedDateTime: string;
  token: string;
  defaultRoute: string;
}
export interface PermissionsEntity {
  'name': string;
  'applicationHierarchyId': number;
  'hierarchyPath'?: string[] | null;
  'keyValue': string;
  'apiUrl': string;
  'apiMethod'?: null;
  'routeUrl': string;
  'showSideBar': boolean;
  'fa-icon'?: string | null;
  'child'?: ChildEntity[] | null;
}
export interface ChildEntity {
  'name': string;
  'applicationHierarchyId': number;
  'hierarchyPath'?: string[] | null;
  'keyValue': string;
  'apiUrl': string;
  'apiMethod': string;
  'routeUrl': string;
  'showSideBar': boolean;
  'fa-icon'?: null;
  'child'?: null[] | null;
}

export interface LanguageData {
  allMissionLang?: Array<Languages>;
  currentLanguage?: string;
  currentMission?: string;
}
