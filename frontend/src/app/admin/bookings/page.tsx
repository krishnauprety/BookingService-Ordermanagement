'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { checkAuth, getUserRole } from '@/lib/auth';
import StatusBadge from '@/components/StatusBadge';
import type { Booking, BookingStatus, PaginatedBookings } from '@/types';

const TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['in_progress', 'cancelled'],
  in_progress: ['completed'],
  completed: [],
  cancelled: [],
};

const ALL_STATUSES: BookingStatus[] = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'];

export default function AdminBookingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filterStatus, setFilterStatus] = useState<BookingStatus | ''>('');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);
  const [error, setError] = useState('');
  const pageSize = 15;

  useEffect(() => {
    checkAuth().then(ok => { if (!ok || getUserRole() !== 'admin') router.replace('/login'); });
  }, [router]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) });
      if (filterStatus) params.set('status', filterStatus);
      const data = await api.get<PaginatedBookings>(`/admin/bookings?${params}`);
      setBookings(data.items);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, [page, filterStatus]);

  useEffect(() => { load(); }, [load]);

  async function updateStatus(id: number, status: BookingStatus) {
    setUpdating(id);
    try {
      await api.patch(`/admin/bookings/${id}/status`, { status });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setUpdating(null);
    }
  }

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">All Bookings</h1>
          {total > 0 && <p className="mt-0.5 text-sm text-gray-500">{total} total</p>}
        </div>
      </div>

      <div className="mb-5 flex gap-2 flex-wrap">
        <button
          onClick={() => { setPage(1); setFilterStatus(''); }}
          className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
            filterStatus === '' ? 'bg-blue-600 text-white' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'
          }`}
        >
          All
        </button>
        {ALL_STATUSES.map(s => (
          <button key={s} onClick={() => { setPage(1); setFilterStatus(s); }}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors capitalize ${
              filterStatus === s ? 'bg-blue-600 text-white' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'
            }`}>
            {s.replace('_', ' ')}
          </button>
        ))}
      </div>

      {error && <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-200">{error}</div>}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-gray-200 bg-white p-4 h-16 animate-pulse" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
          <p className="text-gray-500">No bookings found.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['#', 'Customer', 'Service', 'Date', 'Status', 'Update status'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {bookings.map(b => {
                const next = TRANSITIONS[b.status];
                return (
                  <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3.5 text-gray-400 font-mono text-xs">#{b.id}</td>
                    <td className="px-4 py-3.5 text-gray-900">{b.customer?.full_name ?? `User #${b.customer_id}`}</td>
                    <td className="px-4 py-3.5 text-gray-900">{b.service?.name ?? `Service #${b.service_id}`}</td>
                    <td className="px-4 py-3.5 text-gray-600 whitespace-nowrap">
                      {new Date(b.booking_date).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                    </td>
                    <td className="px-4 py-3.5"><StatusBadge status={b.status} /></td>
                    <td className="px-4 py-3.5">
                      {next.length > 0 ? (
                        <div className="flex gap-1.5">
                          {next.map(s => (
                            <button key={s} onClick={() => updateStatus(b.id, s)} disabled={updating === b.id}
                              className="rounded-full border border-gray-300 bg-white px-3 py-0.5 text-xs capitalize text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors">
                              {s.replace('_', ' ')}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-gray-300">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-1">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-600 disabled:opacity-40 hover:bg-gray-50 transition-colors">← Prev</button>
          <span className="px-3 text-sm text-gray-500">Page {page} of {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-600 disabled:opacity-40 hover:bg-gray-50 transition-colors">Next →</button>
        </div>
      )}
    </div>
  );
}
