'use client';

import Link from 'next/link';
import { CONDITIONS } from '@/lib/constants';
import type { DashboardData } from '@/lib/types';
import { formatNumber } from '@/lib/utils';
import { Panel, Skeleton } from '../ui/misc';

/**
 * Every patient by condition as one continuous band, in triage order.
 * The legend doubles as a set of shortcuts to the filtered patient list.
 */
export function TriageBand({ data }: { data?: DashboardData }) {
  if (!data) return <Skeleton className="h-[132px] w-full rounded-[var(--radius-panel)]" />;

  const counts = Object.fromEntries(data.byCondition.map((c) => [c.condition, c.count]));
  const total = data.totals.patients || 1;
  const rows = CONDITIONS.map((c) => ({ ...c, count: counts[c.value] ?? 0 }));

  return (
    <Panel className="p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-[15px] font-semibold text-ink">Patients by condition</h2>
        <p className="text-[13px] text-ink-3">{formatNumber(data.totals.patients)} patients in total</p>
      </div>

      <div className="animate-grow-x mt-4 flex h-4 gap-[2px] overflow-hidden rounded-[4px]" role="img" aria-label={rows.map((r) => `${r.label}: ${r.count}`).join(', ')}>
        {rows
          .filter((r) => r.count > 0)
          .map((r) => (
            <div
              key={r.value}
              title={`${r.label}: ${formatNumber(r.count)}`}
              className="h-full transition-[flex-grow] duration-500"
              style={{ flexGrow: r.count, flexBasis: 0, backgroundColor: r.color }}
            />
          ))}
      </div>

      <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 lg:grid-cols-5">
        {rows.map((r) => (
          <li key={r.value}>
            <Link href={`/patients?condition=${r.value}`} className="group block rounded-md">
              <span className="flex items-center gap-2 text-[13px] text-ink-2 group-hover:text-ink">
                <span className="size-2.5 rounded-[3px]" style={{ backgroundColor: r.color }} aria-hidden />
                {r.label}
              </span>
              <span className="mt-0.5 block pl-[18px] text-sm">
                <span className="font-semibold text-ink">{formatNumber(r.count)}</span>
                <span className="ml-1.5 text-ink-3">{((r.count / total) * 100).toFixed(0)}%</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
