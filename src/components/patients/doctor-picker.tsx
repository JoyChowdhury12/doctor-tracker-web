'use client';

import * as Popover from '@radix-ui/react-popover';
import { Check, ChevronDown, Search } from 'lucide-react';
import { useState } from 'react';
import { useDebouncedValue } from '@/lib/hooks/use-debounce';
import { useDoctorOptions } from '@/lib/queries/doctors';
import type { DoctorRef } from '@/lib/types';
import { cn } from '@/lib/utils';

/**
 * Searchable doctor picker. Options are fetched from the server as you type
 * (20 at a time), so it stays fast with thousands of doctors.
 */
export function DoctorPicker({
  id,
  value,
  onChange,
  invalid,
  placeholder = 'Choose a doctor',
  variant = 'field',
}: {
  id?: string;
  value?: DoctorRef;
  onChange: (d: DoctorRef | undefined) => void;
  invalid?: boolean;
  placeholder?: string;
  variant?: 'field' | 'filter';
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const debounced = useDebouncedValue(search, 250);
  const { data, isFetching } = useDoctorOptions(debounced, open);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        id={id}
        aria-invalid={invalid || undefined}
        className={cn(
          variant === 'field'
            ? 'flex h-10 w-full items-center justify-between gap-2 rounded-[var(--radius-field)] border border-line-strong bg-surface px-3 text-left text-sm hover:border-ink-3 aria-[invalid=true]:border-critical'
            : cn(
                'inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-field)] border px-3 text-[13px] font-medium whitespace-nowrap',
                value ? 'border-teal/40 bg-teal-soft text-teal-strong' : 'border-line-strong bg-surface text-ink-2 hover:border-ink-3 hover:text-ink',
              ),
        )}
      >
        {variant === 'field' ? (
          <span className={cn('truncate', value ? 'text-ink' : 'text-ink-3')}>
            {value ? `${value.name}, ${value.specialization}` : placeholder}
          </span>
        ) : (
          <span className="max-w-44 truncate">Doctor{value && <span className="font-normal">: {value.name}</span>}</span>
        )}
        <ChevronDown className="size-4 shrink-0 opacity-60" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          className="z-[60] w-[var(--radix-popover-trigger-width)] min-w-72 rounded-[var(--radius-field)] border border-line bg-surface shadow-[0_12px_32px_-12px_rgb(var(--shadow)/0.3)] data-[state=open]:animate-[pop-down_120ms_ease-out] data-[state=closed]:animate-[fade-out_100ms_ease-in]"
        >
          <div className="relative border-b border-line">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3" />
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search doctors…"
              className="h-10 w-full bg-transparent pr-3 pl-9 text-sm focus:outline-none"
            />
          </div>
          <div className="max-h-64 overflow-y-auto p-1.5" role="listbox">
            {variant === 'filter' && value && (
              <button
                onClick={() => {
                  onChange(undefined);
                  setOpen(false);
                }}
                className="w-full rounded-md px-2.5 py-2 text-left text-[13px] text-ink-2 hover:bg-canvas"
              >
                Any doctor
              </button>
            )}
            {data?.length === 0 && <p className="px-2.5 py-3 text-[13px] text-ink-3">No doctors match “{debounced}”.</p>}
            {!data && isFetching && <p className="px-2.5 py-3 text-[13px] text-ink-3">Loading…</p>}
            {data?.map((d) => (
              <button
                key={d._id}
                role="option"
                aria-selected={value?._id === d._id}
                onClick={() => {
                  onChange(d);
                  setOpen(false);
                  setSearch('');
                }}
                className="flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left hover:bg-canvas"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm text-ink">{d.name}</span>
                  <span className="block truncate text-xs text-ink-3">
                    {d.specialization}, {d.hospital}
                  </span>
                </span>
                {value?._id === d._id && <Check className="size-4 shrink-0 text-teal" />}
              </button>
            ))}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
