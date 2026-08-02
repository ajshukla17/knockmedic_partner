import { useEffect, useRef } from 'react';
import { ensureConnected, getSocket } from '../../lib/socket';

/**
 * Subscribe to a socket event for the lifetime of the component. The socket is
 * shared across pages and stays connected; we only add/remove this listener.
 * `onEvent` may change between renders without re-subscribing.
 */
export function useRealtime(event, onEvent) {
  const handlerRef = useRef(onEvent);
  handlerRef.current = onEvent;

  useEffect(() => {
    const socket = ensureConnected();
    const fn = (payload) => handlerRef.current?.(payload);
    socket.on(event, fn);
    return () => {
      getSocket().off(event, fn);
    };
  }, [event]);
}
