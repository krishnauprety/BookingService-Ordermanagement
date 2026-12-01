'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { isLoggedIn, getUserRole } from '@/lib/auth';
import type { PaginatedServices, Service } from '@/types';

export default function HomePage() {
  const router = useRouter();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const loggedIn = isLoggedIn();
  const role = getUserRole();

  useEffect(() => {
    if (loggedIn && role === 'admin') {
      router.replace('/admin');
      return;
    }
    api.get<PaginatedServices>('/services?page=1&page_size=6')
      .then(d => setServices(d.items))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [loggedIn, role, router]);

  return (
    <div>
      {/* Hero */}
      <section className="bg-white border-b border-gray-100">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center">
          <h1 className="text-4xl font-bold text-gray-900 leading-tight">
            Book the services you need,<br />
            <span className="text-blue-600">on your schedule</span>
          </h1>
          <p className="mt-4 text-lg text-gray-500 max-w-xl mx-auto">
            Browse our range of professional services and book a slot in minutes. No hassle, no waiting.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Link
              href="/services"
              className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
            >
              Browse services
            </Link>
            {!loggedIn && (
              <Link
                href="/register"
                className="rounded-lg border border-gray-300 bg-white px-6 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Create account
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Featured services */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Featured Services</h2>
          <Link href="/services" className="text-sm text-blue-600 hover:text-blue-700 transition-colors">
            View all →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-gray-200 bg-white p-5 animate-pulse">
                <div className="h-4 w-2/3 rounded bg-gray-200 mb-3" />
                <div className="h-3 w-full rounded bg-gray-100 mb-1" />
                <div className="h-3 w-4/5 rounded bg-gray-100" />
              </div>
            ))}
          </div>
        ) : services.length === 0 ? (
          <p className="text-gray-500 text-sm">No services available yet.</p>
        ) : (
          <div className="grid grid-cols-3 gap-5">
            {services.map(s => (
              <ServiceCard key={s.id} service={s} loggedIn={loggedIn} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function ServiceCard({ service, loggedIn }: { service: Service; loggedIn: boolean }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 flex flex-col hover:shadow-md transition-shadow">
      <div className="flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-gray-900">{service.name}</h3>
          <span className="shrink-0 text-sm font-semibold text-blue-600">${service.price}</span>
        </div>
        {service.description && (
          <p className="mt-1.5 text-sm text-gray-500 line-clamp-2">{service.description}</p>
        )}
        <p className="mt-2 text-xs text-gray-400">{service.duration_minutes} min session</p>
      </div>
      <div className="mt-4 flex gap-2">
        <Link
          href={`/services/${service.id}`}
          className="flex-1 rounded-lg border border-gray-300 py-2 text-center text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Details
        </Link>
        <Link
          href={loggedIn ? `/services/${service.id}/book` : `/login?redirect=/services/${service.id}/book`}
          className="flex-1 rounded-lg bg-blue-600 py-2 text-center text-xs font-medium text-white hover:bg-blue-700 transition-colors"
        >
          Book now
        </Link>
      </div>
    </div>
  );
}
