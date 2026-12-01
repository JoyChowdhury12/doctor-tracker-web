import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-medium text-teal">Page not found</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-ink">There’s nothing at this address</h1>
      <p className="mt-2 max-w-md text-sm text-ink-2">The link may be old, or the record may have been deleted.</p>
      <Link href="/" className="mt-6 rounded-[var(--radius-field)] bg-teal px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-strong">
        Go to the dashboard
      </Link>
    </main>
  );
}
