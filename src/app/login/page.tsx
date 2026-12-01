import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Logo } from '@/components/shell/app-shell';
import { ThemeToggle } from '@/components/theme-toggle';
import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-pine p-12 text-white lg:flex lg:flex-col">
        <Logo />
        <div className="mt-auto max-w-md">
          <h1 className="text-[40px] leading-[1.08] font-semibold tracking-[-0.025em]">
            Every doctor, every patient, one place.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-white/70">
            Keep doctor records and patient lists up to date, and watch admissions and patient conditions change over
            time.
          </p>
        </div>
        {/* The single orchestrated motion moment: a heartbeat trace drawing itself once */}
        <svg viewBox="0 0 600 120" className="mt-14 w-full" aria-hidden>
          <path
            d="M0 70 H150 L170 70 L185 40 L200 95 L218 20 L236 108 L252 62 L270 70 H370 L388 70 L400 52 L412 82 L424 70 H600"
            fill="none"
            stroke="#7fd4b9"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            className="animate-draw"
          />
        </svg>
      </aside>

      <main className="relative flex flex-col justify-center px-6 py-12 sm:px-12">
        <ThemeToggle tone="onLight" className="absolute top-5 right-5" />
        <div className="mx-auto w-full max-w-sm">
          <Logo className="mb-10 text-ink lg:hidden" />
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
