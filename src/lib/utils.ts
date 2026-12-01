import { clsx, type ClassValue } from 'clsx';
import { format, formatDistanceToNowStrict, parseISO } from 'date-fns';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const nf = new Intl.NumberFormat('en-US');
export const formatNumber = (n: number) => nf.format(n);

export const formatDate = (iso: string) => format(parseISO(iso), 'd MMM yyyy');
export const formatShortDate = (iso: string) => format(parseISO(iso), 'd MMM');
export const timeAgo = (iso: string) => `${formatDistanceToNowStrict(parseISO(iso))} ago`;

export const initials = (name: string) =>
  name
    .replace(/^dr\.?\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

/** "+8801712345678" → "+880 1712-345678" for readability */
export function formatPhone(phone: string) {
  const m = phone.replace(/\s|-/g, '').match(/^(\+880)(1\d{3})(\d{6})$/);
  return m ? `${m[1]} ${m[2]}-${m[3]}` : phone;
}

export const toDateInput = (d: Date | string) => format(typeof d === 'string' ? parseISO(d) : d, 'yyyy-MM-dd');
