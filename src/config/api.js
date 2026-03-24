import { Platform } from 'react-native';

const IOS_SIMULATOR_API_URL = 'http://localhost:3001';
const ANDROID_EMULATOR_API_URL = 'http://10.0.2.2:3001';

// For a physical device, replace this with your laptop/server IP.
export const NOTIFICATION_API_BASE_URL =
  Platform.OS === 'android' ? ANDROID_EMULATOR_API_URL : IOS_SIMULATOR_API_URL;
