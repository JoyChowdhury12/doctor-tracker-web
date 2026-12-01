'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/form';
import { api, ApiError } from '@/lib/api';

const schema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});
type Values = z.infer<typeof schema>;

const DEMO = { email: 'admin@doctortracker.com', password: 'Admin@12345' };

export function LoginForm() {
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(params.get('expired') ? 'Your session expired. Sign in again to continue.' : null);
  const [showPassword, setShowPassword] = useState(false);
  const [serverState, setServerState] = useState<'checking' | 'ready' | 'waking'>('checking');

  const { register, handleSubmit, setValue, formState } = useForm<Values>({ resolver: zodResolver(schema) });

  // The free-tier API sleeps when idle. Ping it as soon as the page opens so it's
  // awake by the time the user has typed their password.
  useEffect(() => {
    let cancelled = false;
    // Only switch to "waking" if the server still hasn't answered after 2.5 s
    const slow = setTimeout(() => {
      if (!cancelled) setServerState((s) => (s === 'checking' ? 'waking' : s));
    }, 2500);
    const ping = async (attempt = 0): Promise<void> => {
      try {
        const res = await fetch('/api/health', { cache: 'no-store' });
        if (res.ok) {
          clearTimeout(slow);
          if (!cancelled) setServerState('ready');
          return;
        }
      } catch {}
      if (!cancelled && attempt < 12) {
        await new Promise((r) => setTimeout(r, 5000));
        return ping(attempt + 1);
      }
    };
    ping();
    return () => {
      cancelled = true;
      clearTimeout(slow);
    };
  }, []);

  const onSubmit = async (values: Values) => {
    setError(null);
    try {
      await api.post('/auth/login', values);
      const next = params.get('next');
      // Only allow internal redirects
      // Full page load (not client navigation) so the proxy sees the new cookie and no stale cache survives
      window.location.assign(next && next.startsWith('/') && !next.startsWith('//') ? next : '/');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Sign in failed. Try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-4 flex flex-col gap-3 sm:mt-6 sm:gap-3.5 lg:mt-8 lg:gap-4" noValidate>
      {error && (
        <div role="alert" className="rounded-[var(--radius-field)] border border-critical/30 bg-critical/8 px-3.5 py-2.5 text-sm text-critical">
          {error}
        </div>
      )}

      <Field label="Email" error={formState.errors.email?.message}>
        {(p) => <Input {...p} type="email" autoComplete="email" placeholder="you@hospital.com" {...register('email')} />}
      </Field>

      <Field label="Password" error={formState.errors.password?.message}>
        {(p) => (
          <div className="relative">
            <Input {...p} type={showPassword ? 'text' : 'password'} autoComplete="current-password" className="pr-10" {...register('password')} />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-ink-3 hover:text-ink"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        )}
      </Field>

      <Button type="submit" loading={formState.isSubmitting} className="mt-1 h-11 w-full justify-center sm:mt-2">
        Sign in
      </Button>

      <p className="flex items-center gap-2 text-xs text-ink-3" aria-live="polite">
        <span
          className={`size-1.5 rounded-full ${serverState === 'ready' ? 'bg-stable' : 'animate-pulse bg-observation'}`}
          aria-hidden
        />
        {serverState === 'ready' && 'Server is ready'}
        {serverState === 'checking' && 'Connecting to server…'}
        {serverState === 'waking' && 'Waking the server up. This can take up to a minute on free hosting.'}
      </p>

      {/* Phone: one compact row. Desktop: roomier block. */}
      <div className="flex items-center justify-between gap-3 rounded-[var(--radius-field)] border border-dashed border-line-strong px-3 py-2.5 text-[12px] text-ink-2 sm:mt-2 sm:block sm:px-3.5 sm:py-3 sm:text-[13px]">
        <div className="min-w-0">
          <p className="font-medium text-ink">Demo account</p>
          {/* Never truncate the credentials; wrap between email and password instead */}
          <p className="mt-0.5 sm:mt-1">
            <span className="whitespace-nowrap">{DEMO.email}</span> / <span className="whitespace-nowrap">{DEMO.password}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setValue('email', DEMO.email, { shouldValidate: true });
            setValue('password', DEMO.password, { shouldValidate: true });
          }}
          className="shrink-0 rounded-md bg-teal-soft px-2.5 py-1.5 font-medium text-teal-strong hover:text-teal sm:mt-2 sm:bg-transparent sm:p-0 sm:text-teal sm:hover:text-teal-strong"
        >
          Fill in<span className="hidden sm:inline"> demo account</span>
        </button>
      </div>
    </form>
  );
}
