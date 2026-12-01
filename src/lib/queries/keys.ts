/**
 * Hierarchical query keys: invalidating ['patients'] refreshes every patient
 * list (any filters, any doctor), while ['patients', 'list', params] targets one view.
 */
export const qk = {
  me: ['auth', 'me'] as const,
  dashboard: (range: string, tz: string) => ['dashboard', range, tz] as const,
  doctors: {
    all: ['doctors'] as const,
    list: (params: object) => ['doctors', 'list', params] as const,
    detail: (id: string) => ['doctors', 'detail', id] as const,
    options: (search: string) => ['doctors', 'options', search] as const,
    facets: ['doctors', 'facets'] as const,
  },
  patients: {
    all: ['patients'] as const,
    list: (params: object) => ['patients', 'list', params] as const,
  },
};
