'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { isLoggedIn } from '@/lib/auth';
import StatusBadge from '@/components/StatusBadge';
import type { User, PaginatedBookings, PaginatedServices } from '@/types';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [bookings, setBookings] = useState<PaginatedBookings['items']>([]);
  const [bookingTotal, setBookingTotal] = useState(0);
  const [services, setServices] = useState<PaginatedServices['items']>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn()) { router.replace('/login'); return; }

    Promise.all([
      api.get<User>('/auth/me'),
      api.get<PaginatedBookings>('/bookings?page=1&page_size=5'),
      api.get<PaginatedServices>('/services?page=1&page_size=4'),
    ])
      .then(([me, b, s]) => {
        setUser(me);
        setBookings(b.items);
        setBookingTotal(b.total);
        setServices(s.items);
      })
      .catch(() => router.replace('/login'))
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) return (
    <div className="mx-auto max-w-6xl px-4 py-10 animate-pulse">
      <div className="h-6 w-48 rounded bg-gray-200 mb-8" />
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[0,1,2].map(i => <div key={i} className="h-24 rounded-xl bg-gray-200" />)}
      </div>
    </div>
  );

  const pending = bookings.filter(b => b.status === 'pending').length;
  const confirmed = bookings.filter(b => b.status === 'confirmed').length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Hello, {user?.full_name?.split(' ')[0]} 👋</h1>
        <p className="mt-0.5 text-sm text-gray-500">{user?.email}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total Bookings', value: bookingTotal, color: 'text-gray-900' },
          { label: 'Pending', value: pending, color: 'text-yellow-600' },
          { label: 'Confirmed', value: confirmed, color: 'text-blue-600' },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-gray-200 bg-white px-5 py-5 shadow-sm">
            <p className="text-sm text-gray-500">{s.label}</p>
            <p className={`mt-1.5 text-3xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-6">
        {/* Recent bookings — wider */}
        <div className="col-span-3 rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">Recent Bookings</h2>
            <Link href="/bookings" className="text-xs text-blue-600 hover:text-blue-700">View all →</Link>
          </div>
          {bookings.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-sm text-gray-400">No bookings yet.</p>
              <Link href="/services" className="mt-2 inline-block text-sm text-blue-600 hover:underline">
                Browse services
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-gray-50">
              {bookings.map(b => (
                <li key={b.id} className="flex items-center justify-between px-5 py-3.5">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {b.service?.name ?? `Service #${b.service_id}`}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(b.booking_date).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                    </p>
                  </div>
                  <StatusBadge status={b.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Quick book */}
        <div className="col-span-2 rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">Quick Book</h2>
            <Link href="/services" className="text-xs text-blue-600 hover:text-blue-700">All →</Link>
          </div>
          {services.length === 0 ? (
            <p className="px-5 py-10 text-sm text-center text-gray-400">No services available.</p>
          ) : (
            <ul className="divide-y divide-gray-50">
              {services.map(s => (
                <li key={s.id} className="flex items-center justify-between px-5 py-3.5">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{s.name}</p>
                    <p className="text-xs text-gray-400">${s.price} · {s.duration_minutes} min</p>
                  </div>
                  <Link
                    href={`/services/${s.id}/book`}
                    className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700 transition-colors"
                  >
                    Book
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
