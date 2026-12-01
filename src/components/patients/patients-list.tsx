'use client';

import { Plus, Users } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { BLOOD_GROUPS, CONDITIONS, GENDERS, SORT_OPTIONS } from '@/lib/constants';
import { useUrlState } from '@/lib/hooks/use-url-state';
import { useDeletePatient, usePatients } from '@/lib/queries/patients';
import type { DoctorRef, Patient } from '@/lib/types';
import { Button } from '../ui/button';
import { ConfirmDialog } from '../ui/confirm-dialog';
import { DateRangeFilter, MultiSelectFilter, SearchInput, SelectFilter, SortSelect, Toolbar } from '../ui/filters';
import { EmptyState, Panel } from '../ui/misc';
import { Pagination } from '../ui/pagination';
import { DoctorPicker } from './doctor-picker';
import { PatientForm } from './patient-form';
import { PatientTable } from './patient-table';

const DEFAULTS = {
  page: 1,
  limit: 10,
  search: '',
  sort: 'newest',
  condition: [] as string[],
  gender: [] as string[],
  bloodGroup: '',
  age: '',
  doctor: '',
  doctorName: '', // display only — keeps the filter chip readable after a refresh
  from: '',
  to: '',
};

const AGE_BANDS = [
  { value: '0-12', label: '0–12' },
  { value: '13-18', label: '13–18' },
  { value: '19-30', label: '19–30' },
  { value: '31-45', label: '31–45' },
  { value: '46-60', label: '46–60' },
  { value: '61-130', label: '60+' },
];

interface Props {
  /** When set, the list is scoped to this doctor's patients (nested REST route). */
  doctor?: DoctorRef;
  addOpen?: boolean;
  onAddOpenChange?: (open: boolean) => void;
}

/** Shared by the Patients page and each doctor's page. */
export function PatientsList({ doctor, addOpen, onAddOpenChange }: Props) {
  const [state, setState, { activeCount, reset }] = useUrlState(DEFAULTS);
  const scoped = !!doctor;

  const params = useMemo(() => {
    const [ageMin, ageMax] = state.age ? state.age.split('-') : [];
    return {
      page: state.page,
      limit: state.limit,
      search: state.search || undefined,
      sort: state.sort,
      condition: state.condition,
      gender: state.gender,
      bloodGroup: state.bloodGroup || undefined,
      ageMin,
      ageMax,
      doctor: scoped ? undefined : state.doctor || undefined,
      from: state.from || undefined,
      to: state.to || undefined,
    };
  }, [state, scoped]);

  const { data, isFetching, isPending } = usePatients(params, doctor?._id);
  const deletePatient = useDeletePatient(doctor?._id);

  const [editing, setEditing] = useState<Patient | undefined>();
  const [deleting, setDeleting] = useState<Patient | undefined>();
  const [highlightId, setHighlightId] = useState<string>();

  // The drawer is open when editing a row, or when the parent's "Add patient" button was pressed
  const formOpen = !!editing || !!addOpen;
  const onFormOpenChange = (open: boolean) => {
    if (open) return;
    setEditing(undefined);
    onAddOpenChange?.(false);
  };

  const onEdit = useCallback((p: Patient) => setEditing(p), []);
  const onDelete = useCallback((p: Patient) => setDeleting(p), []);

  const deleteLabel = scoped ? 'Remove from this doctor' : 'Delete patient';

  const confirmDelete = () => {
    if (!deleting) return;
    const p = deleting;
    setDeleting(undefined); // optimistic: close immediately, the row is already gone
    deletePatient.mutate(p._id, {
      onSuccess: () => toast.success(scoped ? `${p.name} removed from ${doctor!.name}` : `${p.name} deleted`),
      onError: (e) => toast.error(`Couldn’t delete ${p.name}: ${e.message}`),
    });
  };

  const hasFilters = activeCount > 0 || !!state.search;
  const isEmpty = data && data.data.length === 0;

  return (
    <>
      <Panel className="overflow-hidden">
        <Toolbar
          search={<SearchInput value={state.search} onChange={(search) => setState({ search })} placeholder="Search name, diagnosis, phone…" />}
          filters={
            <>
              <MultiSelectFilter label="Condition" options={CONDITIONS} value={state.condition} onChange={(condition) => setState({ condition })} />
              {!scoped && (
                <DoctorPicker
                  variant="filter"
                  value={state.doctor ? { _id: state.doctor, name: state.doctorName || 'Selected', specialization: '' as never } : undefined}
                  onChange={(d) => setState({ doctor: d?._id ?? '', doctorName: d?.name ?? '' })}
                />
              )}
              <DateRangeFilter label="Admitted" from={state.from || undefined} to={state.to || undefined} onChange={({ from, to }) => setState({ from: from ?? '', to: to ?? '' })} />
              <SelectFilter label="Age" options={AGE_BANDS} value={state.age || undefined} onChange={(age) => setState({ age: age ?? '' })} />
              <MultiSelectFilter label="Gender" options={GENDERS} value={state.gender} onChange={(gender) => setState({ gender })} />
              <SelectFilter label="Blood group" options={BLOOD_GROUPS.map((b) => ({ value: b, label: b }))} value={state.bloodGroup || undefined} onChange={(bloodGroup) => setState({ bloodGroup: bloodGroup ?? '' })} />
              {activeCount > 0 && (
                <button onClick={reset} className="h-9 px-2 text-[13px] font-medium whitespace-nowrap text-ink-2 hover:text-ink">
                  Clear filters
                </button>
              )}
            </>
          }
          trailing={<SortSelect value={state.sort} onChange={(sort) => setState({ sort })} options={SORT_OPTIONS} />}
        />

        {isEmpty ? (
          hasFilters ? (
            <EmptyState icon={<Users className="size-5" />} title="No patients match" description="Try a different search term or remove a filter." action={<Button variant="secondary" onClick={reset}>Clear search and filters</Button>} />
          ) : (
            <EmptyState
              icon={<Users className="size-5" />}
              title={scoped ? 'No patients under this doctor yet' : 'No patients yet'}
              description={scoped ? 'Add a patient to start this doctor’s list.' : 'Add a patient and assign them to a doctor.'}
              action={<Button onClick={() => onAddOpenChange?.(true)}><Plus className="size-4" /> Add patient</Button>}
            />
          )
        ) : (
          <PatientTable highlightId={highlightId} patients={data?.data} loading={isFetching && !isPending} showDoctor={!scoped} deleteLabel={deleteLabel} onEdit={onEdit} onDelete={onDelete} />
        )}

        {data && !isEmpty && (
          <Pagination meta={data.meta} noun={['patient', 'patients']} onPageChange={(page) => setState({ page }, { resetPage: false })} onLimitChange={(limit) => setState({ limit })} />
        )}
      </Panel>

      <PatientForm onSaved={setHighlightId} open={formOpen} onOpenChange={onFormOpenChange} patient={editing} fixedDoctor={editing ? undefined : doctor} />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(undefined)}
        title={scoped ? 'Remove this patient?' : 'Delete this patient?'}
        description={
          scoped ? (
            <>
              <strong className="text-ink">{deleting?.name}</strong> will be removed from {doctor!.name}’s patient list and deleted from the system. This can’t be undone.
            </>
          ) : (
            <>
              <strong className="text-ink">{deleting?.name}</strong> and their record will be deleted. This can’t be undone.
            </>
          )
        }
        confirmLabel={scoped ? 'Remove patient' : 'Delete patient'}
        onConfirm={confirmDelete}
      />
    </>
  );
}

