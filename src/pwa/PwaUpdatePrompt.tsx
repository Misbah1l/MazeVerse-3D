import { useEffect } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

/**
 * Production-only service-worker registration with a small update prompt.
 * Mounted solely in production builds (see main.tsx), so development never
 * registers a service worker. With the prompt strategy a new version waits
 * until the player explicitly reloads — gameplay is never interrupted.
 */
export function PwaUpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError(error) {
      console.warn('[PWA] Service worker registration failed:', error);
    },
  });

  useEffect(() => {
    if (!offlineReady) return;
    const timer = window.setTimeout(() => setOfflineReady(false), 6000);
    return () => window.clearTimeout(timer);
  }, [offlineReady, setOfflineReady]);

  if (!needRefresh && !offlineReady) return null;

  return (
    <div className="pwa-toast" role="status" aria-live="polite">
      {needRefresh ? (
        <>
          <span className="pwa-toast-text">
            A new version of MazeVerse 3D is available.
          </span>
          <button
            type="button"
            className="pwa-toast-btn pwa-toast-btn-primary"
            onClick={() => {
              setNeedRefresh(false);
              void updateServiceWorker(true);
            }}
          >
            Reload
          </button>
          <button
            type="button"
            className="pwa-toast-btn"
            onClick={() => setNeedRefresh(false)}
          >
            Later
          </button>
        </>
      ) : (
        <>
          <span className="pwa-toast-text">
            MazeVerse 3D is ready to play offline.
          </span>
          <button
            type="button"
            className="pwa-toast-btn"
            onClick={() => setOfflineReady(false)}
          >
            Dismiss
          </button>
        </>
      )}
    </div>
  );
}
