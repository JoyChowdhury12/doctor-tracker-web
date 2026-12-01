'use client';

import * as Popover from '@radix-ui/react-popover';
import { Calendar, Check, ChevronDown, Search, X } from 'lucide-react';
import { subDays } from 'date-fns';
import { useEffect, useState } from 'react';
import { useDebouncedValue } from '@/lib/hooks/use-debounce';
import { cn, formatShortDate, toDateInput } from '@/lib/utils';

/* ───────────── Search (debounced, synced with URL) ───────────── */

export function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  const [text, setText] = useState(value);
  const [prevValue, setPrevValue] = useState(value);
  const debounced = useDebouncedValue(text, 300);

  // URL → input (e.g. Back button or "Clear filters"): adjust state during render, no effect needed
  if (value !== prevValue) {
    setPrevValue(value);
    setText(value);
  }
  // input → URL, debounced so we don't hit the API on every keystroke
  useEffect(() => {
    if (debounced !== value) onChange(debounced);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  return (
    <div className="relative w-full sm:w-72">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3" aria-hidden />
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-9 w-full rounded-[var(--radius-field)] border border-line-strong bg-surface pr-8 pl-9 text-sm placeholder:text-ink-3 hover:border-ink-3 focus:border-teal focus:ring-2 focus:ring-teal/20 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {text && (
        <button
          onClick={() => setText('')}
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-ink-3 hover:text-ink"
          aria-label="Clear search"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}

/* ───────────── Filter trigger button ───────────── */

function Trigger({ label, summary, active, ...props }: { label: string; summary?: string; active: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(
        'inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-field)] border px-3 text-[13px] font-medium whitespace-nowrap transition-colors',
        active ? 'border-teal/40 bg-teal-soft text-teal-strong' : 'border-line-strong bg-surface text-ink-2 hover:border-ink-3 hover:text-ink',
      )}
    >
      <span className="max-w-48 truncate">
        {label}
        {summary && <span className="font-normal">: {summary}</span>}
      </span>
      <ChevronDown className="size-3.5 opacity-60" />
    </button>
  );
}

const popoverContent =
  'z-50 min-w-56 rounded-[var(--radius-field)] border border-line bg-surface p-1.5 shadow-[0_12px_32px_-12px_rgb(var(--shadow)/0.3)] data-[state=open]:animate-[pop-down_120ms_ease-out] data-[state=closed]:animate-[fade-out_100ms_ease-in]';

/* ───────────── Multi-select (checkbox list) ───────────── */

interface Option {
  value: string;
  label: string;
  color?: string;
}

export function MultiSelectFilter({ label, options, value, onChange }: { label: string; options: readonly Option[]; value: string[]; onChange: (v: string[]) => void }) {
  const summary =
    value.length === 0 ? undefined : value.length === 1 ? options.find((o) => o.value === value[0])?.label : `${value.length} selected`;
  const toggle = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Trigger label={label} summary={summary} active={value.length > 0} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="start" sideOffset={6} className={cn(popoverContent, 'max-h-80 overflow-y-auto')}>
          <div role="group" aria-label={label}>
            {options.map((o) => {
              const checked = value.includes(o.value);
              return (
                <button
                  key={o.value}
                  role="menuitemcheckbox"
                  aria-checked={checked}
                  onClick={() => toggle(o.value)}
                  className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm text-ink hover:bg-canvas"
                >
                  <span className={cn('flex size-4 items-center justify-center rounded border', checked ? 'border-teal bg-teal text-white' : 'border-line-strong')}>
                    {checked && <Check className="size-3" strokeWidth={3} />}
                  </span>
                  {o.color && <span className="size-2 rounded-full" style={{ backgroundColor: o.color }} />}
                  {o.label}
                </button>
              );
            })}
          </div>
          {value.length > 0 && (
            <button onClick={() => onChange([])} className="mt-1 w-full rounded-md border-t border-line px-2.5 pt-2 pb-1 text-left text-[13px] text-ink-2 hover:text-ink">
              Clear selection
            </button>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/* ───────────── Single select ───────────── */

export function SelectFilter({ label, options, value, onChange }: { label: string; options: readonly Option[]; value?: string; onChange: (v: string | undefined) => void }) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Trigger label={label} summary={current?.label} active={!!current} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="start" sideOffset={6} className={cn(popoverContent, 'max-h-80 overflow-y-auto')}>
          {[{ value: '', label: `Any ${label.toLowerCase()}` }, ...options].map((o) => (
            <button
              key={o.value || 'any'}
              onClick={() => {
                onChange(o.value || undefined);
                setOpen(false);
              }}
              className="flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left text-sm text-ink hover:bg-canvas"
            >
              {o.label}
              {(value ?? '') === o.value && <Check className="size-4 text-teal" />}
            </button>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/* ───────────── Date range ───────────── */

const PRESETS = [
  { label: 'Last 7 days', days: 7 },
  { label: 'Last 30 days', days: 30 },
  { label: 'Last 90 days', days: 90 },
  { label: 'Last 12 months', days: 365 },
];

export function DateRangeFilter({ label, from, to, onChange }: { label: string; from?: string; to?: string; onChange: (r: { from?: string; to?: string }) => void }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ from: from ?? '', to: to ?? '' });
  const onOpenChange = (next: boolean) => {
    if (next) setDraft({ from: from ?? '', to: to ?? '' }); // start from the applied range each time
    setOpen(next);
  };

  const summary =
    from && to ? `${formatShortDate(from)} – ${formatShortDate(to)}` : from ? `from ${formatShortDate(from)}` : to ? `until ${formatShortDate(to)}` : undefined;
  const today = toDateInput(new Date());

  const apply = (r: { from?: string; to?: string }) => {
    onChange({ from: r.from || undefined, to: r.to || undefined });
    setOpen(false);
  };

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger asChild>
        <Trigger label={label} summary={summary} active={!!(from || to)} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="start" sideOffset={6} className={cn(popoverContent, 'w-72 p-3')}>
          <div className="grid grid-cols-2 gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.days}
                onClick={() => apply({ from: toDateInput(subDays(new Date(), p.days - 1)), to: today })}
                className="rounded-md border border-line px-2 py-1.5 text-[13px] text-ink-2 hover:border-teal/40 hover:bg-teal-soft hover:text-teal-strong"
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3">
            <label className="flex flex-col gap-1 text-xs text-ink-2">
              From
              <input type="date" max={draft.to || today} value={draft.from} onChange={(e) => setDraft((d) => ({ ...d, from: e.target.value }))} className="h-9 rounded-md border border-line-strong px-2 text-[13px] text-ink" />
            </label>
            <label className="flex flex-col gap-1 text-xs text-ink-2">
              To
              <input type="date" min={draft.from} max={today} value={draft.to} onChange={(e) => setDraft((d) => ({ ...d, to: e.target.value }))} className="h-9 rounded-md border border-line-strong px-2 text-[13px] text-ink" />
            </label>
          </div>
          <div className="mt-3 flex justify-between gap-2">
            <button onClick={() => apply({})} className="text-[13px] text-ink-2 hover:text-ink">
              Clear
            </button>
            <button onClick={() => apply(draft)} className="inline-flex items-center gap-1.5 rounded-md bg-teal px-3 py-1.5 text-[13px] font-medium text-white hover:bg-teal-strong">
              <Calendar className="size-3.5" /> Apply
            </button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/* ───────────── Toolbar layout ───────────── */

export function Toolbar({ search, filters, trailing }: { search: React.ReactNode; filters: React.ReactNode; trailing?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-b border-line p-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        {search}
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">{filters}</div>
      </div>
      {trailing && <div className="flex items-center gap-2">{trailing}</div>}
    </div>
  );
}

export function SortSelect({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: readonly Option[] }) {
  return (
    <label className="flex items-center gap-2 text-[13px] text-ink-3">
      Sort
      <span className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 appearance-none rounded-[var(--radius-field)] border border-line-strong bg-surface pr-8 pl-3 text-[13px] font-medium text-ink hover:border-ink-3"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-ink-3" />
      </span>
    </label>
  );
}
