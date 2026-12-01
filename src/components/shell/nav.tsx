'use client';

import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { LayoutDashboard, LogOut, Stethoscope, Users } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLogout, useMe } from '@/lib/queries/misc';
import { cn } from '@/lib/utils';
import { Avatar } from '../ui/misc';

export const NAV = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/doctors', label: 'Doctors', icon: Stethoscope },
  { href: '/patients', label: 'Patients', icon: Users },
];

const isActive = (pathname: string | null, href: string) =>
  pathname !== null && (href === '/' ? pathname === '/' : pathname.startsWith(href));

/**
 * `usePathname` is runtime-only, so these small client islands sit inside
 * <Suspense> in the server-rendered shell. The fallback renders the same
 * links with no active state, so the layout never shifts.
 */
export function DesktopNav({ static: isStatic }: { static?: boolean }) {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const pathname = isStatic ? null : usePathname();
  return (
    <nav className="mt-9 flex flex-col gap-0.5" aria-label="Main">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'relative flex items-center gap-3 rounded-[var(--radius-field)] px-3 py-2.5 text-sm font-medium transition-colors',
              active ? 'bg-pine-3 text-white' : 'text-white/65 hover:bg-pine-2 hover:text-white',
            )}
          >
            {active && <span className="absolute top-2 bottom-2 left-0 w-[3px] rounded-r bg-[#7fd4b9]" aria-hidden />}
            <Icon className="size-[18px]" strokeWidth={active ? 2.2 : 1.8} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileNav({ static: isStatic }: { static?: boolean }) {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const pathname = isStatic ? null : usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn('flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium', active ? 'text-teal' : 'text-ink-3')}
          >
            <Icon className="size-5" strokeWidth={active ? 2.2 : 1.8} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function UserMenu({ compact }: { compact?: boolean }) {
  const { data } = useMe();
  const logout = useLogout();
  const user = data?.user;

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className={cn(
          'flex items-center gap-3 rounded-[var(--radius-field)] text-left transition-colors',
          compact ? 'p-1' : 'w-full p-2 hover:bg-pine-2',
        )}
        aria-label="Account menu"
      >
        <Avatar name={user?.name ?? 'Admin'} size="sm" />
        {!compact && (
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium text-white">{user?.name ?? 'Admin'}</span>
            <span className="block truncate text-xs text-white/55">{user?.email ?? ' '}</span>
          </span>
        )}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          side={compact ? 'bottom' : 'top'}
          align={compact ? 'end' : 'start'}
          sideOffset={8}
          className="z-50 min-w-52 rounded-[var(--radius-field)] border border-line bg-surface p-1.5 shadow-[0_12px_32px_-12px_rgb(var(--shadow)/0.3)]"
        >
          {compact && user && <div className="border-b border-line px-2.5 pt-1 pb-2 text-xs text-ink-3">{user.email}</div>}
          <DropdownMenu.Item
            onSelect={() => logout.mutate()}
            className="flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-sm text-ink outline-none data-[highlighted]:bg-canvas"
          >
            <LogOut className="size-4 text-ink-3" /> Sign out
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
