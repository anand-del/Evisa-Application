export interface ApplicationFieldHistory {
    header?: string[];
    data?: any[];
}

export interface ApplicationEventData {
    status?: string;
    screenName?: string;
    comments?: string;
    reviewedBy?: string;
    createdDateTime?: Date;
    checkList?: any[];
    historyId?: string;
}

export interface ApplicationEventHistory {
    header?: string[];
    data?: ApplicationEventData[];
}
