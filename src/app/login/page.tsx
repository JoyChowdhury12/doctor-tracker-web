import '@fontsource-variable/sora';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { HeartbeatMonitor } from '@/components/heartbeat-monitor';
import { Logo } from '@/components/shell/app-shell';
import { ThemeToggle } from '@/components/theme-toggle';
import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'Sign in' };

/** Faint "monitor" specks: [left %, top %, opacity] */
const SPECKS: [number, number, number][] = [
  [21, 83, 0.4], [86, 54, 0.3], [10, 23, 0.6], [34, 20, 0.5], [76, 19, 0.35], [53, 48, 0.3],
  [15, 66, 0.25], [44, 71, 0.35], [68, 9, 0.5], [89, 29, 0.4], [27, 12, 0.3], [62, 77, 0.45],
  [8, 41, 0.3], [49, 90, 0.35], [81, 88, 0.5], [92, 71, 0.3], [38, 57, 0.25], [72, 36, 0.3],
  [56, 25, 0.4], [18, 50, 0.2], [64, 62, 0.35], [30, 34, 0.3], [85, 12, 0.25], [12, 88, 0.4],
];

export default function LoginPage() {
  return (
    <div className="sora-font grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside className="monitor-glow relative hidden overflow-hidden px-14 py-9 text-white lg:flex lg:flex-col">
        <div aria-hidden className="monitor-grid pointer-events-none absolute inset-0" />
        {SPECKS.map(([x, y, o], i) => (
          <i key={i} aria-hidden className="absolute size-[3px] rounded-full bg-[#8ff0cf]" style={{ left: `${x}%`, top: `${y}%`, opacity: o }} />
        ))}
        <Logo className="relative" />

        {/* One centred block: headline, copy and monitor share a left edge */}
        <div className="relative mx-auto my-auto w-full max-w-[520px] py-10">
          <h1 className="text-[clamp(36px,3.2vw,46px)] leading-[1.08] font-semibold tracking-[-0.04em] text-balance">
            Every doctor, every patient, one place.
          </h1>
          <p className="mt-5 max-w-[470px] text-[15.5px] leading-relaxed text-pretty text-white/70">
            Keep doctor records and patient lists up to date, and watch admissions and patient conditions change over time.
          </p>
          <HeartbeatMonitor className="mt-11" />
        </div>

        <p className="relative text-[13px] text-white/45">Admin portal</p>
      </aside>

      <main className="relative flex flex-col px-5 pt-4 pb-10 sm:px-12 lg:items-center lg:justify-center lg:py-12">
        {/* Phones/tablets: brand and theme toggle share one top bar. Desktop: brand lives in the green panel. */}
        <header className="flex items-center justify-between lg:absolute lg:top-5 lg:right-5">
          <Logo className="text-ink lg:hidden" />
          <ThemeToggle tone="onLight" />
        </header>
        <div className="mx-auto my-auto w-full max-w-sm pt-10 pb-14 lg:w-[420px] lg:max-w-none lg:rounded-[20px] lg:bg-surface lg:px-8 lg:py-8 lg:shadow-[0_24px_60px_rgb(var(--shadow)/0.14),0_2px_6px_rgb(var(--shadow)/0.06)] login-card">
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-ink">Sign in</h2>
          <p className="mt-1.5 text-sm text-ink-2">Use your admin account to open the portal.</p>
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
