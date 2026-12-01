'use client';

import { Pencil, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { memo } from 'react';
import type { Patient } from '@/lib/types';
import { cn, formatDate, formatPhone } from '@/lib/utils';
import { Avatar, ConditionBadge, Skeleton } from '../ui/misc';

interface Props {
  patients?: Patient[];
  loading: boolean;
  showDoctor: boolean;
  deleteLabel: string;
  highlightId?: string;
  onEdit: (p: Patient) => void;
  onDelete: (p: Patient) => void;
}

const GENDER_SHORT = { male: 'M', female: 'F', other: 'O' } as const;

function Actions({ patient, onEdit, onDelete, deleteLabel }: { patient: Patient } & Pick<Props, 'onEdit' | 'onDelete' | 'deleteLabel'>) {
  return (
    <div className="flex justify-end gap-0.5">
      <button onClick={() => onEdit(patient)} className="rounded-md p-1.5 text-ink-3 hover:bg-canvas hover:text-ink" aria-label={`Edit ${patient.name}`} title="Edit">
        <Pencil className="size-4" />
      </button>
      <button onClick={() => onDelete(patient)} className="rounded-md p-1.5 text-ink-3 hover:bg-critical/8 hover:text-critical" aria-label={`${deleteLabel}: ${patient.name}`} title={deleteLabel}>
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}

export const PatientTable = memo(function PatientTable({ patients, loading, showDoctor, deleteLabel, highlightId, onEdit, onDelete }: Props) {
  if (!patients) {
    return (
      <div className="divide-y divide-line">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-5 py-3.5">
            <Skeleton className="size-9 rounded-full" />
            <Skeleton className="h-4 w-44" />
            <Skeleton className="ml-auto h-5 w-20 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
      <table className="hidden w-full text-left text-sm md:table">
        <thead>
          <tr className="border-b border-line text-[13px] text-ink-3">
            <th className="py-3 pr-3 pl-5 font-medium">Patient</th>
            <th className="px-3 py-3 font-medium">Condition</th>
            {showDoctor && <th className="px-3 py-3 font-medium">Doctor</th>}
            <th className="hidden px-3 py-3 font-medium lg:table-cell">Diagnosis</th>
            <th className="hidden px-3 py-3 font-medium xl:table-cell">Phone</th>
            <th className="px-3 py-3 font-medium">Admitted</th>
            <th className="w-24 py-3 pr-5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {patients.map((p) => (
            <tr key={p._id} className={cn('transition-colors hover:bg-canvas/70', p._id === highlightId && 'animate-row-flash')}>
              <td className="py-3 pr-3 pl-5">
                <div className="flex items-center gap-3">
                  <Avatar name={p.name} />
                  <div className="min-w-0">
                    <span className="block truncate font-medium text-ink">{p.name}</span>
                    <span className="block text-[13px] text-ink-3">
                      {p.age} yrs, {GENDER_SHORT[p.gender]}
                      {p.bloodGroup && `, ${p.bloodGroup}`}
                    </span>
                  </div>
                </div>
              </td>
              <td className="px-3 py-3">
                <ConditionBadge condition={p.condition} />
              </td>
              {showDoctor && (
                <td className="max-w-52 px-3 py-3">
                  {p.doctor ? (
                    <Link href={`/doctors/${p.doctor._id}`} className="block truncate text-ink-2 hover:text-teal-strong">
                      {p.doctor.name}
                    </Link>
                  ) : (
                    <span className="text-ink-3">—</span>
                  )}
                  <span className="block truncate text-[13px] text-ink-3">{p.doctor?.specialization}</span>
                </td>
              )}
              <td className="hidden max-w-48 truncate px-3 py-3 text-ink-2 lg:table-cell">{p.diagnosis ?? <span className="text-ink-3">—</span>}</td>
              <td className="hidden px-3 py-3 text-ink-2 xl:table-cell">{formatPhone(p.phone)}</td>
              <td className="px-3 py-3 whitespace-nowrap text-ink-2">{formatDate(p.admittedAt)}</td>
              <td className="py-3 pr-5">
                <Actions patient={p} onEdit={onEdit} onDelete={onDelete} deleteLabel={deleteLabel} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="divide-y divide-line md:hidden">
        {patients.map((p) => (
          <li key={p._id} className={cn('flex items-start gap-3 px-4 py-3.5', p._id === highlightId && 'animate-row-flash')}>
            <Avatar name={p.name} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="truncate font-medium text-ink">{p.name}</span>
                <ConditionBadge condition={p.condition} />
              </div>
              <p className="mt-0.5 truncate text-[13px] text-ink-2">
                {p.age} yrs{p.diagnosis && `, ${p.diagnosis}`}
              </p>
              <p className="mt-0.5 truncate text-xs text-ink-3">
                {showDoctor && p.doctor ? `${p.doctor.name}, ` : ''}admitted {formatDate(p.admittedAt)}
              </p>
            </div>
            <Actions patient={p} onEdit={onEdit} onDelete={onDelete} deleteLabel={deleteLabel} />
          </li>
        ))}
      </ul>
    </div>
  );
});
