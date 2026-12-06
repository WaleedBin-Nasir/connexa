import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

export type LoadStatus = 'loading' | 'ready' | 'error' | 'offline' | 'server_error';

/**
 * Simulates realistic network latency (550–850 ms, or ~1800 ms when Slow network is enabled)
 * and responds to Demo Panel toggles (offline, server error) so loading/error states are visible.
 */
export function useSimulatedLoad(depsKey: string, initialTrigger = true) {
  const { demoSettings } = useApp();
  const [status, setStatus] = useState<LoadStatus>('loading');
  const timerRef = useRef<number | null>(null);

  const runLoad = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    setStatus('loading');
    const baseDelay = demoSettings.slowNetwork ? 1700 : 520 + Math.floor(Math.random() * 320);

    timerRef.current = window.setTimeout(() => {
      if (demoSettings.simulateServerError) {
        setStatus('server_error');
      } else if (demoSettings.simulateOffline) {
        setStatus('offline');
      } else {
        setStatus('ready');
      }
    }, baseDelay);
  }, [demoSettings.simulateOffline, demoSettings.simulateServerError, demoSettings.slowNetwork]);

  useEffect(() => {
    if (initialTrigger) {
      runLoad();
    }
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [depsKey, initialTrigger, runLoad]);

  return { status, retry: runLoad, setStatus };
}
