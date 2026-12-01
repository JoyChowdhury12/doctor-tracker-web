'use client';

import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { MoreHorizontal, Pencil, Trash2, UserRound } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { memo } from 'react';
import type { Doctor } from '@/lib/types';
import { cn, formatDate, formatPhone } from '@/lib/utils';
import { Avatar, Skeleton } from '../ui/misc';

interface Props {
  doctors?: Doctor[];
  loading: boolean;
  highlightId?: string;
  onEdit: (d: Doctor) => void;
  onDelete: (d: Doctor) => void;
}

function RowMenu({ doctor, onEdit, onDelete }: { doctor: Doctor } & Pick<Props, 'onEdit' | 'onDelete'>) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className="rounded-md p-1.5 text-ink-3 hover:bg-canvas hover:text-ink data-[state=open]:bg-canvas"
        aria-label={`Actions for ${doctor.name}`}
        onClick={(e) => e.stopPropagation()}
      >
        <MoreHorizontal className="size-4" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={4} onClick={(e) => e.stopPropagation()} className="z-50 min-w-44 rounded-[var(--radius-field)] border border-line bg-surface p-1.5 shadow-[0_12px_32px_-12px_rgb(var(--shadow)/0.3)]">
          <DropdownMenu.Item asChild className="flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-sm text-ink outline-none data-[highlighted]:bg-canvas">
            <Link href={`/doctors/${doctor._id}`}>
              <UserRound className="size-4 text-ink-3" /> View patients
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item onSelect={() => onEdit(doctor)} className="flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-sm text-ink outline-none data-[highlighted]:bg-canvas">
            <Pencil className="size-4 text-ink-3" /> Edit details
          </DropdownMenu.Item>
          <DropdownMenu.Item onSelect={() => onDelete(doctor)} className="flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-sm text-critical outline-none data-[highlighted]:bg-critical/8">
            <Trash2 className="size-4" /> Delete doctor
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

/** memo: re-renders only when the rows or handlers change, not on every keystroke in the search box */
export const DoctorTable = memo(function DoctorTable({ doctors, loading, highlightId, onEdit, onDelete }: Props) {
  const router = useRouter();

  if (!doctors) {
    return (
      <div className="divide-y divide-line">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-5 py-3.5">
            <Skeleton className="size-9 rounded-full" />
            <Skeleton className="h-4 w-48" />
            <Skeleton className="ml-auto h-4 w-24" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
      {/* Desktop / tablet: table */}
      <table className="hidden w-full text-left text-sm md:table">
        <thead>
          <tr className="border-b border-line text-[13px] text-ink-3">
            <th className="py-3 pr-3 pl-5 font-medium">Doctor</th>
            <th className="px-3 py-3 font-medium">Hospital</th>
            <th className="hidden px-3 py-3 font-medium xl:table-cell">Contact</th>
            <th className="px-3 py-3 text-right font-medium">Patients</th>
            <th className="hidden px-3 py-3 font-medium lg:table-cell">Joined</th>
            <th className="w-12 py-3 pr-5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {doctors.map((d) => (
            <tr key={d._id} onClick={() => router.push(`/doctors/${d._id}`)} className={cn('cursor-pointer transition-colors hover:bg-canvas/70', d._id === highlightId && 'animate-row-flash')}>
              <td className="py-3 pr-3 pl-5">
                <div className="flex items-center gap-3">
                  <Avatar name={d.name} />
                  <div className="min-w-0">
                    <Link href={`/doctors/${d._id}`} onClick={(e) => e.stopPropagation()} className="block truncate font-medium text-ink hover:text-teal-strong">
                      {d.name}
                    </Link>
                    <span className="block text-[13px] text-ink-3">{d.specialization}</span>
                  </div>
                </div>
              </td>
              <td className="max-w-56 truncate px-3 py-3 text-ink-2">{d.hospital}</td>
              <td className="hidden px-3 py-3 xl:table-cell">
                <span className="block text-ink-2">{formatPhone(d.phone)}</span>
                <span className="block text-[13px] text-ink-3">{d.email}</span>
              </td>
              <td className="px-3 py-3 text-right font-semibold text-ink">{d.patientCount ?? 0}</td>
              <td className="hidden px-3 py-3 text-ink-2 lg:table-cell">{formatDate(d.createdAt)}</td>
              <td className="py-3 pr-5 text-right">
                <RowMenu doctor={d} onEdit={onEdit} onDelete={onDelete} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Mobile: stacked rows */}
      <ul className="divide-y divide-line md:hidden">
        {doctors.map((d) => (
          <li key={d._id} className={cn('flex items-start gap-3 px-4 py-3.5', d._id === highlightId && 'animate-row-flash')}>
            <Avatar name={d.name} />
            <Link href={`/doctors/${d._id}`} className="min-w-0 flex-1">
              <span className="block truncate font-medium text-ink">{d.name}</span>
              <span className="block truncate text-[13px] text-ink-2">
                {d.specialization}, {d.hospital}
              </span>
              <span className="mt-1 block text-xs text-ink-3">
                {d.patientCount ?? 0} patients, joined {formatDate(d.createdAt)}
              </span>
            </Link>
            <RowMenu doctor={d} onEdit={onEdit} onDelete={onDelete} />
          </li>
        ))}
      </ul>
    </div>
  );
});
