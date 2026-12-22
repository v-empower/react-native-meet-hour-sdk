import { NativeModules, requireNativeComponent } from 'react-native';
import ApiServices from './services/apiServices';
import type { MeetHourType, MeetHourViewType } from './types';

const { MeetHour } = NativeModules;

const MeetHourView: MeetHourViewType = requireNativeComponent('MeetHourView');

export { MeetHourView };

export default MeetHour as MeetHourType;

// REST API client: every public v1.2 endpoint (see README). ApiServices is the 3.0 static API, kept working.
export { ApiServices };
export { MeetHourClient, SDK_VERSION } from './services/apiServices';
export type {
  MeetHourClientConfig,
  MeetHourTransport,
  MeetHourHttpRequest,
  MeetHourHttpResponse,
} from './services/apiServices';
export {
  MeetHourApiError,
  MeetHourValidationError,
  MeetHourNetworkError,
} from './services/errors';
export { ENDPOINTS } from './services/endpoints';
export type {
  EndpointName,
  EndpointDefinition,
  ModuleName,
} from './services/endpoints';
export type * from './types/requests';
export type {
  MeetHourConferenceOptions,
  MeetHourUserInfo,
  MeetHourViewProps,
  MeetHourType,
  MeetHourViewType,
} from './types';
