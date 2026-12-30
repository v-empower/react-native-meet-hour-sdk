import { NativeModules, requireNativeComponent } from 'react-native';
import ApiServices, { MeetHourApiError } from './services/apiServices';
import type { MeetHourType, MeetHourViewType } from './types';

const { MeetHour } = NativeModules;

const MeetHourView: MeetHourViewType = requireNativeComponent('MeetHourView');

export { MeetHourView };

export default MeetHour as MeetHourType;
export { ApiServices, MeetHourApiError };
export type {
  MeetHourConferenceOptions,
  MeetHourType,
  MeetHourUserInfo,
  MeetHourViewProps,
} from './types';
