'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';

/**
 * Filters, search, sort and page live in the URL, not in component state:
 *  - a filtered view can be bookmarked or shared,
 *  - Back/Forward walk through filter changes,
 *  - a refresh keeps exactly what the user was looking at.
 */
export function useUrlState<T extends Record<string, string | string[] | number | undefined>>(defaults: T) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const state = useMemo(() => {
    const out: Record<string, unknown> = { ...defaults };
    for (const [key, def] of Object.entries(defaults)) {
      const raw = searchParams.get(key);
      if (raw === null) continue;
      if (Array.isArray(def)) out[key] = raw.split(',').filter(Boolean);
      else if (typeof def === 'number') out[key] = Number(raw) || def;
      else out[key] = raw;
    }
    return out as T;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const setState = useCallback(
    (patch: Partial<T>, { resetPage = true }: { resetPage?: boolean } = {}) => {
      const sp = new URLSearchParams(searchParams.toString());
      const next = { ...patch } as Record<string, unknown>;
      // Changing any filter sends the user back to page 1
      if (resetPage && !('page' in patch) && 'page' in defaults) next.page = undefined;

      for (const [key, value] of Object.entries(next)) {
        const def = defaults[key];
        const isDefault =
          value === undefined ||
          value === '' ||
          (Array.isArray(value) && value.length === 0) ||
          String(value) === String(def);
        if (isDefault) sp.delete(key);
        else sp.set(key, Array.isArray(value) ? value.join(',') : String(value));
      }
      const qs = sp.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [defaults, pathname, router, searchParams],
  );

  const activeCount = useMemo(
    () =>
      Object.entries(defaults).filter(([k]) => !['page', 'limit', 'sort', 'search'].includes(k) && searchParams.has(k))
        .length,
    [defaults, searchParams],
  );

  const reset = useCallback(() => router.replace(pathname, { scroll: false }), [pathname, router]);

  return [state, setState, { activeCount, reset }] as const;
}
