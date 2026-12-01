'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { checkAuth, clearToken, getUserRole, isLoggedIn } from '@/lib/auth';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [loggedIn, setLoggedIn] = useState(isLoggedIn());
  const role = getUserRole();

  useEffect(() => {
    checkAuth().then(ok => {
      setLoggedIn(ok);
      if (!ok) clearToken();
    });
  }, [pathname]);

  function handleLogout() {
    clearToken();
    router.push('/');
  }

  function navLink(href: string, label: string) {
    const active = pathname === href || (href !== '/' && pathname.startsWith(href));
    return (
      <Link
        href={href}
        className={`text-sm transition-colors ${
          active ? 'text-blue-600 font-medium' : 'text-gray-600 hover:text-gray-900'
        }`}
      >
        {label}
      </Link>
    );
  }

  return (
    <nav className="sticky top-0 z-10 border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 flex h-14 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-base font-semibold text-gray-900 tracking-tight">
            ServiceBook
          </Link>
          {(!loggedIn || role !== 'admin') && navLink('/services', 'Services')}
          {loggedIn && role !== 'admin' && navLink('/bookings', 'My Bookings')}
          {loggedIn && role === 'admin' && navLink('/admin', 'Dashboard')}
          {loggedIn && role === 'admin' && navLink('/admin/services', 'Services')}
          {loggedIn && role === 'admin' && navLink('/admin/bookings', 'Bookings')}
        </div>

        <div className="flex items-center gap-3">
          {loggedIn ? (
            <>
              {role !== 'admin' && navLink('/dashboard', 'My Account')}
              <button
                onClick={handleLogout}
                className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
                Sign in
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-blue-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
