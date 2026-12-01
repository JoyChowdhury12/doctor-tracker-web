'use client';

import { ArrowLeft, Building2, CalendarDays, Mail, Pencil, Phone, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { use, useState } from 'react';
import { toast } from 'sonner';
import { DoctorForm } from '@/components/doctors/doctor-form';
import { PatientsList } from '@/components/patients/patients-list';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Avatar, EmptyState, Panel, Skeleton } from '@/components/ui/misc';
import { ApiError } from '@/lib/api';
import { CONDITIONS } from '@/lib/constants';
import { useDeleteDoctor, useDoctor } from '@/lib/queries/doctors';
import { formatDate, formatPhone } from '@/lib/utils';

export function DoctorDetailView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: doctor, error, isPending } = useDoctor(id);
  const deleteDoctor = useDeleteDoctor();
  const [editOpen, setEditOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (error) {
    const notFound = error instanceof ApiError && (error.status === 404 || error.status === 422);
    return (
      <Panel>
        <EmptyState
          icon={<ArrowLeft className="size-5" />}
          title={notFound ? 'This doctor doesn’t exist' : 'Couldn’t load this doctor'}
          description={notFound ? 'They may have been deleted. Go back to the doctor list to find someone else.' : error.message}
          action={<Button variant="secondary" onClick={() => router.push('/doctors')}>Back to doctors</Button>}
        />
      </Panel>
    );
  }

  const total = doctor?.patientCount ?? 0;

  return (
    <>
      <Link href="/doctors" className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-2 hover:text-ink">
        <ArrowLeft className="size-4" /> Doctors
      </Link>

      <Panel className="mb-5 overflow-hidden">
        <div className="flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-start md:justify-between">
          {isPending || !doctor ? (
            <div className="flex items-center gap-4">
              <Skeleton className="size-14 rounded-full" />
              <div>
                <Skeleton className="h-6 w-56" />
                <Skeleton className="mt-2 h-4 w-32" />
              </div>
            </div>
          ) : (
            <div className="flex min-w-0 items-start gap-4">
              <Avatar name={doctor.name} size="lg" />
              <div className="min-w-0">
                <h1 className="text-2xl leading-tight font-semibold tracking-[-0.02em] text-ink">{doctor.name}</h1>
                <p className="mt-0.5 text-sm font-medium text-teal-strong">{doctor.specialization}</p>
                <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-ink-2">
                  <div className="flex items-center gap-1.5">
                    <dt className="sr-only">Hospital</dt>
                    <Building2 className="size-3.5 text-ink-3" aria-hidden />
                    <dd>{doctor.hospital}</dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <dt className="sr-only">Phone</dt>
                    <Phone className="size-3.5 text-ink-3" aria-hidden />
                    <dd>
                      <a href={`tel:${doctor.phone}`} className="hover:text-ink">{formatPhone(doctor.phone)}</a>
                    </dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <dt className="sr-only">Email</dt>
                    <Mail className="size-3.5 text-ink-3" aria-hidden />
                    <dd>
                      <a href={`mailto:${doctor.email}`} className="hover:text-ink">{doctor.email}</a>
                    </dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <dt className="sr-only">Joined</dt>
                    <CalendarDays className="size-3.5 text-ink-3" aria-hidden />
                    <dd>Joined {formatDate(doctor.createdAt)}</dd>
                  </div>
                </dl>
              </div>
            </div>
          )}
          <div className="flex shrink-0 flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setEditOpen(true)} disabled={!doctor}>
              <Pencil className="size-4" /> Edit
            </Button>
            <Button variant="ghost" onClick={() => setConfirmDelete(true)} disabled={!doctor} className="text-critical hover:bg-critical/8 hover:text-critical">
              <Trash2 className="size-4" /> Delete
            </Button>
            <Button onClick={() => setAdding(true)} disabled={!doctor}>
              <Plus className="size-4" /> Add patient
            </Button>
          </div>
        </div>

        {/* This doctor's caseload by condition — same colour vocabulary as the dashboard */}
        {doctor && (
          <div className="border-t border-line bg-canvas/50 px-5 py-4 sm:px-6">
            <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
              <p className="text-sm">
                <span className="text-xl font-semibold text-ink">{total}</span>
                <span className="ml-1.5 text-ink-2">{total === 1 ? 'patient' : 'patients'}</span>
              </p>
              {CONDITIONS.map((c) => {
                const n = doctor.conditionBreakdown[c.value] ?? 0;
                return n ? (
                  <span key={c.value} className="flex items-center gap-1.5 text-[13px] text-ink-2">
                    <span className="size-2 rounded-[3px]" style={{ backgroundColor: c.color }} aria-hidden />
                    {c.label}
                    <span className="font-semibold text-ink">{n}</span>
                  </span>
                ) : null;
              })}
            </div>
            {total > 0 && (
              <div className="mt-3 flex h-2 gap-[2px] overflow-hidden rounded-[4px]" aria-hidden>
                {CONDITIONS.map((c) => {
                  const n = doctor.conditionBreakdown[c.value] ?? 0;
                  return n ? <div key={c.value} style={{ flexGrow: n, flexBasis: 0, backgroundColor: c.color }} /> : null;
                })}
              </div>
            )}
          </div>
        )}
      </Panel>

      <h2 className="mb-3 text-lg font-semibold text-ink">Patients</h2>
      {doctor && <PatientsList doctor={doctor} addOpen={adding} onAddOpenChange={setAdding} />}

      {doctor && (
        <>
          <DoctorForm open={editOpen} onOpenChange={setEditOpen} doctor={doctor} />
          <ConfirmDialog
            open={confirmDelete}
            onOpenChange={setConfirmDelete}
            title="Delete this doctor?"
            description={
              <>
                <strong className="text-ink">{doctor.name}</strong> will be removed
                {total ? (
                  <>
                    , along with their <strong className="text-ink">{total} patients</strong>
                  </>
                ) : null}
                . This can’t be undone.
              </>
            }
            confirmLabel="Delete doctor"
            loading={deleteDoctor.isPending}
            onConfirm={async () => {
              try {
                await deleteDoctor.mutateAsync(doctor._id);
                toast.success(`${doctor.name} deleted`);
                router.push('/doctors');
              } catch (e) {
                toast.error((e as Error).message);
              }
            }}
          />
        </>
      )}
    </>
  );
}
