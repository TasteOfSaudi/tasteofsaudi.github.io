import { useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
window.addEventListener('popstate', notify);

export function navigate(path: string) {
  if (path === location.pathname) return;
  history.pushState(null, '', path);
  window.scrollTo({ top: 0 });
  notify();
}

export function usePath() {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb); },
    () => location.pathname,
  );
}
