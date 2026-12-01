'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { checkAuth } from '@/lib/auth';
import type { Service, Booking } from '@/types';

export default function BookServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [service, setService] = useState<Service | null>(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('09:00');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    checkAuth().then(ok => {
      if (!ok) { router.replace(`/login?redirect=/services/${id}/book`); return; }
      api.get<Service>(`/services/${id}`)
        .then(setService)
        .catch(() => router.replace('/services'))
        .finally(() => setPageLoading(false));
    });
  }, [id, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!bookingDate) { setError('Please select a date'); return; }
    setError('');
    setLoading(true);
    try {
      const booking_date = new Date(`${bookingDate}T${bookingTime}:00`).toISOString();
      await api.post<Booking>('/bookings', { service_id: Number(id), booking_date, notes: notes || null });
      router.push('/bookings');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setLoading(false);
    }
  }

  if (pageLoading) return (
    <div className="mx-auto max-w-lg px-4 py-12 animate-pulse">
      <div className="h-5 w-2/3 rounded bg-gray-200 mb-6" />
      <div className="h-32 rounded bg-gray-100" />
    </div>
  );
  if (!service) return null;

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <Link href={`/services/${id}`} className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
        ← Back to service
      </Link>

      <h1 className="mt-6 text-xl font-bold text-gray-900">Confirm your booking</h1>

      {/* Service summary */}
      <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-4 flex items-center justify-between">
        <div>
          <p className="font-semibold text-gray-900">{service.name}</p>
          <p className="text-sm text-gray-500">{service.duration_minutes} min session</p>
        </div>
        <span className="text-lg font-bold text-blue-600">${service.price}</span>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {error && (
          <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-200">{error}</div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1.5">Date</label>
            <input
              id="date"
              type="date"
              required
              min={today}
              value={bookingDate}
              onChange={e => setBookingDate(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label htmlFor="time" className="block text-sm font-medium text-gray-700 mb-1.5">Time</label>
            <input
              id="time"
              type="time"
              required
              value={bookingTime}
              onChange={e => setBookingTime(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1.5">
            Notes <span className="font-normal text-gray-400">(optional)</span>
          </label>
          <textarea
            id="notes"
            rows={3}
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Any special requests or details…"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {loading ? 'Booking…' : 'Confirm booking'}
        </button>
      </form>
    </div>
  );
}
