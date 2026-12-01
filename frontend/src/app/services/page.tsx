'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { isLoggedIn } from '@/lib/auth';
import type { PaginatedServices, Service } from '@/types';

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const loggedIn = isLoggedIn();
  const pageSize = 12;

  useEffect(() => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) });
    if (query) params.set('search', query);
    api.get<PaginatedServices>(`/services?${params}`)
      .then(d => { setServices(d.items); setTotal(d.total); setPages(Math.ceil(d.total / d.page_size) || 1); })
      .catch(err => setError(err instanceof Error ? err.message : 'Failed to load'))
      .finally(() => setLoading(false));
  }, [page, query]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    setQuery(search);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">All Services</h1>
        <p className="mt-1 text-sm text-gray-500">
          {total > 0 ? `${total} service${total !== 1 ? 's' : ''} available` : 'Browse our services'}
        </p>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="mb-8 flex gap-2 max-w-md">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search services…"
          className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
        >
          Search
        </button>
        {query && (
          <button
            type="button"
            onClick={() => { setSearch(''); setQuery(''); setPage(1); }}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Clear
          </button>
        )}
      </form>

      {error && (
        <div className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-200">{error}</div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 gap-5 md:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-gray-200 bg-white p-5 animate-pulse">
              <div className="h-4 w-2/3 rounded bg-gray-200 mb-3" />
              <div className="h-3 w-full rounded bg-gray-100 mb-1" />
              <div className="h-3 w-4/5 rounded bg-gray-100 mb-6" />
              <div className="h-8 rounded bg-gray-200" />
            </div>
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center">
          <p className="text-gray-500">No services found{query ? ` for "${query}"` : ''}.</p>
          {query && (
            <button
              onClick={() => { setSearch(''); setQuery(''); setPage(1); }}
              className="mt-3 text-sm text-blue-600 hover:underline"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-5 md:grid-cols-3">
          {services.map(s => (
            <div key={s.id} className="rounded-xl border border-gray-200 bg-white p-5 flex flex-col hover:shadow-md transition-shadow">
              <div className="flex-1">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h2 className="font-semibold text-gray-900">{s.name}</h2>
                  <span className="shrink-0 text-sm font-bold text-blue-600">${s.price}</span>
                </div>
                {s.description && (
                  <p className="text-sm text-gray-500 line-clamp-2 mt-1">{s.description}</p>
                )}
                <p className="mt-3 text-xs text-gray-400">{s.duration_minutes} min</p>
              </div>
              <div className="mt-5 flex gap-2">
                <Link
                  href={`/services/${s.id}`}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Details
                </Link>
                <Link
                  href={loggedIn ? `/services/${s.id}/book` : `/login?redirect=/services/${s.id}/book`}
                  className="flex-1 rounded-lg bg-blue-600 py-2 text-center text-xs font-medium text-white hover:bg-blue-700 transition-colors"
                >
                  Book now
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-1">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-600 disabled:opacity-40 hover:bg-gray-50 transition-colors"
          >
            ← Prev
          </button>
          {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                p === page
                  ? 'bg-blue-600 text-white'
                  : 'border border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {p}
            </button>
          ))}
          <button
            onClick={() => setPage(p => Math.min(pages, p + 1))}
            disabled={page === pages}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-600 disabled:opacity-40 hover:bg-gray-50 transition-colors"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
