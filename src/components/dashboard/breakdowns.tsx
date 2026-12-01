'use client';

import Link from 'next/link';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DashboardData } from '@/lib/types';
import { formatNumber, timeAgo } from '@/lib/utils';
import { Avatar, ConditionBadge, Panel, PanelHeader, Skeleton } from '../ui/misc';

const BarTooltip = ({ active, payload, label, unit }: { active?: boolean; payload?: { value: number }[]; label?: string; unit: string }) =>
  active && payload?.length ? (
    <div className="rounded-[var(--radius-field)] border border-line bg-surface px-3 py-2 text-[13px] shadow-[0_8px_24px_-8px_rgb(var(--shadow)/0.25)]">
      <p className="text-ink-2">{label}</p>
      <p className="font-semibold text-ink">
        {formatNumber(payload[0].value)} {unit}
      </p>
    </div>
  ) : null;

/* ───────────── Patients per doctor (top 10) ───────────── */

export function PatientsPerDoctor({ data }: { data?: DashboardData }) {
  return (
    <Panel className="flex h-full flex-col">
      <PanelHeader title="Patients per doctor" description="The 10 doctors with the most patients" action={<Link href="/doctors" className="text-[13px] font-medium text-teal hover:text-teal-strong">All doctors</Link>} />
      <div className="flex-1 px-5 pt-4 pb-5">
        {!data ? (
          <div className="space-y-3">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-7" />)}</div>
        ) : (
          <ol className="space-y-1">
            {data.patientsPerDoctor.map((d, i) => {
              const max = data.patientsPerDoctor[0]?.patients || 1;
              return (
                <li key={d.doctorId}>
                  <Link href={`/doctors/${d.doctorId}`} className="group grid grid-cols-[minmax(0,11rem)_1fr_auto] items-center gap-3 rounded-md px-2 py-1.5 -mx-2 hover:bg-canvas sm:grid-cols-[minmax(0,13rem)_1fr_auto]" title={`${d.name}, ${d.specialization} at ${d.hospital}`}>
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-medium text-ink group-hover:text-teal-strong">{d.name}</span>
                      <span className="block truncate text-xs text-ink-3">{d.specialization}</span>
                    </span>
                    <span className="h-2.5 overflow-hidden" aria-hidden>
                      <span className="animate-grow-x block h-full rounded-r-[4px] bg-teal transition-[width] duration-500" style={{ width: `${(d.patients / max) * 100}%`, animationDelay: `${i * 40}ms` }} />
                    </span>
                    <span className="w-8 text-right text-[13px] font-semibold text-ink tabular-nums">{d.patients}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </Panel>
  );
}

/* ───────────── By specialization ───────────── */

export function BySpecialization({ data }: { data?: DashboardData }) {
  return (
    <Panel className="flex h-full flex-col">
      <PanelHeader title="Patients by specialization" description="Where demand is concentrated" />
      <div className="relative min-h-[360px] flex-1">
        <div className="absolute inset-0 px-2 pt-2 pb-3">
        {!data ? (
          <Skeleton className="m-3 h-[300px]" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.bySpecialization} layout="vertical" margin={{ top: 8, right: 16, bottom: 0, left: 4 }} barCategoryGap={4}>
              <CartesianGrid horizontal={false} stroke="var(--line)" />
              <XAxis type="number" allowDecimals={false} tick={{ fill: 'var(--ink-3)', fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="specialization" width={118} tick={{ fill: 'var(--ink-2)', fontSize: 12 }} tickLine={false} axisLine={false} interval={0} />
              <Tooltip cursor={{ fill: 'var(--canvas)' }} content={<BarTooltip unit="patients" />} />
              <Bar dataKey="patients" fill="var(--teal)" radius={[0, 4, 4, 0]} maxBarSize={14} />
            </BarChart>
          </ResponsiveContainer>
        )}
        </div>
      </div>
    </Panel>
  );
}

/* ───────────── Age groups ───────────── */

export function AgeGroups({ data }: { data?: DashboardData }) {
  return (
    <Panel className="min-w-0">
      <PanelHeader title="Age groups" description="All patients by age" />
      <div className="h-56 px-2 pt-3 pb-3">
        {!data ? (
          <Skeleton className="m-3 h-44" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.byAgeGroup} margin={{ top: 16, right: 12, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--line)" />
              <XAxis dataKey="group" tick={{ fill: 'var(--ink-3)', fontSize: 12 }} tickLine={false} axisLine={{ stroke: 'var(--line)' }} tickMargin={6} />
              <YAxis allowDecimals={false} tick={{ fill: 'var(--ink-3)', fontSize: 12 }} tickLine={false} axisLine={false} width={44} />
              <Tooltip cursor={{ fill: 'var(--canvas)' }} content={<BarTooltip unit="patients" />} />
              <Bar dataKey="count" fill="var(--teal)" radius={[4, 4, 0, 0]} maxBarSize={24} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </Panel>
  );
}

/* ───────────── Gender split + care load ───────────── */

export function GenderSplit({ data }: { data?: DashboardData }) {
  const total = data?.byGender.reduce((s, g) => s + g.count, 0) || 1;
  const order = ['female', 'male', 'other'] as const;
  const shades: Record<string, string> = { female: 'var(--teal)', male: 'var(--c-alt)', other: 'var(--ink-3)' };
  const labels: Record<string, string> = { female: 'Female', male: 'Male', other: 'Other' };
  const rows = order
    .map((g) => ({ gender: g, count: data?.byGender.find((x) => x.gender === g)?.count ?? 0 }))
    .filter((r) => r.count > 0);

  return (
    <Panel className="min-w-0">
      <PanelHeader title="Gender" description="Share of all patients" />
      <div className="px-5 pt-5 pb-5">
        {!data ? (
          <Skeleton className="h-28" />
        ) : (
          <>
            <div className="flex h-3 gap-[2px] overflow-hidden rounded-[4px]" role="img" aria-label={rows.map((r) => `${labels[r.gender]}: ${r.count}`).join(', ')}>
              {rows.map((r) => (
                <div key={r.gender} style={{ flexGrow: r.count, flexBasis: 0, backgroundColor: shades[r.gender] }} />
              ))}
            </div>
            <ul className="mt-4 space-y-2.5">
              {rows.map((r) => (
                <li key={r.gender} className="flex items-center gap-2 text-[13px]">
                  <span className="size-2.5 rounded-[3px]" style={{ backgroundColor: shades[r.gender] }} aria-hidden />
                  <span className="text-ink-2">{labels[r.gender]}</span>
                  <span className="ml-auto font-semibold text-ink">{formatNumber(r.count)}</span>
                  <span className="w-10 text-right text-ink-3">{Math.round((r.count / total) * 100)}%</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 border-t border-line pt-4 text-[13px] text-ink-2">
              {data.totals.doctorsWithoutPatients > 0 ? (
                <p>
                  <span className="font-semibold text-ink">{data.totals.doctorsWithoutPatients}</span> doctor
                  {data.totals.doctorsWithoutPatients > 1 ? 's have' : ' has'} no patients yet.
                </p>
              ) : (
                <p>Every doctor has at least one patient.</p>
              )}
            </div>
          </>
        )}
      </div>
    </Panel>
  );
}

/* ───────────── Recent admissions ───────────── */

export function RecentAdmissions({ data }: { data?: DashboardData }) {
  return (
    <Panel>
      <PanelHeader title="Recently admitted" action={<Link href="/patients" className="text-[13px] font-medium text-teal hover:text-teal-strong">All patients</Link>} />
      <ul className="px-3 pt-3 pb-3">
        {!data
          ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="mx-2 my-2 h-10" />)
          : data.recentPatients.map((p) => (
              <li key={p._id} className="flex items-center gap-3 rounded-md px-2 py-2">
                <Avatar name={p.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-ink">{p.name}</p>
                  <p className="truncate text-xs text-ink-3">
                    {timeAgo(p.admittedAt)}, {p.doctor?.name}
                  </p>
                </div>
                <ConditionBadge condition={p.condition} />
              </li>
            ))}
      </ul>
    </Panel>
  );
}
