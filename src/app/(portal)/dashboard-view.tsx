'use client';

import { RefreshCw } from 'lucide-react';
import { AgeGroups, BySpecialization, GenderSplit, PatientsPerDoctor, RecentAdmissions } from '@/components/dashboard/breakdowns';
import { FlowPanel } from '@/components/dashboard/flow-panel';
import { TriageBand } from '@/components/dashboard/triage-band';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/misc';
import { useUrlState } from '@/lib/hooks/use-url-state';
import { useDashboard } from '@/lib/queries/misc';
import type { RangeKey } from '@/lib/types';
import { cn } from '@/lib/utils';

const RANGES: { value: RangeKey; label: string }[] = [
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
  { value: '12m', label: '12 months' },
];

const DEFAULTS = { range: '30d' };

export function DashboardView() {
  const [state, setState] = useUrlState(DEFAULTS);
  const range = (RANGES.some((r) => r.value === state.range) ? state.range : '30d') as RangeKey;
  const { data, isFetching, isError, error, refetch } = useDashboard(range);

  return (
    <>
      <PageHeader
        title="Overview"
        description="Doctors, patients and admissions across the clinic."
        actions={
          <div role="radiogroup" aria-label="Time range" className="inline-flex rounded-[var(--radius-field)] border border-line-strong bg-surface p-0.5">
            {RANGES.map((r) => (
              <button
                key={r.value}
                role="radio"
                aria-checked={range === r.value}
                onClick={() => setState({ range: r.value })}
                className={cn(
                  'rounded-[6px] px-3 py-1.5 text-[13px] font-medium transition-colors',
                  range === r.value ? 'bg-pine text-white' : 'text-ink-2 hover:text-ink',
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
        }
      />

      {isError && !data ? (
        <div className="flex flex-col items-start gap-3 rounded-[var(--radius-panel)] border border-critical/30 bg-critical/5 p-5 text-sm text-ink">
          <p>The dashboard couldn’t load. {(error as Error)?.message}</p>
          <Button variant="secondary" size="sm" onClick={() => refetch()}>
            <RefreshCw className="size-3.5" /> Try again
          </Button>
        </div>
      ) : (
        <div className="flex min-w-0 flex-col gap-5">
          <FlowPanel data={data} loading={isFetching} />
          <TriageBand data={data} />
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
            <div className="min-w-0 lg:col-span-3">
              <PatientsPerDoctor data={data} />
            </div>
            <div className="min-w-0 lg:col-span-2">
              <BySpecialization data={data} />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            <AgeGroups data={data} />
            <GenderSplit data={data} />
            <div className="min-w-0 md:col-span-2 xl:col-span-1">
              <RecentAdmissions data={data} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
