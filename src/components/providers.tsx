'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { Toaster } from 'sonner';
import { ApiError } from '@/lib/api';
import { useTheme } from '@/lib/theme';

export function Providers({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            // Retry only when the server may be cold-starting (free hosting) or the network blipped;
            // never retry 4xx — those won't fix themselves.
            retry: (count, err) =>
              count < 3 && err instanceof ApiError && (err.status === 0 || err.status >= 502),
            retryDelay: (attempt) => Math.min(2000 * 2 ** attempt, 10_000),
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={client}>
      {children}
      <Toaster
        theme={theme}
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast: 'font-sans !rounded-[var(--radius-field)] !border-line',
          },
        }}
      />
    </QueryClientProvider>
  );
}
