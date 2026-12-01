'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';
import { PatientsList } from '@/components/patients/patients-list';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/misc';

export function PatientsView() {
  const [adding, setAdding] = useState(false);
  return (
    <>
      <PageHeader
        title="Patients"
        description="Every patient across all doctors. Filter by condition, doctor, admission date and more."
        actions={
          <Button onClick={() => setAdding(true)}>
            <Plus className="size-4" /> Add patient
          </Button>
        }
      />
      <PatientsList addOpen={adding} onAddOpenChange={setAdding} />
    </>
  );
}
