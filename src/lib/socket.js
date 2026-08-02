import { io } from 'socket.io-client';
import { tokenStore } from './tokenStore';

// Same origin as the REST API (backend mounts Socket.IO on the http server).
const URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

let socket = null;

/**
 * Lazily create a single shared socket. Auth uses the in-memory backend access
 * token (same as REST) — provided as a function so reconnects always read the
 * freshest token after a silent refresh.
 */
export function getSocket() {
  if (!socket) {
    socket = io(URL, {
      autoConnect: false,
      transports: ['websocket'],
      auth: (cb) => cb({ token: tokenStore.getAccessToken() }),
    });
  }
  return socket;
}

export function ensureConnected() {
  const s = getSocket();
  if (!s.connected) s.connect();
  return s;
}
