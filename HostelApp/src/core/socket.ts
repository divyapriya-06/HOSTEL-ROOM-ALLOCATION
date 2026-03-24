import { io } from 'socket.io-client';
import { getSocketUrl } from './config';

export const socket = io(getSocketUrl(), {
  autoConnect: false,
});
