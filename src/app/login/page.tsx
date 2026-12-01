import type { Metadata } from 'next';
import { Suspense } from 'react';
import { HeartbeatMonitor } from '@/components/heartbeat-monitor';
import { Logo } from '@/components/shell/app-shell';
import { ThemeToggle } from '@/components/theme-toggle';
import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside className="monitor-grid relative hidden overflow-hidden bg-pine px-12 py-10 text-white lg:flex lg:flex-col xl:px-16">
        <Logo />

        {/* Headline, copy and monitor share one left edge and sit in the vertical middle */}
        <div className="my-auto w-full max-w-[520px] py-10">
          <h1 className="text-[clamp(36px,3.4vw,48px)] leading-[1.06] font-semibold tracking-[-0.03em] text-balance">
            Every doctor, every patient, one place.
          </h1>
          <p className="mt-5 max-w-[440px] text-base leading-relaxed text-white/70">
            Keep doctor records and patient lists up to date, and watch admissions and patient conditions change over time.
          </p>
          <HeartbeatMonitor className="mt-12" />
        </div>

        <p className="text-[13px] text-white/45">Admin portal</p>
      </aside>

      <main className="relative flex flex-col px-5 pt-4 pb-10 sm:px-12 lg:py-12">
        {/* Phones/tablets: brand and theme toggle share one top bar. Desktop: brand lives in the green panel. */}
        <header className="flex items-center justify-between lg:absolute lg:top-5 lg:right-5">
          <Logo className="text-ink lg:hidden" />
          <ThemeToggle tone="onLight" />
        </header>
        <div className="mx-auto my-auto w-full max-w-sm pt-10 pb-14 lg:py-0">
          <h2 className="text-2xl font-semibold tracking-[-0.015em] text-ink">Sign in</h2>
          <p className="mt-1.5 text-sm text-ink-2">Use your admin account to open the portal.</p>
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
