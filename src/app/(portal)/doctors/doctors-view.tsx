'use client';

import { Plus, Stethoscope } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { DoctorForm } from '@/components/doctors/doctor-form';
import { DoctorTable } from '@/components/doctors/doctor-table';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { DateRangeFilter, MultiSelectFilter, SearchInput, SelectFilter, SortSelect, Toolbar } from '@/components/ui/filters';
import { EmptyState, PageHeader, Panel } from '@/components/ui/misc';
import { Pagination } from '@/components/ui/pagination';
import { SORT_OPTIONS, SPECIALIZATIONS } from '@/lib/constants';
import { useUrlState } from '@/lib/hooks/use-url-state';
import { useDeleteDoctor, useDoctorFacets, useDoctors } from '@/lib/queries/doctors';
import type { Doctor } from '@/lib/types';
import { formatNumber } from '@/lib/utils';

const DEFAULTS = {
  page: 1,
  limit: 10,
  search: '',
  sort: 'newest',
  specialization: [] as string[],
  hospital: '',
  from: '',
  to: '',
};

const SPEC_OPTIONS = SPECIALIZATIONS.map((s) => ({ value: s, label: s }));

export function DoctorsView() {
  const [state, setState, { activeCount, reset }] = useUrlState(DEFAULTS);
  const params = useMemo(
    () => ({ ...state, hospital: state.hospital || undefined, from: state.from || undefined, to: state.to || undefined }),
    [state],
  );
  const { data, isFetching, isPending } = useDoctors(params);
  const { data: facets } = useDoctorFacets();
  const deleteDoctor = useDeleteDoctor();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Doctor | undefined>();
  const [deleting, setDeleting] = useState<Doctor | undefined>();
  const [highlightId, setHighlightId] = useState<string>();

  // Stable callbacks so the memoised table doesn't re-render needlessly
  const onEdit = useCallback((d: Doctor) => {
    setEditing(d);
    setFormOpen(true);
  }, []);
  const onDelete = useCallback((d: Doctor) => setDeleting(d), []);

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      const res = await deleteDoctor.mutateAsync(deleting._id);
      toast.success(`${deleting.name} deleted${res.deletedPatients ? ` with ${res.deletedPatients} patients` : ''}`);
      setDeleting(undefined);
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const hasFilters = activeCount > 0 || !!state.search;
  const isEmpty = data && data.data.length === 0;

  return (
    <>
      <PageHeader
        title="Doctors"
        description={data ? `${formatNumber(data.meta.total)} ${hasFilters ? 'matching' : 'on record'}` : 'Loading…'}
        actions={
          <Button
            onClick={() => {
              setEditing(undefined);
              setFormOpen(true);
            }}
          >
            <Plus className="size-4" /> Add doctor
          </Button>
        }
      />

      <Panel className="overflow-hidden">
        <Toolbar
          search={<SearchInput value={state.search} onChange={(search) => setState({ search })} placeholder="Search name, hospital, phone…" />}
          filters={
            <>
              <MultiSelectFilter label="Specialization" options={SPEC_OPTIONS} value={state.specialization} onChange={(specialization) => setState({ specialization })} />
              <SelectFilter
                label="Hospital"
                options={(facets?.hospitals ?? []).map((h) => ({ value: h, label: h }))}
                value={state.hospital || undefined}
                onChange={(hospital) => setState({ hospital: hospital ?? '' })}
              />
              <DateRangeFilter label="Joined" from={state.from || undefined} to={state.to || undefined} onChange={({ from, to }) => setState({ from: from ?? '', to: to ?? '' })} />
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
            <EmptyState icon={<Stethoscope className="size-5" />} title="No doctors match" description="Try a different search term or remove a filter." action={<Button variant="secondary" onClick={reset}>Clear search and filters</Button>} />
          ) : (
            <EmptyState icon={<Stethoscope className="size-5" />} title="No doctors yet" description="Add your first doctor, then add patients under them." action={<Button onClick={() => setFormOpen(true)}><Plus className="size-4" /> Add doctor</Button>} />
          )
        ) : (
          <DoctorTable highlightId={highlightId} doctors={data?.data} loading={isFetching && !isPending} onEdit={onEdit} onDelete={onDelete} />
        )}

        {data && !isEmpty && (
          <Pagination meta={data.meta} noun={['doctor', 'doctors']} onPageChange={(page) => setState({ page }, { resetPage: false })} onLimitChange={(limit) => setState({ limit })} />
        )}
      </Panel>

      <DoctorForm onSaved={setHighlightId} open={formOpen} onOpenChange={setFormOpen} doctor={editing} hospitals={facets?.hospitals} />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(undefined)}
        title="Delete this doctor?"
        description={
          <>
            <strong className="text-ink">{deleting?.name}</strong> will be removed
            {deleting?.patientCount ? (
              <>
                , along with their <strong className="text-ink">{deleting.patientCount} patients</strong>
              </>
            ) : null}
            . This can’t be undone.
          </>
        }
        confirmLabel="Delete doctor"
        onConfirm={confirmDelete}
        loading={deleteDoctor.isPending}
      />
    </>
  );
}
