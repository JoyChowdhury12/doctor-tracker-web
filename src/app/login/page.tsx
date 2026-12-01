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
      {/* Soft vignette keeps the eye on the content */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgb(0_0_0/0.35)_100%)]"
      />

      {/* The monitor trace: a faint full line plus a bright segment sweeping across.
          On phones it runs through the open area above the sign-in sheet. */}
      <svg
        aria-hidden
        viewBox="0 0 2000 200"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-x-0 top-[34%] h-[170px] w-full -translate-y-1/2 sm:h-[220px] lg:top-1/2 lg:h-[240px]"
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

      {/* Phone: headline on top, form as a bottom sheet.
          Desktop: headline left, card right, using the full width of the screen. */}
      <main className="relative z-10 flex flex-1 flex-col justify-between lg:flex-row lg:items-center lg:gap-16 lg:px-[clamp(48px,7vw,120px)] lg:pb-10">
        <section className="px-5 pt-2 pb-8 text-white sm:px-8 sm:pt-4 sm:pb-10 lg:-mt-24 lg:max-w-[540px] lg:p-0">
          <p className="hidden items-center gap-2 text-sm font-semibold text-[#8ff0cf] lg:flex">
            <span className="size-2 rounded-full bg-[#8ff0cf] shadow-[0_0_0_5px_rgb(143_240_207/0.18)]" aria-hidden />
            Admin portal
          </p>
          <h1 className="max-w-[18ch] text-[25px] leading-[1.12] font-semibold tracking-[-0.02em] sm:text-[36px] lg:mt-5 lg:text-[clamp(40px,4.4vw,60px)] lg:leading-[1.04] lg:tracking-[-0.03em]">
            Every doctor, every patient, one place.
          </h1>
          <p className="mt-5 hidden max-w-[440px] text-[17px] leading-relaxed text-white/65 lg:block">
            Keep doctor records and patient lists up to date, and see admissions and critical cases as they happen.
          </p>
        </section>

        <div className="w-full animate-[sheet-up_420ms_cubic-bezier(0.2,0.8,0.2,1)_both] sm:mx-auto sm:mb-10 sm:max-w-[480px] lg:mx-0 lg:mr-10 lg:mb-0 lg:max-w-[460px] lg:shrink-0 xl:mr-[180px]">
          <div className="rounded-t-[24px] bg-surface px-5 pt-5 pb-[max(20px,env(safe-area-inset-bottom))] shadow-[0_-20px_60px_-20px_rgb(0_0_0/0.5)] sm:rounded-[22px] sm:border sm:border-white/10 sm:p-9 lg:p-11 lg:pb-9 lg:shadow-[0_30px_80px_-20px_rgb(0_0_0/0.55)] lg:[&_button[type=submit]]:h-[50px] lg:[&_button[type=submit]]:text-[15px] lg:[&_input]:h-12 lg:[&_input]:text-[15px]">
            <h2 className="text-[22px] leading-tight font-semibold tracking-[-0.02em] text-ink sm:text-2xl lg:text-[30px]">Welcome back</h2>
            <p className="mt-1.5 hidden text-sm text-ink-2 sm:block lg:text-[15px]">Sign in to manage doctors, patients and the clinic dashboard.</p>
            <Suspense>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </main>
    </div>
  );
}
