'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { SPECIALIZATIONS } from '@/lib/constants';
import { handleFormError } from '@/lib/form-errors';
import { useCreateDoctor, useUpdateDoctor } from '@/lib/queries/doctors';
import type { Doctor } from '@/lib/types';
import { Button } from '../ui/button';
import { Drawer } from '../ui/drawer';
import { Field, Input, Select } from '../ui/form';

// Mirrors the API's Zod schema so most mistakes are caught before a request is sent
const schema = z.object({
  name: z.string().trim().min(2, 'Enter the doctor’s full name').max(100),
  specialization: z.enum(SPECIALIZATIONS, { error: 'Choose a specialization' }),
  hospital: z.string().trim().min(2, 'Enter the hospital').max(150),
  phone: z.string().trim().regex(/^\+?[0-9][0-9\s-]{6,18}$/, 'Enter a valid phone number, e.g. +8801712345678'),
  email: z.email('Enter a valid email address').trim(),
});
type Values = z.infer<typeof schema>;
const FIELDS = ['name', 'specialization', 'hospital', 'phone', 'email'] as const;

const EMPTY = { name: '', specialization: '' as Values['specialization'], hospital: '', phone: '', email: '' };

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doctor?: Doctor; // present → edit mode
  hospitals?: string[];
  onCreated?: (doctor: Doctor) => void;
  onSaved?: (id: string) => void;
}

export function DoctorForm({ open, onOpenChange, doctor, hospitals = [], onCreated, onSaved }: Props) {
  const isEdit = !!doctor;
  const create = useCreateDoctor();
  const update = useUpdateDoctor(doctor?._id ?? '');
  const { register, handleSubmit, reset, setError, formState } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: EMPTY });

  useEffect(() => {
    if (open) reset(doctor ? { name: doctor.name, specialization: doctor.specialization, hospital: doctor.hospital, phone: doctor.phone, email: doctor.email } : EMPTY);
  }, [open, doctor, reset]);

  const onSubmit = async (values: Values) => {
    try {
      if (isEdit) {
        await update.mutateAsync(values);
        toast.success('Doctor updated');
        onSaved?.(doctor._id);
      } else {
        const created = await create.mutateAsync(values);
        toast.success(`${created.name} added`);
        onCreated?.(created);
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
      title={isEdit ? 'Edit doctor' : 'Add doctor'}
      description={isEdit ? doctor.name : 'Add a doctor so you can assign patients to them.'}
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="doctor-form" loading={formState.isSubmitting}>
            {isEdit ? 'Save changes' : 'Add doctor'}
          </Button>
        </>
      }
    >
      <form id="doctor-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <Field label="Full name" error={e.name?.message}>
          {(p) => <Input {...p} placeholder="Dr. Nusrat Rahman" autoFocus {...register('name')} />}
        </Field>
        <Field label="Specialization" error={e.specialization?.message}>
          {(p) => (
            <Select {...p} {...register('specialization')}>
              <option value="" disabled>
                Choose a specialization
              </option>
              {SPECIALIZATIONS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Hospital" error={e.hospital?.message}>
          {(p) => (
            <>
              <Input {...p} list="hospital-options" placeholder="Square Hospital" {...register('hospital')} />
              <datalist id="hospital-options">
                {hospitals.map((h) => (
                  <option key={h} value={h} />
                ))}
              </datalist>
            </>
          )}
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Phone" error={e.phone?.message}>
            {(p) => <Input {...p} type="tel" inputMode="tel" placeholder="+8801712345678" {...register('phone')} />}
          </Field>
          <Field label="Email" error={e.email?.message}>
            {(p) => <Input {...p} type="email" placeholder="name@hospital.com" {...register('email')} />}
          </Field>
        </div>
      </form>
    </Drawer>
  );
}
