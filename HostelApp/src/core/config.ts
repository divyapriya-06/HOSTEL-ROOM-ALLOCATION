import { Platform } from 'react-native';

/**
 * Current machine local IP address.
 * Change this whenever your machine connects to a new Wi-Fi network.
 * Run 'ipconfig' (Windows) or 'ifconfig' (Mac/Linux) to find it.
 */
export const DEV_IP = '10.10.97.133'; 

export const getBaseUrl = () => {
  if (Platform.OS === 'web') return 'http://localhost:5000/api';
  return `http://${DEV_IP}:5000/api`;
};

export const getSocketUrl = () => {
  if (Platform.OS === 'web') return 'http://localhost:5000';
  return `http://${DEV_IP}:5000`;
};
