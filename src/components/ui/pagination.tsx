'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PAGE_SIZES } from '@/lib/constants';
import type { PageMeta } from '@/lib/types';
import { cn, formatNumber } from '@/lib/utils';

/** 1 … 4 5 [6] 7 8 … 20 */
function pageList(page: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push('…');
    out.push(p);
  });
  return out;
}

interface Props {
  meta: PageMeta;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  noun: [string, string];
}

export function Pagination({ meta, onPageChange, onLimitChange, noun }: Props) {
  const start = meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const end = Math.min(meta.page * meta.limit, meta.total);
  const btn =
    'inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-[13px] font-medium transition-colors disabled:pointer-events-none disabled:opacity-40';

  return (
    <nav aria-label="Pagination" className="flex flex-col-reverse items-center justify-between gap-3 border-t border-line px-4 py-3 sm:flex-row sm:px-5">
      <div className="flex items-center gap-3 text-[13px] text-ink-2">
        <span>
          {formatNumber(start)}–{formatNumber(end)} of {formatNumber(meta.total)} {meta.total === 1 ? noun[0] : noun[1]}
        </span>
        <label className="hidden items-center gap-1.5 sm:flex">
          <span className="text-ink-3">Rows</span>
          <select
            value={meta.limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            className="rounded-md border border-line bg-surface px-1.5 py-1 text-[13px] text-ink"
          >
            {PAGE_SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center gap-1">
        <button className={cn(btn, 'text-ink-2 hover:bg-canvas')} onClick={() => onPageChange(meta.page - 1)} disabled={!meta.hasPrevPage} aria-label="Previous page">
          <ChevronLeft className="size-4" />
        </button>
        {pageList(meta.page, meta.totalPages).map((p, i) =>
          p === '…' ? (
            <span key={`gap-${i}`} className="px-1 text-ink-3">
              …
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              aria-current={p === meta.page ? 'page' : undefined}
              className={cn(btn, p === meta.page ? 'bg-pine text-white' : 'text-ink-2 hover:bg-canvas')}
            >
              {p}
            </button>
          ),
        )}
        <button className={cn(btn, 'text-ink-2 hover:bg-canvas')} onClick={() => onPageChange(meta.page + 1)} disabled={!meta.hasNextPage} aria-label="Next page">
          <ChevronRight className="size-4" />
        </button>
      </div>
    </nav>
  );
}
