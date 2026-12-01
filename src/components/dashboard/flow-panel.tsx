'use client';

import { format, parseISO } from 'date-fns';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DashboardData, Trend } from '@/lib/types';
import { useCountUp } from '@/lib/hooks/use-count-up';
import { cn, formatNumber } from '@/lib/utils';
import { Panel, Skeleton, StatusDot } from '../ui/misc';

const PERIOD_LABEL = { '7d': 'last 7 days', '30d': 'last 30 days', '90d': 'last 90 days', '12m': 'last 12 months' };

function TrendNote({ trend }: { trend: Trend }) {
  if (trend.previous === 0 && trend.current === 0) return <span className="text-ink-3">No change</span>;
  const up = trend.change >= 0;
  const Icon = up ? TrendingUp : TrendingDown;
  const pct = Math.abs(trend.change) > 999 ? '999%+' : `${Math.abs(trend.change)}%`;
  return (
    <span className={cn('inline-flex items-center gap-1 font-medium', up ? 'text-stable' : 'text-critical')}>
      <Icon className="size-3.5" aria-hidden />
      {up ? 'Up' : 'Down'} {pct}
      <span className="hidden font-normal text-ink-3 sm:inline">vs previous period</span>
    </span>
  );
}

function Kpi({ label, value, note, live }: { label: string; value: number; note: React.ReactNode; live?: boolean }) {
  const shown = useCountUp(value);
  return (
    <div className="min-w-0 px-5 py-4 sm:py-5">
      <dt className="flex items-center gap-2 text-[13px] text-ink-2">
        {label}
        {live && value > 0 && <StatusDot condition="critical" className="size-2" />}
      </dt>
      <dd className="mt-1 text-[32px] leading-none font-semibold tracking-[-0.03em] text-ink" aria-label={formatNumber(value)}>
        {formatNumber(Math.round(shown))}
      </dd>
      <dd className="mt-2 text-xs leading-snug text-ink-3 lg:truncate">{note}</dd>
    </div>
  );
}

function bucketLabel(date: string, g: DashboardData['range']['granularity'], long = false) {
  const d = parseISO(date.length === 7 ? `${date}-01` : date);
  if (g === 'month') return format(d, long ? 'MMMM yyyy' : 'MMM');
  if (g === 'week') return long ? `Week of ${format(d, 'd MMM yyyy')}` : format(d, 'd MMM');
  return format(d, long ? 'EEE, d MMM yyyy' : 'd MMM');
}

interface TooltipPayload {
  payload: DashboardData['timeline'][number];
}

function FlowTooltip({ active, payload, granularity }: { active?: boolean; payload?: TooltipPayload[]; granularity: DashboardData['range']['granularity'] }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-[var(--radius-field)] border border-line bg-surface px-3 py-2.5 text-[13px] shadow-[0_8px_24px_-8px_rgb(var(--shadow)/0.25)]">
      <p className="font-medium text-ink">{bucketLabel(row.date, granularity, true)}</p>
      <p className="mt-1.5 flex items-center gap-2 text-ink-2">
        <span className="size-2 rounded-full bg-teal" /> Admitted <span className="ml-auto pl-4 font-medium text-ink">{row.patients}</span>
      </p>
      <p className="mt-0.5 flex items-center gap-2 text-ink-2">
        <span className="size-2 rounded-full bg-critical" /> Critical <span className="ml-auto pl-4 font-medium text-ink">{row.critical}</span>
      </p>
      {row.doctors > 0 && <p className="mt-1.5 border-t border-line pt-1.5 text-xs text-ink-3">{row.doctors} doctor{row.doctors > 1 ? 's' : ''} joined</p>}
    </div>
  );
}

/**
 * The dashboard's signature panel: headline numbers sit in the header of the
 * admissions chart they summarise, instead of floating in separate cards.
 */
export function FlowPanel({ data, loading }: { data?: DashboardData; loading: boolean }) {
  if (!data) {
    return (
      <Panel className="p-5">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i}>
              <Skeleton className="h-4 w-24" />
              <Skeleton className="mt-3 h-8 w-20" />
            </div>
          ))}
        </div>
        <Skeleton className="mt-8 h-64 w-full" />
      </Panel>
    );
  }

  const { totals, timeline, range } = data;
  const period = PERIOD_LABEL[range.key];

  return (
    <Panel className={cn('transition-opacity', loading && 'opacity-60')}>
      <dl className="grid grid-cols-2 divide-line border-b border-line lg:grid-cols-4 lg:divide-x [&>div:nth-child(odd)]:border-r [&>div:nth-child(odd)]:border-line lg:[&>div:nth-child(odd)]:border-r-0 [&>div:nth-child(-n+2)]:border-b [&>div:nth-child(-n+2)]:border-line lg:[&>div:nth-child(-n+2)]:border-b-0">
        <Kpi label="Doctors" value={totals.doctors} note={`${totals.newDoctors.current} joined in the ${period}`} />
        <Kpi label="Patients" value={totals.patients} note={`${totals.avgPatientsPerDoctor} per doctor on average`} />
        <Kpi label={`Admitted, ${period}`} value={totals.newPatients.current} note={<TrendNote trend={totals.newPatients} />} />
        <Kpi
          label="Critical right now"
          live
          value={totals.critical}
          note={totals.patients ? `${((totals.critical / totals.patients) * 100).toFixed(1)}% of all patients` : '—'}
        />
      </dl>

      <div className="px-2 pt-4 pb-3 sm:px-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-3">
          <h2 className="text-[15px] font-semibold text-ink">Patient admissions</h2>
          <div className="flex items-center gap-4 text-xs text-ink-2" aria-hidden>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-3 rounded-sm bg-teal" /> All admissions
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-3 rounded bg-critical" /> Admitted critical
            </span>
          </div>
        </div>
        <div className="h-64 sm:h-72" role="img" aria-label={`Patient admissions over the ${period}: ${totals.newPatients.current} in total.`}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={timeline} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
              <defs>
                <linearGradient id="flowFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--teal)" stopOpacity={0.18} />
                  <stop offset="100%" stopColor="var(--teal)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--line)" />
              <XAxis
                dataKey="date"
                tickFormatter={(d) => bucketLabel(d, range.granularity)}
                tick={{ fill: 'var(--ink-3)', fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke: 'var(--line)' }}
                minTickGap={24}
                tickMargin={8}
              />
              <YAxis allowDecimals={false} tick={{ fill: 'var(--ink-3)', fontSize: 12 }} tickLine={false} axisLine={false} width={44} />
              <Tooltip content={<FlowTooltip granularity={range.granularity} />} cursor={{ stroke: 'var(--ink-3)', strokeWidth: 1 }} />
              <Area type="monotone" dataKey="patients" stroke="var(--teal)" strokeWidth={2} fill="url(#flowFill)" activeDot={{ r: 5, strokeWidth: 2, stroke: 'var(--surface)' }} />
              <Line type="monotone" dataKey="critical" stroke="var(--c-critical)" strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--surface)' }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Panel>
  );
}
