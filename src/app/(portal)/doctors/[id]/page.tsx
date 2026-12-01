import type { Metadata } from 'next';
import { Suspense } from 'react';
import { DoctorDetailView } from './doctor-detail-view';

export const metadata: Metadata = { title: 'Doctor' };

export default async function DoctorPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense>
      <DoctorDetailView params={params} />
    </Suspense>
  );
}
