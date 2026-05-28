export class TokenDetails {
    token: string;
    permissions?: Array<Permission>;
    employeeName?: string;
    role?: string;
    lastAccessedDateTime?: any;
}

export class Permission {
    name?: string;
    keyValue?: string;
    applicationHierarchyId?: number;
    child?: Array<Permission>;
    routeUrl?: string;
    apiUrl?: string;
    showSideBar?: boolean;
}

export class UserDetails {
    employeeId?: string;
    email?: string;
    emailConfirmed?: boolean;
    phoneNumber?: string;
    phoneNumberConfirmed?: boolean;
    employeeName?: string;
    role?: string;
    lastAccessedDateTime?: any;
    roleId?: number;
    createdBy?: string;
    createdDateTime?: any;
    isActive?: boolean;
    modifiedBy?: any;
    modifiedDateTime?: any;
    twoFactorEnabled?: boolean;
    lockoutEndDateUTC?: any;
    lockoutEnabled?: boolean;
    others?: any;
}
