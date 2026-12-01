import { CONDITION_MAP } from '@/lib/constants';
import type { Condition } from '@/lib/types';
import { cn, initials } from '@/lib/utils';

const CONDITION_HINT: Record<Condition, string> = {
  critical: 'Critical: needs immediate attention',
  under_observation: 'Under observation: being monitored closely',
  recovering: 'Recovering: improving under treatment',
  stable: 'Stable: condition is under control',
  discharged: 'Discharged: has left care',
};

/**
 * Motion carries meaning: only conditions that need attention move.
 * Critical pulses like a monitor alarm, under-observation breathes slowly,
 * everything else stays still so urgent rows stand out in a long list.
 */
export function StatusDot({ condition, className }: { condition: Condition; className?: string }) {
  const color = CONDITION_MAP[condition].color;
  if (condition === 'critical') {
    return (
      <span className={cn('relative flex size-1.5 shrink-0', className)} aria-hidden>
        <span className="absolute inline-flex size-full animate-ping rounded-full opacity-75 motion-reduce:hidden" style={{ backgroundColor: color }} />
        <span className="relative inline-flex size-full rounded-full" style={{ backgroundColor: color }} />
      </span>
    );
  }
  return (
    <span
      className={cn('size-1.5 shrink-0 rounded-full', condition === 'under_observation' && 'animate-breathe', className)}
      style={{ backgroundColor: color }}
      aria-hidden
    />
  );
}

export function ConditionBadge({ condition, className }: { condition: Condition; className?: string }) {
  const c = CONDITION_MAP[condition];
  return (
    <span
      title={CONDITION_HINT[condition]}
      className={cn(
        'inline-flex cursor-default items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap transition-[background-color] duration-200 hover:bg-[color-mix(in_srgb,var(--badge)_20%,transparent)]',
        className,
      )}
      style={{ color: c.color, backgroundColor: `color-mix(in srgb, ${c.color} 12%, transparent)`, '--badge': c.color } as React.CSSProperties}
    >
      <StatusDot condition={condition} />
      {c.label}
    </span>
  );
}

/** Deterministic tint per name so the same doctor always gets the same avatar colour. */
const AVATAR_TINTS = ['#1f8a70', '#3b7dc4', '#7a5bc4', '#c4683b', '#2f8a9e', '#9e6b2f', '#5b7a3b'];
export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const tint = AVATAR_TINTS[[...name].reduce((s, ch) => s + ch.charCodeAt(0), 0) % AVATAR_TINTS.length];
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold',
        size === 'sm' && 'size-8 text-xs',
        size === 'md' && 'size-9 text-[13px]',
        size === 'lg' && 'size-14 text-lg',
      )}
      style={{ color: tint, backgroundColor: `color-mix(in srgb, ${tint} 14%, var(--surface))` }}
    >
      {initials(name)}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-md bg-line/70', className)} />;
}

export function Panel({ className, children, ...rest }: React.HTMLAttributes<HTMLElement>) {
  return (
    <section className={cn('rounded-[var(--radius-panel)] border border-line bg-surface', className)} {...rest}>
      {children}
    </section>
  );
}

export function PanelHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 px-5 pt-5">
      <div>
        <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
        {description && <p className="mt-0.5 text-[13px] text-ink-3">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em] text-ink">{title}</h1>
        {description && <p className="mt-1 text-sm text-ink-2">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({ icon, title, description, action }: { icon: React.ReactNode; title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-teal-soft text-teal">{icon}</div>
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-ink-2">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
