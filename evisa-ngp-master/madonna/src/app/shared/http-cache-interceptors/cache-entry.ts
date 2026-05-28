import { HttpResponse } from '@angular/common/http';

export interface CacheEntry {
    url: string;
    body: object;
    response: HttpResponse<any>;
    entryTime: number;
}

export const MAX_CACHE_AGE = 200000; // in milliseconds
