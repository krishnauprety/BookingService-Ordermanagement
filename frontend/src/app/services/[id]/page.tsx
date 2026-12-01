'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { isLoggedIn } from '@/lib/auth';
import type { Service } from '@/types';

export default function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const loggedIn = isLoggedIn();

  useEffect(() => {
    api.get<Service>(`/services/${id}`)
      .then(setService)
      .catch(err => setError(err instanceof Error ? err.message : 'Service not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="mx-auto max-w-2xl px-4 py-12 animate-pulse">
      <div className="h-6 w-1/2 rounded bg-gray-200 mb-4" />
      <div className="h-4 w-full rounded bg-gray-100 mb-2" />
      <div className="h-4 w-3/4 rounded bg-gray-100" />
    </div>
  );

  if (error || !service) return (
    <div className="mx-auto max-w-2xl px-4 py-12 text-center">
      <p className="text-gray-500">{error || 'Service not found'}</p>
      <Link href="/services" className="mt-3 inline-block text-sm text-blue-600 hover:underline">
        ← Back to services
      </Link>
    </div>
  );

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/services" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
        ← Back to services
      </Link>

      <div className="mt-6 rounded-xl border border-gray-200 bg-white overflow-hidden">
        {/* Header band */}
        <div className="bg-blue-50 border-b border-blue-100 px-6 py-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{service.name}</h1>
              {service.description && (
                <p className="mt-2 text-gray-600">{service.description}</p>
              )}
            </div>
            <span className={`mt-1 shrink-0 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${
              service.is_active
                ? 'bg-green-50 text-green-700 ring-green-200'
                : 'bg-gray-100 text-gray-500 ring-gray-200'
            }`}>
              {service.is_active ? 'Available' : 'Unavailable'}
            </span>
          </div>
        </div>

        {/* Details */}
        <div className="px-6 py-6">
          <dl className="grid grid-cols-2 gap-6">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">Price</dt>
              <dd className="mt-1 text-2xl font-bold text-blue-600">${service.price}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">Duration</dt>
              <dd className="mt-1 text-2xl font-bold text-gray-900">{service.duration_minutes} <span className="text-base font-normal text-gray-500">min</span></dd>
            </div>
          </dl>

          <p className="mt-6 text-xs text-gray-400">
            Added {new Date(service.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {service.is_active && (
          <div className="border-t border-gray-100 px-6 py-4 bg-gray-50">
            <Link
              href={loggedIn ? `/services/${service.id}/book` : `/login?redirect=/services/${service.id}/book`}
              className="inline-block rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
            >
              Book this service
            </Link>
            {!loggedIn && (
              <p className="mt-2 text-xs text-gray-500">
                You'll be asked to sign in before confirming your booking.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
