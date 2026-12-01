'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { checkAuth, getUserRole } from '@/lib/auth';
import StatusBadge from '@/components/StatusBadge';
import type { PaginatedBookings, PaginatedServices } from '@/types';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState({ services: 0, bookings: 0, pending: 0 });
  const [recentBookings, setRecentBookings] = useState<PaginatedBookings['items']>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth().then(ok => {
      if (!ok || getUserRole() !== 'admin') { router.replace('/login'); return; }
      Promise.all([
        api.get<PaginatedServices>('/services?page=1&page_size=1'),
        api.get<PaginatedBookings>('/admin/bookings?page=1&page_size=5'),
        api.get<PaginatedBookings>('/admin/bookings?page=1&page_size=1&status=pending'),
      ])
        .then(([services, bookings, pending]) => {
          setStats({ services: services.total, bookings: bookings.total, pending: pending.total });
          setRecentBookings(bookings.items);
        })
        .catch(() => router.replace('/login'))
        .finally(() => setLoading(false));
    });
  }, [router]);

  if (loading) return (
    <div className="mx-auto max-w-6xl px-4 py-10 animate-pulse">
      <div className="h-6 w-40 rounded bg-gray-200 mb-8" />
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[0,1,2].map(i => <div key={i} className="h-24 rounded-xl bg-gray-200" />)}
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Admin Dashboard</h1>

      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total Services', value: stats.services, href: '/admin/services', color: 'text-gray-900' },
          { label: 'Total Bookings', value: stats.bookings, href: '/admin/bookings', color: 'text-blue-600' },
          { label: 'Pending Approval', value: stats.pending, href: '/admin/bookings?status=pending', color: 'text-yellow-600' },
        ].map(s => (
          <Link
            key={s.label}
            href={s.href}
            className="rounded-xl border border-gray-200 bg-white px-5 py-5 shadow-sm hover:shadow-md transition-shadow"
          >
            <p className="text-sm text-gray-500">{s.label}</p>
            <p className={`mt-1.5 text-3xl font-bold ${s.color}`}>{s.value}</p>
          </Link>
        ))}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm mb-6">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Recent Bookings</h2>
          <Link href="/admin/bookings" className="text-xs text-blue-600 hover:text-blue-700">View all →</Link>
        </div>
        {recentBookings.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-gray-400">No bookings yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['#', 'Customer', 'Service', 'Date', 'Status'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentBookings.map(b => (
                <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-gray-400 font-mono text-xs">#{b.id}</td>
                  <td className="px-4 py-3 text-gray-900">{b.customer?.full_name ?? `User #${b.customer_id}`}</td>
                  <td className="px-4 py-3 text-gray-900">{b.service?.name ?? `Service #${b.service_id}`}</td>
                  <td className="px-4 py-3 text-gray-600">{new Date(b.booking_date).toLocaleDateString()}</td>
                  <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Link href="/admin/services" className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
          <p className="font-semibold text-gray-900">Manage Services →</p>
          <p className="text-sm text-gray-500 mt-1">Create, edit, and deactivate services</p>
        </Link>
        <Link href="/admin/bookings" className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
          <p className="font-semibold text-gray-900">Manage Bookings →</p>
          <p className="text-sm text-gray-500 mt-1">View all bookings and update statuses</p>
        </Link>
      </div>
    </div>
  );
}
