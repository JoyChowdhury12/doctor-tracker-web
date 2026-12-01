'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { BLOOD_GROUPS, CONDITIONS, GENDERS } from '@/lib/constants';
import { handleFormError } from '@/lib/form-errors';
import { useCreatePatient, useUpdatePatient } from '@/lib/queries/patients';
import type { DoctorRef, Patient } from '@/lib/types';
import { cn, toDateInput } from '@/lib/utils';
import { Button } from '../ui/button';
import { Drawer } from '../ui/drawer';
import { Field, Input, Select, Textarea } from '../ui/form';
import { DoctorPicker } from './doctor-picker';

const schema = z.object({
  name: z.string().trim().min(2, 'Enter the patient’s full name').max(100),
  age: z.coerce.number<string>({ error: 'Enter an age' }).int('Use whole years').min(0, 'Age can’t be negative').max(130, 'Check the age'),
  gender: z.enum(['male', 'female', 'other'], { error: 'Choose a gender' }),
  phone: z.string().trim().regex(/^\+?[0-9][0-9\s-]{6,18}$/, 'Enter a valid phone number'),
  email: z.union([z.email('Enter a valid email address'), z.literal('')]),
  bloodGroup: z.string(),
  condition: z.enum(['stable', 'recovering', 'under_observation', 'critical', 'discharged']),
  diagnosis: z.string().trim().max(200),
  notes: z.string().trim().max(1000, 'Keep notes under 1000 characters'),
  admittedAt: z.string().min(1, 'Choose the admission date'),
  doctor: z.custom<DoctorRef>((v) => !!v, 'Choose a doctor'),
});
type FormIn = z.input<typeof schema>;
type FormOut = z.output<typeof schema>;
const FIELDS = ['name', 'age', 'gender', 'phone', 'email', 'bloodGroup', 'condition', 'diagnosis', 'notes', 'admittedAt', 'doctor'] as const;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient?: Patient; // edit mode
  fixedDoctor?: DoctorRef; // adding from a doctor's page → doctor is preset and locked
  onSaved?: (id: string) => void;
}

const empty = (doctor?: DoctorRef): FormIn => ({
  name: '',
  age: '',
  gender: '' as FormIn['gender'],
  phone: '',
  email: '',
  bloodGroup: '',
  condition: 'stable',
  diagnosis: '',
  notes: '',
  admittedAt: toDateInput(new Date()),
  doctor: doctor as DoctorRef,
});

export function PatientForm({ open, onOpenChange, patient, fixedDoctor, onSaved }: Props) {
  const isEdit = !!patient;
  const create = useCreatePatient(fixedDoctor?._id);
  const update = useUpdatePatient();
  const { register, handleSubmit, reset, control, setError, formState } = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver(schema),
    defaultValues: empty(fixedDoctor),
  });

  useEffect(() => {
    if (!open) return;
    reset(
      patient
        ? {
            name: patient.name,
            age: String(patient.age),
            gender: patient.gender,
            phone: patient.phone,
            email: patient.email ?? '',
            bloodGroup: patient.bloodGroup ?? '',
            condition: patient.condition,
            diagnosis: patient.diagnosis ?? '',
            notes: patient.notes ?? '',
            admittedAt: toDateInput(patient.admittedAt),
            doctor: patient.doctor,
          }
        : empty(fixedDoctor),
    );
  }, [open, patient, fixedDoctor, reset]);

  const onSubmit = async ({ doctor, ...values }: FormOut) => {
    const input = { ...values, doctor: doctor._id };
    try {
      if (isEdit) {
        await update.mutateAsync({ id: patient._id, input });
        toast.success('Patient updated');
        onSaved?.(patient._id);
      } else {
        const created = await create.mutateAsync(input);
        toast.success(`${created.name} added${fixedDoctor ? ` to ${fixedDoctor.name}` : ''}`);
        onSaved?.(created._id);
      }
      onOpenChange(false);
    } catch (err) {
      handleFormError(err, setError, FIELDS);
    }
  };

  const e = formState.errors;

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      title={isEdit ? 'Edit patient' : 'Add patient'}
      description={isEdit ? patient.name : fixedDoctor ? `Under ${fixedDoctor.name}` : 'Add a patient and assign a doctor.'}
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="patient-form" loading={formState.isSubmitting}>
            {isEdit ? 'Save changes' : 'Add patient'}
          </Button>
        </>
      }
    >
      <form id="patient-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <Field label="Full name" error={e.name?.message}>
          {(p) => <Input {...p} placeholder="Karim Uddin" autoFocus {...register('name')} />}
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Age" error={e.age?.message}>
            {(p) => <Input {...p} type="number" inputMode="numeric" min={0} max={130} placeholder="42" {...register('age')} />}
          </Field>
          <Field label="Gender" error={e.gender?.message}>
            {(p) => (
              <Select {...p} {...register('gender')}>
                <option value="" disabled>
                  Choose
                </option>
                {GENDERS.map((g) => (
                  <option key={g.value} value={g.value}>
                    {g.label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>

        <fieldset>
          <legend className="mb-1.5 text-[13px] font-medium text-ink">Condition</legend>
          <div className="flex flex-wrap gap-2">
            {CONDITIONS.map((c) => (
              <label key={c.value} className="cursor-pointer">
                <input type="radio" value={c.value} className="peer sr-only" {...register('condition')} />
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3 py-1.5 text-[13px] text-ink-2 transition-colors peer-checked:font-medium peer-checked:text-ink peer-focus-visible:ring-2 peer-focus-visible:ring-teal/40 hover:border-ink-3',
                    'peer-checked:border-[var(--chip)] peer-checked:bg-[color-mix(in_srgb,var(--chip)_12%,var(--surface))]',
                  )}
                  style={{ '--chip': c.color } as React.CSSProperties}
                >
                  <span className="size-2 rounded-full" style={{ backgroundColor: c.color }} />
                  {c.label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <Field label="Doctor" error={e.doctor?.message as string | undefined}>
          {(p) =>
            fixedDoctor ? (
              <Input id={p.id} value={`${fixedDoctor.name}, ${fixedDoctor.specialization}`} disabled readOnly />
            ) : (
              <Controller control={control} name="doctor" render={({ field }) => <DoctorPicker id={p.id} value={field.value} onChange={field.onChange} invalid={!!e.doctor} />} />
            )
          }
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Diagnosis" optional error={e.diagnosis?.message}>
            {(p) => <Input {...p} placeholder="Hypertension" {...register('diagnosis')} />}
          </Field>
          <Field label="Admitted on" error={e.admittedAt?.message}>
            {(p) => <Input {...p} type="date" max={toDateInput(new Date())} {...register('admittedAt')} />}
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Phone" error={e.phone?.message}>
            {(p) => <Input {...p} type="tel" inputMode="tel" placeholder="+8801712345678" {...register('phone')} />}
          </Field>
          <Field label="Email" optional error={e.email?.message}>
            {(p) => <Input {...p} type="email" placeholder="name@example.com" {...register('email')} />}
          </Field>
        </div>

        <Field label="Blood group" optional className="sm:w-1/2 sm:pr-2" error={e.bloodGroup?.message}>
          {(p) => (
            <Select {...p} {...register('bloodGroup')}>
              <option value="">Not recorded</option>
              {BLOOD_GROUPS.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </Select>
          )}
        </Field>

        <Field label="Notes" optional error={e.notes?.message}>
          {(p) => <Textarea {...p} rows={3} placeholder="Allergies, follow-up plan…" {...register('notes')} />}
        </Field>
      </form>
    </Drawer>
  );
}
