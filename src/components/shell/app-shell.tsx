import Link from 'next/link';
import { Suspense } from 'react';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '../theme-toggle';
import { DesktopNav, MobileNav, UserMenu } from './nav';

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <rect width="32" height="32" rx="8" fill="#1e5a4f" />
        <path d="M5 17h5l2.5-6 4 11 3-8 1.5 3H27" fill="none" stroke="#7fd4b9" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-[17px] font-semibold tracking-[-0.01em]">Doctor Tracker</span>
    </span>
  );
}

/** Server component: the frame prerenders; only the active-link state is client-side. */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:pl-60">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-pine px-3 py-5 text-white lg:flex">
        <Link href="/" className="px-2.5">
          <Logo />
        </Link>
        <Suspense fallback={<DesktopNav static />}>
          <DesktopNav />
        </Suspense>
        <div className="mt-auto flex items-center gap-1 border-t border-white/10 pt-3">
          <div className="min-w-0 flex-1">
            <UserMenu />
          </div>
          <ThemeToggle />
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-pine px-4 text-white lg:hidden">
        <Link href="/">
          <Logo />
        </Link>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <UserMenu compact />
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:pt-10 lg:pb-12">{children}</main>

      <Suspense fallback={<MobileNav static />}>
        <MobileNav />
      </Suspense>
    </div>
  );
}
