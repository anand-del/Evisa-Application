import { environment } from '@environments/environment';
import { CoreNPMEnvConfig } from '@shared-models/common';

/**
 * For dynamic form npm package
 */
export const coreNPMEnvConfig: CoreNPMEnvConfig = {
  apiEndPoint: environment.apiEndPoint,
  applicationType: environment.applicationType
};
