'use client';

import { Moon, Sun } from 'lucide-react';
import { toggleTheme, useTheme } from '@/lib/theme';
import { cn } from '@/lib/utils';

/** Sun/moon button. The icons cross-rotate so the change reads as one motion. */
export function ThemeToggle({ className, tone = 'onDark' }: { className?: string; tone?: 'onDark' | 'onLight' }) {
  const theme = useTheme();
  const dark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}
      className={cn(
        'relative inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-field)] transition-colors',
        tone === 'onDark' ? 'text-white/70 hover:bg-white/10 hover:text-white' : 'text-ink-2 hover:bg-ink/5 hover:text-ink',
        className,
      )}
    >
      <Sun
        className={cn('absolute size-[18px] transition-all duration-500', dark ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-50 opacity-0')}
        aria-hidden
      />
      <Moon
        className={cn('absolute size-[18px] transition-all duration-500', dark ? 'rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100')}
        aria-hidden
      />
    </button>
  );
}
