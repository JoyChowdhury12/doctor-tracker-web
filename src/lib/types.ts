import type { BLOOD_GROUPS, CONDITIONS, GENDERS, SPECIALIZATIONS } from './constants';

export type Specialization = (typeof SPECIALIZATIONS)[number];
export type Condition = (typeof CONDITIONS)[number]['value'];
export type Gender = (typeof GENDERS)[number]['value'];
export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface Paginated<T> {
  data: T[];
  meta: PageMeta;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin';
}

export interface Doctor {
  _id: string;
  name: string;
  specialization: Specialization;
  hospital: string;
  phone: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  patientCount?: number;
}

export interface DoctorDetail extends Doctor {
  patientCount: number;
  conditionBreakdown: Partial<Record<Condition, number>>;
}

export interface DoctorRef {
  _id: string;
  name: string;
  specialization: Specialization;
  hospital?: string;
}

export interface Patient {
  _id: string;
  name: string;
  age: number;
  gender: Gender;
  phone: string;
  email?: string;
  bloodGroup?: BloodGroup;
  condition: Condition;
  diagnosis?: string;
  notes?: string;
  doctor: DoctorRef;
  admittedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardData {
  range: { key: RangeKey; from: string; to: string; granularity: 'day' | 'week' | 'month'; timezone: string };
  totals: {
    doctors: number;
    patients: number;
    critical: number;
    avgPatientsPerDoctor: number;
    doctorsWithoutPatients: number;
    newPatients: Trend;
    newDoctors: Trend;
  };
  timeline: { date: string; patients: number; critical: number; doctors: number }[];
  patientsPerDoctor: {
    doctorId: string;
    name: string;
    specialization: Specialization;
    hospital: string;
    patients: number;
    critical: number;
  }[];
  bySpecialization: { specialization: Specialization; patients: number; doctors: number }[];
  byCondition: { condition: Condition; count: number }[];
  byAgeGroup: { group: string; count: number }[];
  byGender: { gender: Gender; count: number }[];
  recentPatients: (Pick<Patient, '_id' | 'name' | 'condition' | 'admittedAt' | 'age' | 'gender'> & {
    doctor: DoctorRef;
  })[];
}

export interface Trend {
  current: number;
  previous: number;
  change: number;
}

export type RangeKey = '7d' | '30d' | '90d' | '12m';
