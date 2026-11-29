'use client';

import { Moon, Sun } from 'lucide-react';
import { type ReactNode, useEffect, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';

const THEME_EVENT = 'ecomerece:theme';
const STORAGE_KEY = 'theme';

function subscribe(listener: () => void): () => void {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  window.addEventListener(THEME_EVENT, listener);
  media.addEventListener('change', listener);

  return () => {
    window.removeEventListener(THEME_EVENT, listener);
    media.removeEventListener('change', listener);
  };
}

function getSnapshot(): boolean {
  return document.documentElement.classList.contains('dark');
}

function getServerSnapshot(): false {
  return false;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // The inline head script already applied the stored preference before paint.
  // This only keeps unstored visitors in sync with an OS theme change.
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const followSystem = (event: MediaQueryListEvent) => {
      if (window.localStorage.getItem(STORAGE_KEY) !== null) return;
      document.documentElement.classList.toggle('dark', event.matches);
      window.dispatchEvent(new Event(THEME_EVENT));
    };

    media.addEventListener('change', followSystem);
    return () => media.removeEventListener('change', followSystem);
  }, []);

  return <>{children}</>;
}

export function ThemeToggle() {
  const isDark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function toggle() {
    const next = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? 'true' : 'false');
    } catch {
      // Storage can be unavailable (private mode); the toggle still applies.
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="size-10"
    >
      {isDark ? <Sun aria-hidden /> : <Moon aria-hidden />}
    </Button>
  );
}
