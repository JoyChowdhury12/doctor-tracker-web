'use client';

import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';
const STORAGE_KEY = 'dt-theme';

/**
 * Runs inline in <head> before first paint, so a dark-mode user never sees
 * a white flash. Saved choice wins; otherwise follow the OS setting.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem('${STORAGE_KEY}');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.classList.toggle('dark',t==='dark')}catch(e){}})()`;

const isDark = () => document.documentElement.classList.contains('dark');

function applyTheme(theme: Theme, persist: boolean) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* private mode etc. — theme still applies for this visit */
    }
  }
}

function hasSavedChoice() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

/* The <html> class is the single source of truth; components subscribe to it. */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  // Follow OS changes until the user has picked a theme themselves
  const media = matchMedia('(prefers-color-scheme: dark)');
  const onSystem = (e: MediaQueryListEvent) => {
    if (!hasSavedChoice()) applyTheme(e.matches ? 'dark' : 'light', false);
  };
  media.addEventListener('change', onSystem);

  return () => {
    observer.disconnect();
    media.removeEventListener('change', onSystem);
  };
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    subscribe,
    () => (isDark() ? 'dark' : 'light'),
    () => 'light', // server render; corrected right after hydration
  );
}

/**
 * Switch theme with a circular reveal that grows from where the user tapped.
 * Falls back to an instant switch where View Transitions aren't supported
 * or the user prefers reduced motion.
 */
export function toggleTheme(origin?: { x: number; y: number }) {
  const next: Theme = isDark() ? 'light' : 'dark';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };

  if (!doc.startViewTransition || reduceMotion) {
    applyTheme(next, true);
    return;
  }

  const x = origin?.x ?? innerWidth / 2;
  const y = origin?.y ?? innerHeight / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

  const transition = doc.startViewTransition(() => applyTheme(next, true));
  transition.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 520, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
    );
  });
}
