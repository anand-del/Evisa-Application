import { environment } from '@environments/environment';
import { CoreNPMEnvConfig } from '@models/interfaces';

/**
 * For dynamic form npm package
 */
export const coreNPMEnvConfig: CoreNPMEnvConfig = {
  apiEndPoint: environment.apiEndPoint,
  applicationType: environment.applicationType
};
