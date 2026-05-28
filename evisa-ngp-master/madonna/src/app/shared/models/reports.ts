export interface Filter {
  filter1: string;
  filter2: string;
  filter3: string;
  filter4: string;
  filter5: string;
  filter6: string;
  filter7: string;
}
export interface Nationality {
  id: number;
  name: string;
}
export interface AppraisalList {
  id: string;
  name: string;
  masterCode: string;
}
export interface StatusList {
  id: number;
  masterCode: string;
  description: string;
  sequenceNumber: number;
  name: string;
}

export interface VisaCategoryList {
  id: number;
  masterCode: string;
  description: string;
  sequenceNumber: number;
  name: string;
}
export interface VisaTypeList {
  id: number;
  masterCode: string;
  description: string;
  sequenceNumber: number;
  name: string;
}
export interface ResidencyList {
  id: number;
  name: string;
}
export interface UrlObject {
  name: string;
  group: string;
  apiUrl: string;
  routeUrl: string;
  filter?: Filter | null;
}
