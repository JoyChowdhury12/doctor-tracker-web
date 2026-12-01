/**
 * Thin fetch wrapper around the REST API.
 *
 * All requests go to the same-origin path `/api/*`. next.config.ts rewrites
 * that path to the Express server, so the auth cookie is first-party and the
 * browser never makes a cross-site request.
 */

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code = 'ERROR',
    public details?: { field: string; message: string }[],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type Query = Record<string, string | number | boolean | string[] | undefined | null>;

export function toQueryString(params: Query = {}) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue;
    if (Array.isArray(v)) {
      if (v.length) sp.set(k, v.join(','));
    } else sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  query?: Query;
  body?: unknown;
}

async function request<T>(path: string, { query, body, headers, ...init }: RequestOptions = {}) {
  let res: Response;
  try {
    res = await fetch(`/api${path}${toQueryString(query)}`, {
      ...init,
      credentials: 'same-origin',
      headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Can’t reach the server. Check your connection and try again.', 'NETWORK');
  }

  const json = await res.json().catch(() => null);

  if (!res.ok || !json?.success) {
    const err = json?.error;
    if (res.status === 401 && typeof window !== 'undefined' && !path.startsWith('/auth/')) {
      // Session expired mid-use → back to login, then return here afterwards
      const next = encodeURIComponent(window.location.pathname + window.location.search);
      // Outside React (no router here); a full load also clears all cached data
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign(`/login?next=${next}&expired=1`);
    }
    throw new ApiError(
      res.status,
      err?.message ??
        (res.status >= 502 ? 'The server is waking up. Please try again in a few seconds.' : 'Something went wrong'),
      err?.code,
      err?.details,
    );
  }

  return json as { success: true; data: T; meta?: unknown };
}

export const api = {
  get: async <T>(path: string, query?: Query) => (await request<T>(path, { query })).data,
  list: async <T>(path: string, query?: Query) => {
    const res = await request<T[]>(path, { query });
    return { data: res.data, meta: res.meta } as import('./types').Paginated<T>;
  },
  post: async <T>(path: string, body?: unknown) => (await request<T>(path, { method: 'POST', body })).data,
  patch: async <T>(path: string, body: unknown) => (await request<T>(path, { method: 'PATCH', body })).data,
  delete: async <T>(path: string) => (await request<T>(path, { method: 'DELETE' })).data,
};
