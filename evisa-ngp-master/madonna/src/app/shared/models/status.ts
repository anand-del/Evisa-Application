export interface CheckList {
  id?: number[];
  statusName?: string;
  description?: string;
  isActive?: boolean;
  checkListMapId?: number;
}

export interface MasterCodeName {
  id?: any;
  masterCode?: string;
  name?: string;
}

export interface DocSizeAndType {
  fileSize?: string;
  fileTypes?: string[];
}

export interface CheckListStatus {
  checkListHeader?: string[];
  checkList?: CheckList[];
}

export interface CommonStatus {
  code?: number;
  status?: string;
  message?: string;
}

export interface CommentSubmitInfo {
  data?: CommonStatus;
  processCompleted?: boolean;
  backOfficeProcessCompleted?: boolean;
}

export interface Evoa {
  fileName?: any;
  extension?: any;
  mimeType?: any;
  keyValue?: string;
}
