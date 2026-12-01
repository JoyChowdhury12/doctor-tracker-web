import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Logo } from '@/components/shell/app-shell';
import { ThemeToggle } from '@/components/theme-toggle';
import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'Sign in' };

/** One heartbeat (P wave, QRS spike, T wave) every 400 units, repeated across the screen. */
function ecgPath(beats: number) {
  const base = 120;
  let d = `M0 ${base}`;
  for (let i = 0; i < beats; i++) {
    const x = i * 400;
    d += ` H${x + 120}`;
    d += ` C${x + 130} ${base} ${x + 135} ${base - 14} ${x + 145} ${base - 14} C${x + 155} ${base - 14} ${x + 160} ${base} ${x + 170} ${base}`; // P
    d += ` H${x + 190} L${x + 198} ${base + 14} L${x + 212} ${base - 86} L${x + 226} ${base + 34} L${x + 236} ${base}`; // QRS
    d += ` H${x + 262} C${x + 276} ${base} ${x + 284} ${base - 24} ${x + 300} ${base - 24} C${x + 316} ${base - 24} ${x + 324} ${base} ${x + 338} ${base}`; // T
  }
  return d + ` H${beats * 400}`;
}

const TRACE = ecgPath(5);

export default function LoginPage() {
  return (
    <div className="monitor-grid relative flex min-h-dvh flex-col overflow-hidden bg-[#0c302a] dark:bg-[#07140f]">
      {/* Soft vignette so the card reads as the focal point */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgb(0_0_0/0.35)_100%)]"
      />

      {/* The monitor trace: a faint full line plus a bright segment sweeping across */}
      <svg
        aria-hidden
        viewBox="0 0 2000 200"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-x-0 top-1/2 h-[200px] w-full -translate-y-1/2 sm:h-[240px]"
      >
        <path d={TRACE} fill="none" stroke="#7fd4b9" strokeOpacity="0.12" strokeWidth="2" strokeLinejoin="round" />
        <path
          d={TRACE}
          fill="none"
          stroke="#8ff0cf"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          className="monitor-sweep"
          style={{ filter: 'drop-shadow(0 0 6px rgb(127 212 185 / 0.9))' }}
        />
      </svg>

      <header className="relative z-10 flex items-center justify-between px-5 py-5 text-white sm:px-8">
        <Logo />
        <ThemeToggle />
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8">
        <div className="w-full max-w-[420px] animate-[pop-down_400ms_ease-out_both]">
          <div className="rounded-[20px] border border-white/10 bg-surface p-7 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.55)] sm:p-9">
            <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em] text-ink">Welcome back</h1>
            <p className="mt-1.5 text-sm text-ink-2">Sign in to manage doctors, patients and the clinic dashboard.</p>
            <Suspense>
              <LoginForm />
            </Suspense>
          </div>
          <p className="mt-6 text-center text-[13px] text-white/55">Every doctor, every patient, one place.</p>
        </div>
      </main>
    </div>
  );
}
